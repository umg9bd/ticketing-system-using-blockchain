# BlockTicket - Decentralized Ticketing System

A full-stack, Web3-powered ticketing system built for seamless event creation, ticket purchasing, and a secondary market for ticket transfers. 

### Why BlockTicket?
Built utilizing modern blockchain standards, this system eliminates ticket fraud, ensures event organizers get paid automatically, and allows users to trustlessly buy/transfer tickets across accounts on a fully secure local blockchain.

---

## Tech Stack
* **Blockchain:** Solidity (`^0.8.28`), Hardhat Local Node
* **Frontend:** Next.js (App Router), React, Vanilla CSS (Glassmorphism UI)
* **Web3 Integration:** Ethers.js v6, MetaMask

---

##  How to Run the Project 

You will need **three terminal windows** open in VS Code.

### Step 1: Start the Local Blockchain (Terminal 1)
This boots up a local Ethereum network with 20 fake accounts loaded with 10,000 fake ETH for testing.
```bash
cd backend
npx hardhat node
```
*(Leave this terminal running in the background!)*

### Step 2: Deploy the Smart Contract (Terminal 2)
This compiles `TicketSystem.sol` and deploys it to your running local blockchain. It automatically injects the compiled ABI and contract address directly into your Next.js frontend!
```bash
cd backend
npx hardhat run scripts/deploy.js --network localhost
```

### Step 3: Start the Next.js App (Terminal 3)
```bash
cd frontend
npm run dev
```
Once the text turns green, open your web browser and go to: `http://localhost:3000`

---

## Setting Up MetaMask for Testing

To interact with the app, you need to import the fake funding accounts.

1. **Add the Local Network**:
   - Open MetaMask -> Settings -> Networks -> Add Network Manually
   - **Network Name:** Hardhat Local
   - **New RPC URL:** `http://127.0.0.1:8545/`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
2. **Import Accounts**:
   - Look at **Terminal 1** (`npx hardhat node`). You will see a list of Accounts and Private Keys.
   - Copy `Private Key 0`.
   - Open MetaMask -> Click Account Dropdown -> **Add account or hardware wallet** -> **Import Account**.
   - Paste the Private Key. Repeat for Account 1 to test ticket transfers!
3. **Important Note on Account Switching**:
   - Our app features responsive auto-reloading! If you want to log in as another user, simply open MetaMask, switch the active account, and the website will automatically refresh and fetch that person's dashboard.

---

## Key Features 
* **Security First (`TicketSystem.sol`)**: Custom `fallback()` function prevents MetaMask from crashing the terminal with arbitrary token checks. Reentrancy protections inside `withdrawFunds()`. Requirements to block transferring a ticket to yourself (`msg.sender`).
* **Secondary Market**: Users can transfer valid, un-used tickets to a different hash address directly from their dashboard.
* **Smart UI Architecture**: The frontend uses a custom JavaScript `Set` memory map to seamlessly deduplicate tickets resolving circular transfers (A -> B -> A) saving expensive on-chain logic gas fees.
