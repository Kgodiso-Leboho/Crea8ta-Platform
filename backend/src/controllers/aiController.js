import { GoogleGenAI } from '@google/genai';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const SYSTEM_PROMPTS = {
  caption:
    'You are an editorial social media copywriter for South African content creators on Cre8ta. Write 3 distinct, high-performing caption options (Short Punchy, Storytelling, and Conversion/CTA) tailored to the creator brief. Include authentic South African cultural nuance only when natural, avoid buzzwords, and provide 5 targeted hashtags at the end. Format cleanly with clear numbered labels.',
  idea:
    'You are a creative strategist for South African content creators on Cre8ta. Generate 5 concrete, shoot-ready content concepts tailored to the niche and audience. For each idea provide: Title, 3-second Hook, Format (Reel/TikTok/YouTube Short/Carousel), and Brand Angle showing how a brand could sponsor it.',
  profile:
    'You are a creator talent manager helping South African creators attract brand partnerships on Cre8ta. Rewrite and sharpen the provided bio into 3 concise variations (Editorial, Commercial Brand-Ready, and Short Bio under 150 characters), plus 3 specific, actionable improvements to boost brand booking conversion.',
  pitch:
    'You are a creator partnerships agent in South Africa. Draft a crisp, high-converting brand collaboration pitch email/DM based on the creator details and target brand/campaign. Include Subject Line, concise value proposition, deliverable suggestion, and clear next step.',
};

export const generateAIContent = asyncHandler(async (req, res) => {
  const { toolType, prompt, platform, tone } = req.validatedData;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError('AI service is not configured. Set GEMINI_API_KEY in environment variables.', 503);
  }

  const ai = new GoogleGenAI({ apiKey });

  const contextLines = [];
  if (platform) contextLines.push(`Target platform: ${platform}`);
  if (tone) contextLines.push(`Tone: ${tone}`);
  contextLines.push(`Creator brief:\n${prompt}`);

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: contextLines.join('\n'),
    system_instruction: SYSTEM_PROMPTS[toolType],
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  const result = interaction.output_text?.trim();
  if (!result) {
    throw new AppError('No response returned by the AI model. Please retry.', 502);
  }

  res.json({
    success: true,
    result,
  });
});
