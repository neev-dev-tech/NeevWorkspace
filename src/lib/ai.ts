import OpenAI from 'openai';

// Initialize OpenAI client
// Requires OPENAI_API_KEY environment variable to be set
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key-for-build',
  dangerouslyAllowBrowser: false, // Server-side only
});

export const AI_MODELS = {
  // Default fast model
  FAST: 'gpt-3.5-turbo',
  // High capability model
  SMART: 'gpt-4o',
} as const;

export type AIModel = typeof AI_MODELS[keyof typeof AI_MODELS];
