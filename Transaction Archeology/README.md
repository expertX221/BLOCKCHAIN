# OSS Intelligence — Transaction Archaeology

An open-source economic intelligence workspace for exploring blockchain transactions, wallets, project funding, repository health, dependency exposure, and investigation reports.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Gemini API key for live Gemini investigation and chat features

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root and add your Gemini key:

   ```env
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   PORT=3000
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed in the terminal (normally `http://localhost:3000`).

## Production build

```bash
npm run build
npm start
```

## Notes

- Keep `GEMINI_API_KEY` on the server. Never add it to frontend code or commit your `.env` file.
- Without a Gemini key, the app's AI features use their configured demo/offline behavior.
- Treat sample dashboard records as illustrative unless they are connected to a verified data source.
- Gemini-generated explanations are analysis, not proof. Verify claims against the underlying transaction, repository, or dependency evidence.
