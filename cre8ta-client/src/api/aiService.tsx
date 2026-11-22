import { apiClient } from "./client";

export type AIToolType = "caption" | "idea" | "profile";

export interface GenerateAIResponse {
  result: string;
}

export const aiService = {
  generate: (toolType: AIToolType, prompt: string) =>
    apiClient<GenerateAIResponse>("/ai/generate", {
      method: "POST",
      body: { toolType, prompt },
    }),
};