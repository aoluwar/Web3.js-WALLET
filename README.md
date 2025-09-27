# Web3 Wallet Application

A simple web-based Ethereum wallet application built with web3.js that allows users to connect their MetaMask wallet, view account information, send transactions, and interact with smart contracts.

## Features

- Connect to MetaMask wallet
- View account address and balance
- Send ETH transactions
- Load and interact with smart contracts
- Responsive design

## Prerequisites

- [MetaMask](https://metamask.io/) browser extension installed
- Node.js and npm installed

## Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

## Usage

1. Start the development server:

```bash
npm start
```

2. Open your browser and navigate to the local server address (typically http://localhost:3000)
3. Click "Connect Wallet" to connect your MetaMask wallet
4. Once connected, you can:
   - View your account address and ETH balance
   - Send ETH to another address
   - Load a smart contract by providing its address and ABI
   - Interact with the loaded contract's functions

## Smart Contract Interaction

To interact with a smart contract:

1. Enter the contract address in the "Contract Address" field
2. Paste the contract ABI (in JSON format) in the "Contract ABI" field
3. Click "Load Contract"
4. Select a function from the dropdown menu
5. Fill in any required function parameters
6. Click "Call Function" to execute

## Technologies Used

- HTML5, CSS3, JavaScript
- [Web3.js](https://web3js.readthedocs.io/) - Ethereum JavaScript API
- [MetaMask](https://metamask.io/) - Ethereum wallet and gateway

## Security Notes

- This is a demonstration application and should not be used to manage large amounts of cryptocurrency
- Always verify transaction details before confirming in MetaMask
- Never share your private keys or seed phrases