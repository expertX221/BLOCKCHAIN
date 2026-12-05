# OpenTrace

**Every contribution counts. Every distribution is transparent.**

OpenTrace helps organizers record projects, participating organizations, developer profiles, and contribution assessments, then review payout calculations and settle approved distributions through MetaMask and the `OpenTraceDistribution` smart contract on **Ethereum Sepolia**.

> OpenTrace is a prototype for transparent contribution tracking and test-network payouts. It does not independently verify that submitted contribution data is accurate. Use test tokens on Sepolia; do not treat the included token as having monetary value.

## What it does

- Records project, organization, developer, and assessment data.
- Calculates proposed distributions through the trusted Express backend.
- Supports AI-assisted analysis through a server-side Gemini integration.
- Connects MetaMask to approve and execute payouts through the Solidity contract.
- Includes a local JSON persistence fallback and optional Supabase persistence.

## Technology

- **Client:** React 19, TypeScript, Vite
- **Server:** Express, TypeScript, tsx
- **Blockchain:** ethers.js, Solidity, MetaMask, Ethereum Sepolia
- **Data:** local JSON store or optional Supabase
- **AI:** Google Gemini API

## Requirements

- Node.js and npm
- A MetaMask-compatible browser wallet for blockchain flows
- An Ethereum Sepolia RPC connection and Sepolia test funds for contract interactions
- Optional: Supabase project credentials and a Gemini API key

## Run locally

From the application directory:

```sh
cd opentrace-gemini-flash-lite-fixed
npm install
npm run dev
```

The development server starts the Express backend and Vite frontend. By default, the app uses port **3000**.

Available scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Express and Vite development server |
| `npm run lint` | Run the TypeScript compiler without emitting files |
| `npm run build` | Create the production frontend build |
| `npm run test` | Run the automated Node test suite |
| `npm run preview` | Preview the Vite production build |

Before committing or deploying, run:

```sh
npm run lint
npm run test
npm run build
```

## Configuration

Set values in a local `.env` file or in your hosting provider's secret manager. See `.env.example` for the exact variable names and safe defaults.

| Variable | Purpose |
| --- | --- |
| `PORT` | Express server port; defaults to `3000` |
| `APP_URL` | Public application URL |
| `SUPABASE_URL` | Optional Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional server-only Supabase service key |
| `OPEN_TRACE_GEMINI_API_KEY` | Optional server-side Gemini API key |

Never commit secrets or expose the Supabase service-role key or Gemini key in frontend code or client-visible environment variables. When Supabase is not configured, the backend stores data in `.data/opentrace-db.json`; this local file starts empty and should be backed up appropriately if used for persistent production data.

### Gemini quota behavior

The server uses `gemini-3.5-flash-lite` by default and applies local request pacing of five requests per minute per server process. This pacing reduces bursts; it does not guarantee Google's quota or coordinate limits across multiple server instances. A `429 RESOURCE_EXHAUSTED` response generally requires checking the relevant project/model usage and waiting for quota reset when exhausted. Increasing local limits cannot restore a provider quota.

## Smart contracts

The `contracts/` directory contains:

- `OpenTraceDistribution.sol`: escrow and manifest-committed payout workflow, including distribution creation, funding, approval, execution, batching, cancellation, and unused-fund refunds.
- `OpenTraceTestToken.sol`: Sepolia test ERC-20 token (OTINR), intended for test-network use only.

Deploy the contracts to **Ethereum Sepolia (chain ID 11155111)** using your chosen Solidity toolchain. Configure the deployed contract and token addresses in the application settings. Verify the network and addresses before approving any wallet transaction.

## Quality and efficiency notes

The project has separate client, server, hooks, and library modules, plus automated tests. The following practices help keep changes reliable and the app responsive:

- Keep validation, payout calculations, and secret-bearing integrations on the server; treat browser input and AI output as untrusted.
- Reuse the shared API client and centralize request/error handling instead of duplicating fetch logic in views.
- Keep expensive analysis behind explicit user actions, bound request sizes, and avoid repeating identical AI or database work when inputs have not changed.
- Keep UI components focused; move reusable logic into hooks or library modules and avoid unnecessary state that duplicates derived values.
- Preserve TypeScript checks and add regression tests for calculation, validation, persistence, and failure cases whenever those behaviors change.
- For multi-instance deployments, use shared persistent storage and distributed rate limiting; the local JSON store and per-process pacing are not shared across instances.

These are maintenance recommendations, not claims that every optimization is already implemented.

## Project layout

```text
opentrace-gemini-flash-lite-fixed/
├── contracts/       Solidity distribution and test-token contracts
├── server/          Server-side intelligence routes
├── src/
│   ├── components/  Application views and UI components
│   ├── hooks/       Reusable React behavior
│   └── lib/          API, distribution, intelligence, and Web3 helpers
├── supabase/        Database schema
└── tests/           Automated application tests
```

## License

No license is specified in this repository. Contact the repository owner before reusing or redistributing the code.
