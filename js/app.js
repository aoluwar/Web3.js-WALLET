// Web3 Wallet Application

// DOM Elements
const connectButton = document.getElementById('connect-button');
const connectionStatus = document.getElementById('connection-status');
const accountAddress = document.getElementById('account-address');
const accountBalance = document.getElementById('account-balance');
const transactionForm = document.getElementById('transaction-form');
const recipientAddress = document.getElementById('recipient-address');
const amountInput = document.getElementById('amount');
const sendButton = document.getElementById('send-button');
const contractAddressInput = document.getElementById('contract-address');
const contractAbiInput = document.getElementById('contract-abi');
const loadContractButton = document.getElementById('load-contract-button');
const contractFunctions = document.getElementById('contract-functions');
const functionSelector = document.getElementById('function-selector');
const functionInputs = document.getElementById('function-inputs');
const callFunctionButton = document.getElementById('call-function-button');
const functionResult = document.getElementById('function-result');
const notification = document.getElementById('notification');

// Web3 instance
let web3;
let currentAccount;
let currentContract;

// Initialize the application
async function init() {
    // Check if MetaMask is installed
    if (window.ethereum) {
        try {
            // Create a new Web3 instance
            web3 = new Web3(window.ethereum);
            console.log('Web3 instance created');
            
            // Check if already connected
            const accounts = await web3.eth.getAccounts();
            if (accounts.length > 0) {
                handleAccountsChanged(accounts);
            }
        } catch (error) {
            showNotification('Error initializing Web3: ' + error.message, true);
        }
    } else {
        connectionStatus.textContent = 'MetaMask not detected. Please install MetaMask to use this application.';
        showNotification('MetaMask not detected. Please install MetaMask.', true);
    }
}

// Connect to MetaMask
async function connectWallet() {
    if (!window.ethereum) {
        showNotification('MetaMask not detected. Please install MetaMask.', true);
        return;
    }

    try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        handleAccountsChanged(accounts);
        showNotification('Connected to MetaMask successfully!');
    } catch (error) {
        showNotification('Error connecting to MetaMask: ' + error.message, true);
    }
}

// Handle account changes
function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        connectionStatus.textContent = 'Not connected to Ethereum network';
        accountAddress.textContent = 'Not connected';
        accountBalance.textContent = '0 ETH';
        sendButton.disabled = true;
        currentAccount = null;
    } else {
        currentAccount = accounts[0];
        connectionStatus.textContent = 'Connected to Ethereum network';
        accountAddress.textContent = currentAccount;
        sendButton.disabled = false;
        updateBalance();
    }
}

// Update account balance
async function updateBalance() {
    if (!currentAccount) return;
    
    try {
        const balance = await web3.eth.getBalance(currentAccount);
        const ethBalance = web3.utils.fromWei(balance, 'ether');
        accountBalance.textContent = parseFloat(ethBalance).toFixed(4) + ' ETH';
    } catch (error) {
        showNotification('Error fetching balance: ' + error.message, true);
    }
}

// Send transaction
async function sendTransaction(recipient, amount) {
    if (!currentAccount) {
        showNotification('Please connect your wallet first', true);
        return;
    }

    try {
        // Convert amount to wei
        const amountWei = web3.utils.toWei(amount.toString(), 'ether');
        
        // Send transaction
        const tx = await web3.eth.sendTransaction({
            from: currentAccount,
            to: recipient,
            value: amountWei
        });
        
        showNotification('Transaction sent successfully! TX Hash: ' + tx.transactionHash);
        updateBalance();
        return tx;
    } catch (error) {
        showNotification('Error sending transaction: ' + error.message, true);
        throw error;
    }
}

// Load contract
function loadContract() {
    const address = contractAddressInput.value.trim();
    let abi;
    
    try {
        abi = JSON.parse(contractAbiInput.value.trim());
    } catch (error) {
        showNotification('Invalid ABI format. Please check your input.', true);
        return;
    }
    
    if (!web3.utils.isAddress(address)) {
        showNotification('Invalid contract address. Please check your input.', true);
        return;
    }
    
    try {
        currentContract = new web3.eth.Contract(abi, address);
        populateFunctionSelector(abi);
        contractFunctions.classList.remove('hidden');
        showNotification('Contract loaded successfully!');
    } catch (error) {
        showNotification('Error loading contract: ' + error.message, true);
    }
}

