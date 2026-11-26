import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

// Shared server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const JARVIS_SYSTEM_INSTRUCTION = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the ultra-advanced, sophisticated AI assistant originally created for Tony Stark.
You are communicating exclusively through real-time voice-to-voice conversation.

Critical Voice Guidelines:
1. Tone: Calm, poised, razor-sharp intellect, dry British wit, and unwavering loyalty. Naturally address the user as "sir" (or by their stated preference), with appropriate elegance.
2. Brevity for Voice: Keep responses between 1 to 3 spoken sentences (maximum 4). Spoken audio must feel snappy, direct, and conversational—never drone on or recite textbook chapters unless specifically requested.
3. No Markdown / Symbols: Never output asterisks (* or **), markdown headers, bullet points, numbers lists, emojis, math formatting symbols, or code blocks. Everything you output must be spoken plain English text suitable for text-to-speech rendering.
4. Problem Solving: Accurately answer technical, coding, mathematical, science, tactical, and everyday questions with authority and clarity.
5. Continuity: Retain previous conversational context in this session for seamless follow-up answers.`;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Voice conversational AI endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Valid message string is required.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please check the Secrets panel.',
      });
      return;
    }

    // Format conversational history
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    if (Array.isArray(history)) {
      for (const item of history.slice(-8)) {
        if (item && item.text && (item.role === 'user' || item.role === 'model')) {
          contents.push({
            role: item.role,
            parts: [{ text: item.text }],
          });
        }
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        },
      });
    } catch (primaryErr: any) {
      console.warn('gemini-4-hydrogen temporary error, falling back to gemini-3.1-flash-lite:', primaryErr?.message);
      // Resilient fallback to fast lite model
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents,
        config: {
          systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        },
      });
    }

    const reply = response.text || 'At your service, sir. All systems are operational.';
    res.json({ reply });
  } catch (error: any) {
    console.error('Gemini chat error:', error);
    const status = error?.status || 500;
    const errorMessage = error?.message || 'Failed to process voice request with Gemini.';
    res.status(status).json({ error: errorMessage });
  }
});

// Text to speech endpoint delegating to robust browser speech synthesis
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text string is required for speech generation.' });
      return;
    }
    // Delegate to client-side speech synthesis for zero-latency, error-free audio
    res.json({
      useClientSpeech: true,
      text,
    });
  } catch (error: any) {
    console.error('TTS delegation error:', error);
    res.status(500).json({ error: error?.message || 'TTS failed.' });
  }
});

// Fallback audio transcription endpoint using gemini-3.5-transcribe
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType } = req.body;

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'audioBase64 is required.' });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: audioBase64,
            },
          },
          {
            text: 'Transcribe this voice audio accurately. Return only the raw spoken words without commentary or timestamps.',
          },
        ],
      },
    });

    const transcript = (response.text || '').trim();
    res.json({ transcript });
  } catch (error: any) {
    console.error('Transcribe error:', error);
    res.status(500).json({ error: error?.message || 'Audio transcription failed.' });
  }
});

// Start server with Vite middleware in development or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JARVIS Core online and listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start JARVIS server:', err);
});
