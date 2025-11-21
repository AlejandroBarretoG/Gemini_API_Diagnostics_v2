import { GoogleGenAI, Modality } from "@google/genai";

// Initialize the client
// We use a getter to ensure we pick up the key if it's set late in the lifecycle,
// though in this app it's set at boot.
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY not found in process.env");
  return new GoogleGenAI({ apiKey });
};

export const generateText = async (prompt: string, model = "gemini-2.5-flash") => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });
  return response.text;
};

export const generateImage = async (prompt: string) => {
  const ai = getAiClient();
  // Using the 'nano banana' equivalent model as per instructions for standard generation
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      }
    }
  });
  
  // Iterate to find inlineData
  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("No image data found in response");
};

export const generateSpeech = async (text: string, voiceName = 'Kore') => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });
  
  const parts = response.candidates?.[0]?.content?.parts;
  if (parts && parts[0]?.inlineData?.data) {
    return parts[0].inlineData.data; // Returns base64 string
  }
  throw new Error("No audio data found in response");
};

export const generateVideo = async (prompt: string) => {
  const ai = getAiClient();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  // Polling loop
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Check every 5s
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed or no URI returned");

  // Fetch the actual video bytes using the key
  const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const generateMultimodal = async (text: string, base64Image: string, mimeType: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image
          }
        },
        { text }
      ]
    }
  });
  return response.text;
};

export const searchGrounding = async (query: string) => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: query,
       config: {
         tools: [{googleSearch: {}}],
       },
    });
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const text = response.text;
    
    return { text, chunks };
};