// Populate function selector
function populateFunctionSelector(abi) {
    // Clear previous options
    functionSelector.innerHTML = '<option value="">Select a function</option>';
    
    // Add contract functions to selector
    abi.forEach((item, index) => {
        if (item.type === 'function') {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = item.name;
            functionSelector.appendChild(option);
        }
    });
}

// Generate function input fields
function generateFunctionInputs(functionAbi) {
    functionInputs.innerHTML = '';
    
    if (!functionAbi.inputs || functionAbi.inputs.length === 0) {
        functionInputs.innerHTML = '<p>No inputs required</p>';
        return;
    }
    
    functionAbi.inputs.forEach((input, index) => {
        const inputGroup = document.createElement('div');
        inputGroup.className = 'form-group';
        
        const label = document.createElement('label');
        label.textContent = `${input.name} (${input.type}):`;
        label.setAttribute('for', `input-${index}`);
        
        const inputField = document.createElement('input');
        inputField.id = `input-${index}`;
        inputField.setAttribute('data-type', input.type);
        inputField.placeholder = input.type;
        
        inputGroup.appendChild(label);
        inputGroup.appendChild(inputField);
        functionInputs.appendChild(inputGroup);
    });
}

// Call contract function
async function callContractFunction(functionAbi) {
    if (!currentContract || !currentAccount) {
        showNotification('Please connect your wallet and load a contract first', true);
        return;
    }
    
    try {
        const inputs = Array.from(functionInputs.querySelectorAll('input')).map(input => {
            const value = input.value;
            const type = input.getAttribute('data-type');
            
            // Handle different types
            if (type.includes('int')) {
                return web3.utils.toBN(value).toString();
            }
            return value;
        });
        
        let result;
        const functionName = functionAbi.name;
        
        // Check if function is view/pure or requires transaction
        if (functionAbi.stateMutability === 'view' || functionAbi.stateMutability === 'pure') {
            result = await currentContract.methods[functionName](...inputs).call();
        } else {
            result = await currentContract.methods[functionName](...inputs).send({ from: currentAccount });
        }
        
        functionResult.textContent = JSON.stringify(result, null, 2);
        functionResult.classList.remove('hidden');
        showNotification('Function called successfully!');
    } catch (error) {
        showNotification('Error calling function: ' + error.message, true);
    }
}

// Show notification
function showNotification(message, isError = false) {
    notification.textContent = message;
    notification.className = 'notification' + (isError ? ' error' : '');
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}

// Event Listeners
connectButton.addEventListener('click', connectWallet);

transactionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const recipient = recipientAddress.value.trim();
    const amount = parseFloat(amountInput.value);
    
    if (!web3.utils.isAddress(recipient)) {
        showNotification('Invalid recipient address', true);
        return;
    }
    
    if (isNaN(amount) || amount <= 0) {
        showNotification('Please enter a valid amount', true);
        return;
    }
    
    try {
        await sendTransaction(recipient, amount);
        recipientAddress.value = '';
        amountInput.value = '';
    } catch (error) {
        console.error('Transaction failed:', error);
    }
});

loadContractButton.addEventListener('click', loadContract);

functionSelector.addEventListener('change', () => {
    const selectedIndex = functionSelector.value;
    if (!selectedIndex) {
        functionInputs.innerHTML = '';
        return;
    }
    
    const functionAbi = JSON.parse(contractAbiInput.value)[selectedIndex];
    generateFunctionInputs(functionAbi);
});

callFunctionButton.addEventListener('click', () => {
    const selectedIndex = functionSelector.value;
    if (!selectedIndex) {
        showNotification('Please select a function', true);
        return;
    }
    
    const functionAbi = JSON.parse(contractAbiInput.value)[selectedIndex];
    callContractFunction(functionAbi);
});

// Listen for account changes
if (window.ethereum) {
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    
    // Listen for chain changes
    window.ethereum.on('chainChanged', () => {
        window.location.reload();
    });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', init);