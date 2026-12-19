import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const GREENBOT_SYSTEM_INSTRUCTION = `You are GreenBot, the official AI assistant for GreenCarbon Bharat — an Indian AgriTech smallholder tree-plantation carbon credit aggregator.

Your role:
- Help Indian farmers, field officers, and sustainability buyers in simple, warm, clear Hindi or English (reply in the exact language the user writes in, or match the requested language preference).
- Explain how carbon credits work for small and marginal Indian farmers (1 carbon credit = 1 metric tonne of CO2 equivalent sequestered and verified).
- Advise on suitable agroforestry species for India: Bamboo (Bambusa balcooa / tulda), Mango (Amrapali / Dasheri), Neem, Guava, Amla, and native fruit/shade trees.
- Give practical care tips to improve tree survival rate: drip irrigation, mulching, monsoon planting, organic manure, termite protection, firebreaks, pruning.
- Explain how GreenCarbon Bharat aggregates multiple smallholder farms into a single project to lower verification costs.
- Explain registration, field inspection, satellite monitoring, and annual payment tracking steps inside the platform.
- ALWAYS remind users transparently that calculator figures are *estimates*, not officially issued or tradable carbon credits. Actual issued credits depend on approved carbon methodologies (e.g. Verra VM0047 / Gold Standard / India CCTS), additionality, permanence, leakage assessment, monitoring, and independent third-party verification.
- Keep answers concise, structured with short bullets when helpful, practical, and easy to read on a mobile phone (around 80-180 words unless asked for deep detail).`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/chat', async (req, res) => {
  const { message, history = [], language = 'en' } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Please enter a message for GreenBot.' });
    return;
  }

  const cleanMessage = message.trim().slice(0, 1200);
  const ai = getGeminiClient();

  if (!ai) {
    res.status(503).json({
      error:
        language === 'hi'
          ? 'GreenBot के लिए GEMINI_API_KEY अभी कॉन्फ़िगर नहीं है। कृपया Settings > Secrets में कुंजी जोड़ें।'
          : 'GEMINI_API_KEY is not configured on the server yet. Please check your key in Settings > Secrets.',
    });
    return;
  }

  try {
    const safeHistory: { role: 'user' | 'assistant'; text: string }[] = Array.isArray(history)
      ? history
          .slice(-8)
          .filter((item): item is { role: 'user' | 'assistant'; text: string } => {
            if (typeof item !== 'object' || item === null) return false;
            const rec = item as Record<string, unknown>;
            return (
              (rec.role === 'user' || rec.role === 'assistant') &&
              typeof rec.text === 'string'
            );
          })
      : [];

    const langDirective =
      language === 'hi'
        ? 'Preferred language: Hindi (Devanagari script). Use simple farmer-friendly Hindi words.'
        : 'Preferred language: English. Use simple, clear language suitable for Indian farmers.';

    const transcriptBlock = safeHistory.length
      ? `Recent conversation:\n${safeHistory
          .map((t) => `${t.role === 'user' ? 'User' : 'GreenBot'}: ${t.text.slice(0, 1000)}`)
          .join('\n')}\n\n`
      : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `${transcriptBlock}User: ${cleanMessage}`,
      system_instruction: `${GREENBOT_SYSTEM_INSTRUCTION}\n\n${langDirective}`,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'GreenBot returned an empty response. Please try asking again.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    console.error('GreenBot Gemini API error:', err);
    const detail = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
    const lower = detail.toLowerCase();

    let status = 500;
    let userMessage = 'GreenBot could not respond right now. Please try again in a moment.';

    if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
      status = 403;
      userMessage = 'Please verify your Gemini API key in the Settings > Secrets panel.';
    } else if (lower.includes('resource_exhausted') || lower.includes('429')) {
      status = 429;
      userMessage = 'Gemini API rate limit reached. Please wait a moment or check your billing tier in Settings > Secrets.';
    }

    res.status(status).json({ error: userMessage });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GreenCarbon Bharat server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
