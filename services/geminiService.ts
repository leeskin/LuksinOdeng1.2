
import { GoogleGenAI, Modality } from "@google/genai";
import { GenerateParams, ProductScript, VoiceName } from "../types";

/**
 * ดึง API Key ล่าสุดจาก localStorage ทุกครั้งที่เรียกใช้
 */
const getApiKey = (): string => {
  const key = localStorage.getItem('gemini_api_key');
  if (!key || key.trim() === "") {
    throw new Error("API_KEY_MISSING");
  }
  return key.trim();
};

/**
 * ฟังก์ชันสำหรับการรอ (Sleep/Delay) แบบละเอียด
 */
export const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * ระบบ Retry อัตโนมัติ (Exponential Backoff)
 * ออกแบบมาเพื่อรับมือกับ Error 429 (Too Many Requests) โดยเฉพาะ
 */
const withRetry = async <T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const isRateLimit = err.status === 429 || err.message?.includes("429") || err.message?.includes("QUOTA_EXCEEDED") || err.message?.includes("RESOURCE_EXHAUSTED");
      
      if (isRateLimit && i < maxRetries - 1) {
        // ถ้าเจอ 429 ให้หยุดพักนานขึ้นในแต่ละรอบ (8s, 16s)
        const delayTime = Math.pow(2, i + 3) * 1000; 
        console.warn(`[Rate Limit] กำลังลองใหม่ใน ${delayTime}ms... (ครั้งที่ ${i + 1}/${maxRetries})`);
        await sleep(delayTime);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
};

const getAI = () => new GoogleGenAI({ apiKey: getApiKey() });

/**
 * ขั้นตอนที่ 1: วิเคราะห์ข้อมูลสินค้า (Text/Script)
 * ขั้นตอนนี้ใช้ Token น้อยกว่าการเจนรูปภาพ
 */
export const analyzeProductWithVisual = async (params: GenerateParams): Promise<{ script: ProductScript, heroImageBase64?: string }> => {
  return await withRetry(async () => {
    const ai = getAI();
    const { url, durationSeconds, tone, productImage } = params;
    
    const prompt = `คุณคือผู้เชี่ยวชาญด้านการวิเคราะห์สินค้าและ Content Creator ระดับพรีเมียม
วิเคราะห์สินค้าจากลิงก์: ${url}
เป้าหมาย: สร้างสคริปต์วิดีโอ 9:16 ความยาว ${durationSeconds} วินาที โทน ${tone}

ให้ผลลัพธ์เป็น JSON เท่านั้น:
{
  "title": "ชื่อคลิป",
  "description": "สรุปสินค้า",
  "visualSpecs": "Detailed physical description for image consistency",
  "segments": [
    {
      "time": "0:00-0:05",
      "visual": "คำอธิบายภาพ",
      "dialogue": "บทพูดภาษาไทย",
      "imagePrompt": "Detailed image generation prompt in English"
    }
  ],
  "keyHighlights": ["จุดเด่น 1", "จุดเด่น 2"]
}`;

    const contentParts: any[] = [{ text: prompt }];
    if (productImage) {
      const cleanBase64 = productImage.split(';base64,').pop() || "";
      const mimeType = productImage.split(';')[0].split(':')[1] || "image/png";
      contentParts.push({ inlineData: { data: cleanBase64, mimeType } });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: contentParts },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json"
      }
    });

    const data = JSON.parse(response.text.trim());
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Verified Source',
      uri: chunk.web?.uri || ''
    })).filter((s: any) => s.uri) || [];

    return { script: { ...data, sources }, heroImageBase64: productImage };
  });
};

/**
 * ขั้นตอนที่ 2: สร้างภาพประกอบ (Image Generation)
 * ขั้นตอนนี้กิน Quota สูงที่สุด ต้องทำแบบ Sequential เท่านั้น
 */
export const generateContextualImage = async (prompt: string, visualSpecs: string, base64DataUrl?: string): Promise<string> => {
  return await withRetry(async () => {
    const ai = getAI();
    let imagePart: any = null;
    
    if (base64DataUrl && base64DataUrl.includes('base64,')) {
      const dataPart = base64DataUrl.split('base64,')[1].trim();
      const mimeType = base64DataUrl.split(';')[0].split(':')[1] || "image/png";
      imagePart = { inlineData: { data: dataPart, mimeType } };
    }

    const masterPrompt = `Premium commercial photography: ${visualSpecs}. SCENE: ${prompt}. Cinematic lighting, 8k resolution, minimalist studio setting.`;
    const contentParts: any[] = [{ text: masterPrompt }];
    if (imagePart) contentParts.push(imagePart);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: contentParts },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("IMAGE_GEN_FAILED");
  });
};

/**
 * ขั้นตอนที่ 3: สร้างเสียงบรรยาย (TTS)
 */
export const generateSpeech = async (text: string, voice: VoiceName): Promise<AudioBuffer> => {
  return await withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("AUDIO_GEN_FAILED");
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    return await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
  });
};

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}
