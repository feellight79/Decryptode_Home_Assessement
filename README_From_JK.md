# TokenVault

A full-stack DApp for depositing and withdrawing ERC-20 tokens through an on-chain vault. Built for the DecryptCode blockchain engineer assessment: Solidity vault contract, Node/Express API, and Next.js frontend with MetaMask.

---

## What's in the repo

- **Smart contracts** (Hardhat + Solidity): `TokenVault` for custody and a `MockERC20` for local testing.
- **Backend** (Node, Express, ethers): REST API that reads from the vault (balance, total deposits, status, gas estimates).
- **Frontend** (Next.js, React, TypeScript): Connect wallet, view vault balance and status, deposit/withdraw tokens.

The vault is owner-pausable and reentrancy-guarded; the backend and frontend are wired for a single deployed vault and configurable RPC/contract address.

## Tech stack

| Layer      | Stack |
|-----------|--------|
| Contracts | Solidity 0.8.20, OpenZeppelin (Ownable, Pausable, ReentrancyGuard), Hardhat |
| Backend   | Node.js, Express, ethers v6, dotenv |
| Frontend  | Next.js (App Router), React 18, TypeScript, ethers v6, Axios |
| Wallet    | MetaMask (injected provider) |

## Prerequisites

- **Node.js** v18+
- **npm** (or yarn)
- **MetaMask** (or another injected Ethereum provider)
- **Git**

## Quick start

You'll run five things in order: a local chain, the vault, (optionally) a test token, the API, and the app.

### 1. Install and start the chain

From the **project root**:

```bash
npm install
npm run node
```

Leave this terminal open. You should see "Started HTTP and WebSocket JSON-RPC server" and a list of accounts with private keys.

### 2. Deploy the vault (new terminal)

```bash
npm run deploy
```

Copy the printed **contract address** and set it in `backend/.env` (see below). The deploy script targets `--network localhost`, so the chain from step 1 must be running.

### 3. (Optional) Deploy a test token

To test deposit/withdraw without your own ERC-20:

```bash
npm run compile
npx hardhat run scripts/deploy-token.js --network localhost
```

Copy the printed **token address**; you'll paste it into the frontend. The script mints 1000 TEST to the deployer and approves the vault.

### 4. Backend env and run

In **`backend/`**, create a `.env` file if you don't have one (e.g. copy from `.env.example`). Then:

```bash
cd backend
cp .env.example .env
```

In **`backend/.env`** set at least:

```env
PORT=4000
RPC_URL=http://localhost:8545
CONTRACT_ADDRESS=<vault address from step 2>
```

Then:

```bash
npm install
npm start
```

Health: `GET http://localhost:4000/api/health`. Vault status: `GET http://localhost:4000/api/vault/status`.

### 5. Frontend env and run

In **`frontend/`**:

```bash
cd frontend
npm install
```

Create **`frontend/.env.local`** (or copy from example):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
NEXT_PUBLIC_CONTRACT_ADDRESS=<same vault address>
```

Then:

```bash
npm run dev
```

Open **http://localhost:3000**, connect MetaMask to **Hardhat Local** (RPC `http://127.0.0.1:8545`, Chain ID **1337**). Use the deployer account (or one with TEST and approval) for deposit/withdraw.

## Project layout

```
├── contracts/
│   ├── TokenVault.sol
│   └── MockERC20.sol
├── scripts/
│   ├── deploy.js
│   └── deploy-token.js
├── backend/
│   ├── src/
│   │   ├── config/       # RPC + contract (ABI, address)
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/       # Response helpers
│   ├── verify-setup.js
│   └── check-contract.js
├── frontend/
│   └── src/
│       ├── app/
│       ├── context/     # Wallet, Vault state
│       ├── hooks/       # useVaultTransaction
│       ├── lib/         # Contract ABI, getSigner, getVaultContract
│       ├── services/
│       └── types/
├── hardhat.config.js
└── package.json
```

## Main scripts

| Command | Where | Purpose |
|--------|--------|--------|
| `npm run node` | Root | Start local chain |
| `npm run compile` | Root | Compile contracts |
| `npm run deploy` | Root | Deploy vault to localhost |
| `npx hardhat run scripts/deploy-token.js --network localhost` | Root | Deploy test token |
| `npm start` | backend | Run API |
| `npm run dev` | frontend | Run dev server |
| `node verify-setup.js` | backend | Verify RPC + contract |
| `node check-contract.js` | backend | Check contract at CONTRACT_ADDRESS |

## Using the app

1. **MetaMask:** Add network RPC `http://127.0.0.1:8545`, Chain ID **1337**. Use the account that deployed (and, if you ran it, the one that received TEST and approval from `deploy-token.js`).
2. **Home:** Connect wallet, then open "Go to Vault Operations".
3. **Vault page:** Paste the **token address** (from deploy-token or your own ERC-20). Use "Get Balance" / "Get Total", then Deposit or Withdraw. Approve the token for the vault once if needed (e.g. via deploy script or manually).

Gas is paid in ETH on the connected network; vault balance is in tokens and is unaffected by gas.

## API (backend)

- `GET /api/health` — Health check.
- `GET /api/vault/status` — Vault paused/unpaused.
- `GET /api/vault/balance/:userAddress/:tokenAddress` — User's vault balance for token.
- `GET /api/vault/total/:tokenAddress` — Total deposits for token.
- `POST /api/vault/estimate-deposit` — Body: `{ tokenAddress, amount }`.
- `POST /api/vault/estimate-withdraw` — Body: `{ tokenAddress, amount }`.

All endpoints return JSON with `success` and either `data` or `error`.

## Design notes

The contract holds one vault per deployment with per-user, per-token balances; the owner can pause, and deposit/withdraw are protected against reentrancy. The backend only reads from the chain (no private keys) and uses env for config. The frontend keeps wallet and vault state in context and runs the signing flow in a hook, then refreshes data from the API after each transaction.

## Troubleshooting

- **"Contract not initialized" / no contract at address:** Redeploy vault with `npm run deploy` (node running), set `CONTRACT_ADDRESS` in `backend/.env`, restart backend. Use `node check-contract.js` in `backend/` to confirm code at that address.
- **Deposit fails (e.g. allowance or transfer):** Ensure the vault is approved for the token for the connected account, and the account has enough token balance.
- **MetaMask "wrong network":** Use the Hardhat Local network (RPC 8545, Chain ID 1337). For "malicious"/scam warnings, ensure you're not on mainnet.

—

Jaroslaw Kaminski
