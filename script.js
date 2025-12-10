// Currency converter with fallback rates
const API_KEY = 'YOUR_API_KEY'; // Optional: Get free API key from exchangerate-api.com 
const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;

// Fallback exchange rates (base: USD)
const fallbackRates = {
    USD: 1.0,
    EUR: 0.85,
    GBP: 0.73,
    JPY: 110.0,
    AUD: 1.35,
    CAD: 1.25,
    CHF: 0.92,
    CNY: 6.45,
    INR: 74.0,
    BRL: 5.20,
    MXN: 20.0,
    KRW: 1200.0,
    // Monnaies Africaines
    XOF: 550.0,  // Franc CFA Ouest
    XAF: 550.0,  // Franc CFA Centre
    ZAR: 15.0,   // Rand Sud-Africain
    EGP: 30.0,   // Livre Égyptienne
    NGN: 410.0,  // Naira Nigérian
    MAD: 9.5,    // Dirham Marocain
    TND: 3.0,    // Dinar Tunisien
    DZD: 135.0,  // Dinar Algérien
    KES: 110.0,  // Shilling Kenyan
    UGX: 3700.0, // Shilling Ougandais
    GHS: 6.0,    // Cedi Ghanéen
    ETB: 55.0,   // Birr Éthiopien
    TZS: 2300.0, // Shilling Tanzanien
    RWF: 1050.0  // Franc Rwandais
};

let exchangeRates = { ...fallbackRates };
let lastUpdate = null;

// DOM elements
const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const resultDisplay = document.getElementById('result');
const resultValue = resultDisplay.querySelector('.result-value');
const resultCurrency = document.getElementById('resultCurrency');
const rateInfo = document.getElementById('rateInfo');
const convertBtn = document.getElementById('convertBtn');
const swapBtn = document.getElementById('swapBtn');
const errorMessage = document.getElementById('errorMessage');
const scaleContainer = document.getElementById('scaleContainer');
const scaleMarks = document.getElementById('scaleMarks');
const scaleIndicator = document.getElementById('scaleIndicator');
const scaleValues = document.getElementById('scaleValues');
const scaleFromLabel = document.getElementById('scaleFromLabel');
const scaleToLabel = document.getElementById('scaleToLabel');

// Fetch exchange rates from API (with fallback)
async function fetchExchangeRates() {
    if (API_KEY === 'YOUR_API_KEY') {
        // Use fallback rates if no API key
        console.log('Using fallback exchange rates');
        return;
    }
    
    try {
        const response = await fetch(API_URL);
        if (response.ok) {
            const data = await response.json();
            if (data.result === 'success') {
                exchangeRates = data.conversion_rates;
                lastUpdate = new Date();
                console.log('Exchange rates updated from API');
            }
        }
    } catch (error) {
        console.log('API error, using fallback rates:', error);
    }
}

// Format currency based on currency code
function formatCurrency(amount, currencyCode) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Convert currency
function convertCurrency() {
    const amount = parseFloat(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;
    
    // Clear previous errors
    errorMessage.textContent = '';
    errorMessage.style.display = 'none';
    
    // Validate input
    if (isNaN(amount) || amount < 0) {
        showError('Please enter a valid amount');
        return;
    }
    
    if (from === to) {
        resultValue.textContent = amount.toFixed(2);
        resultCurrency.textContent = to;
        rateInfo.textContent = `1 ${from} = 1 ${to}`;
        return;
    }
    
    // Convert: First to USD (base), then to target currency
    const amountInUSD = amount / exchangeRates[from];
    const convertedAmount = amountInUSD * exchangeRates[to];
    
    // Display result
    resultValue.textContent = convertedAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    resultCurrency.textContent = to;
    
    // Update rate info
    const rate = exchangeRates[to] / exchangeRates[from];
    rateInfo.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
    
    // Update scale
    updateScale(from, to, rate);
}

// Swap currencies
function swapCurrencies() {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    convertCurrency();
}

// Update scale visualization
function updateScale(from, to, rate) {
    if (from === to) {
        scaleContainer.style.display = 'none';
        return;
    }
    
    scaleContainer.style.display = 'block';
    
    // Generate scale values (1, 5, 10, 25, 50, 100, 250, 500, 1000)
    const scaleAmounts = [1, 5, 10, 25, 50, 100, 250, 500, 1000];
    
    // Clear previous marks and values
    scaleMarks.innerHTML = '';
    scaleValues.innerHTML = '';
    
    // Find the appropriate range based on the rate
    let maxFrom = 100;
    if (rate < 0.1) {
        maxFrom = 1000;
    } else if (rate < 1) {
        maxFrom = 500;
    } else if (rate > 10) {
        maxFrom = 50;
    } else if (rate > 100) {
        maxFrom = 10;
    }
    
    // Filter amounts that make sense for display
    const displayAmounts = scaleAmounts.filter(amt => amt <= maxFrom);
    
    // Create marks and values
    displayAmounts.forEach((amount, index) => {
        const convertedAmount = amount * rate;
        const position = (index / (displayAmounts.length - 1)) * 100;
        
        // Create mark
        const mark = document.createElement('div');
        mark.className = 'scale-mark';
        mark.style.left = `${position}%`;
        scaleMarks.appendChild(mark);
        
        // Create value label
        const valueDiv = document.createElement('div');
        valueDiv.className = 'scale-value-item';
        valueDiv.style.left = `${position}%`;
        
        const fromValue = document.createElement('div');
        fromValue.className = 'scale-value-from';
        fromValue.textContent = amount.toLocaleString();
        
        const toValue = document.createElement('div');
        toValue.className = 'scale-value-to';
        toValue.textContent = convertedAmount.toLocaleString('en-US', {
            minimumFractionDigits: convertedAmount < 1 ? 2 : 0,
            maximumFractionDigits: convertedAmount < 1 ? 2 : 0
        });
        
        valueDiv.appendChild(fromValue);
        valueDiv.appendChild(toValue);
        scaleValues.appendChild(valueDiv);
    });
    
    // Update labels
    scaleFromLabel.textContent = `1 ${from}`;
    scaleToLabel.textContent = `${rate.toLocaleString('en-US', {
        minimumFractionDigits: rate < 1 ? 4 : 2,
        maximumFractionDigits: rate < 1 ? 4 : 2
    })} ${to}`;
    
    // Update indicator position (showing current conversion)
    const currentAmount = parseFloat(amountInput.value) || 1;
    const maxAmount = displayAmounts[displayAmounts.length - 1];
    let indicatorPosition = 0;
    
    if (currentAmount <= maxAmount) {
        indicatorPosition = (currentAmount / maxAmount) * 100;
    } else {
        indicatorPosition = 100;
    }
    
    scaleIndicator.style.left = `${Math.min(100, Math.max(0, indicatorPosition))}%`;
}

// Event listeners
convertBtn.addEventListener('click', convertCurrency);
swapBtn.addEventListener('click', swapCurrencies);

amountInput.addEventListener('input', convertCurrency);
fromCurrency.addEventListener('change', convertCurrency);
toCurrency.addEventListener('change', convertCurrency);

// Initialize
fetchExchangeRates();
convertCurrency();

// Auto-update rates every hour (if using API)
if (API_KEY !== 'YOUR_API_KEY') {
    setInterval(fetchExchangeRates, 3600000); // 1 hour
}

