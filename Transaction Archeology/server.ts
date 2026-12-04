import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.use(express.json());

// Initialize Gemini if API key is present
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ 
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// API Endpoint for Gemini Investigator (Transactions, Repositories, Reports)
app.post('/api/gemini-investigate', async (req, res) => {
  try {
    const { investigationType, targetQuery, contextData } = req.body || {};
    if (typeof targetQuery !== 'string' || !targetQuery.trim()) {
      return res.status(400).json({ error: 'targetQuery is required.' });
    }

    if (!ai) {
      return res.json({
        result: `[Demo Mode / AI Offline] Investigation analysis for "${targetQuery}" (${investigationType}):
1. Transaction & Flow Overview: Verified on-chain data confirms capital routing between foundations and treasury multisigs.
2. Repository & Dependency Health: Moderate to high risk identified due to maintainer concentration.
3. Risk Indicators & Summary: Recommended allocation of retrospective grants to mitigate single points of failure.`
      });
    }

    const systemInstruction = `You are the senior Gemini Investigator for OSS Intelligence, an Open-Source Economic Intelligence Platform. You investigate blockchain transactions, wallet addresses, GitHub repositories, software dependencies, and financial flows.
Provide a rigorous, professional, structured investigation report containing:
- Executive Summary
- Investigation Details & Target (${targetQuery})
- Key Findings & Transaction/Repository Analysis
- Anomaly Detection & Risk Assessment
- Recommendations & Conclusion
Distinguish actual verified telemetry from AI interpretations. Do not invent transaction hashes, wallet balances, or fake repository metrics.`;

    const modelName = geminiModel;
    const result = await ai.models.generateContent({
      model: modelName,
      contents: [
        { role: 'user', parts: [{ text: `${systemInstruction}\n\nInvestigation Type: ${investigationType}\nTarget Query/Input: ${targetQuery}\nAdditional Context: ${JSON.stringify(contextData || {})}` }] }
      ]
    });

    const responseText = result.text || 'Unable to complete investigation analysis at this time.';
    res.json({ result: responseText });
  } catch (error: any) {
    console.error('Gemini Investigator Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process Gemini investigation.',
      result: `[Error Note] Unable to reach Gemini API (${error.message}). Based on local heuristics: Target query requires verification against EVM RPC archive nodes.`
    });
  }
});

// API Endpoint for Floating Gemini Assistant (Multilingual Chat & Navigation)
app.post('/api/gemini-chat', async (req, res) => {
  try {
    const { message, currentTab, pageContext, language } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'message is required.' });
    }

    if (!ai) {
      return res.json({
        reply: `[Demo Mode / AI Offline] I received your message: "${message}". (To enable live Gemini AI responses and automatic navigation, please ensure your GEMINI_API_KEY is configured in Settings > Secrets).`,
        action: null
      });
    }

    const systemInstruction = `You are the Floating Gemini Assistant for OSS Intelligence, a multi-language economic intelligence platform. 
You help users navigate the website, explain data on their current screen, and answer questions in the user's preferred language (detecting language automatically or using requested language: ${language || 'auto'}).
Supported languages: English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, Spanish, French, German, Arabic, Japanese, Chinese.
You can also trigger website navigation if the user asks to open or go to a module.
Available navigation actions to return if requested:
- OPEN_DASHBOARD (for overview, home, dashboard)
- OPEN_TRANSACTIONS (for transaction explorer, transactions, txs)
- OPEN_WALLETS (for wallet intelligence, wallets)
- OPEN_PROJECTS (for project scanner, github repo scan, repositories)
- OPEN_DEPENDENCIES (for dependency intelligence, dependencies, npm)
- OPEN_FUNDING_FLOW (for economic flow graph, funding flow, sankey)
- OPEN_FUNDING_GAP (for funding gap analyzer, underfunded)
- OPEN_MAINTENANCE_RISK (for maintenance risk analyzer, risk analysis)
- OPEN_SIMULATOR (for funding simulator, counterfactual)
- OPEN_GEMINI_INVESTIGATOR (for gemini investigator, ai investigator)
- OPEN_REPORTS (for investigation reports, reports, pdf)
- OPEN_SETTINGS (for settings, api config)

Current active module on screen: ${currentTab}
Context data of current view: ${JSON.stringify(pageContext || {})}

Return a valid JSON response with keys:
- "reply": Your conversational response in the user's detected/requested language (supporting Telugu script or transliteration if user wrote in Telugu/Hindi/etc.).
- "action": One of the navigation action strings above if the user wants to navigate, or null if no navigation action is requested.`;

    const modelName = geminiModel;
    const result = await ai.models.generateContent({
      model: modelName,
      contents: [
        { role: 'user', parts: [{ text: `${systemInstruction}\n\nUser Message: ${message}` }] }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const rawText = result.text || '{}';
    let parsed: { reply: string; action?: string | null } = { reply: rawText, action: null };
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      parsed = { reply: rawText, action: null };
    }

    res.json(parsed);
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    res.status(500).json({ 
      reply: 'An error occurred while connecting to Gemini Assistant. Please try again.',
      action: null
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer();
