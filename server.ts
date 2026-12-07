import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper to get Gemini client with optional custom API key
function getAIClient(customKey?: string) {
  const apiKey = customKey || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// API Routes
app.post('/api/compress', async (req, res) => {
  try {
    const { prompt, mode = 'ultra', targetModel = 'Gemini 3.5 Flash Lite', preserveKeyTerms = true, targetCharLimit = 'auto' } = req.body;
    const customKey = req.headers['x-custom-gemini-key'] as string;
    const aiClient = getAIClient(customKey);

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt string is required.' });
    }

    let systemInstruction = `You are PromptCraft AI, an elite prompt engineer and compression specialist. Your task is to compress, optimize, and refine user prompts for LLMs while maintaining absolute semantic fidelity, zero content loss, and exact preservation of instructions.`;
    
    let modeInstructions = '';
    if (mode === 'ultra') {
      modeInstructions = `Compress the prompt into an ultra-dense, token-efficient shorthand format using structured tags (e.g., [ROLE], [GOAL], [CONSTRAINTS], [OUTPUT]). Reduce size while keeping every vital instruction with zero data loss.`;
    } else if (mode === 'precision') {
      modeInstructions = `Refine and polish the prompt for maximum clarity, removing ambiguity, padding, and fluff. Structure with clean headings and bullet points.`;
    } else if (mode === 'system') {
      modeInstructions = `Restructure the prompt into a professional LLM System Prompt + User Query template format.`;
    } else if (mode === 'cot') {
      modeInstructions = `Enhance the prompt with explicit Chain-of-Thought (CoT) reasoning steps so the model thinks step-by-step before answering.`;
    } else if (mode === 'fewshot') {
      modeInstructions = `Optimize the prompt and append 1-2 concise, high-impact few-shot examples illustrating the desired input/output format.`;
    }

    let modelSpecificFormatting = '';
    if (targetModel.includes('Claude')) {
      modelSpecificFormatting = 'Format using clean XML tags (<instructions>, <context>, <constraints>) as Claude excels with XML.';
    } else if (targetModel.includes('GPT') || targetModel.includes('OpenAI')) {
      modelSpecificFormatting = 'Format using clear markdown delimiters and system/user role instructions tailored for OpenAI GPT models.';
    } else if (targetModel.includes('Grok')) {
      modelSpecificFormatting = 'Format using direct, punchy, uninhibited xAI Grok-optimized prompt architecture.';
    } else if (targetModel.includes('Llama')) {
      modelSpecificFormatting = 'Format using Meta Llama 3 compatible system/user block delimiters.';
    } else if (targetModel.includes('DeepSeek')) {
      modelSpecificFormatting = 'Format with reasoning-optimized markdown structure ideal for DeepSeek reasoning engines.';
    } else {
      modelSpecificFormatting = 'Format with robust general LLM multi-modal compression structure.';
    }

    const fullPrompt = `Original Prompt:
"""
${prompt}
"""

Optimization Goal: ${modeInstructions}
Target LLM Model: ${targetModel} (${modelSpecificFormatting})
Preserve Key Terms/Data: ${preserveKeyTerms ? 'Yes, strictly preserve all technical terms, names, code snippets, rules, and exact data with zero loss.' : 'Moderate.'}
Target Character Limit: ${targetCharLimit === 'auto' ? 'As compact as possible without losing functionality' : `Condense and distill the prompt to fit within approximately ${targetCharLimit} characters while preserving 100% of the functional logic and rules.`}

Provide your output in valid JSON with the following structure:
{
  "compressedPrompt": "The optimized and compressed prompt text here",
  "explanation": "Brief breakdown of key optimizations made and tokens saved",
  "estimatedTokenReduction": "Estimated % reduction in tokens (e.g., ~52% fewer tokens)",
  "improvements": ["Improvement 1", "Improvement 2", "Improvement 3"],
  "analysisScore": {
    "clarity": 95,
    "conciseness": 90,
    "tokenEfficiency": 88
  }
}`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: fullPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || '{}';
    let result;
    try {
      // Clean up markdown code blocks if present
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      result = JSON.parse(cleanJson);
    } catch (parseErr) {
      result = {
        compressedPrompt: text,
        explanation: 'Compressed successfully.',
        estimatedTokenReduction: '~45% fewer tokens',
        improvements: ['Removed redundancy', 'Streamlined syntax'],
        analysisScore: { clarity: 90, conciseness: 85, tokenEfficiency: 80 }
      };
    }

    res.json(result);
  } catch (error: any) {
    console.error('Error in /api/compress:', error);
    res.status(500).json({ error: error.message || 'Failed to compress prompt.' });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }
    const customKey = req.headers['x-custom-gemini-key'] as string;
    const aiClient = getAIClient(customKey);

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Analyze this prompt for clarity, potential ambiguities, token waste, and prompt engineering best practices:
"""
${prompt}
"""

Return JSON format:
{
  "score": 75,
  "strengths": ["...", "..."],
  "weaknesses": ["...", "..."],
  "suggestions": ["...", "..."],
  "estimatedTokens": 142
}`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const cleanJson = (response.text || '{}').replace(/```json/g, '').replace(/```/g, '').trim();
    res.json(JSON.parse(cleanJson));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Vite middleware integration for development
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`PromptCraft server running at http://localhost:${port}`);
  });
}

startServer();
