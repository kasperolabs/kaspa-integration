# SafePal Kaspa Provider API - Proposed Implementation

> **For SafePal Developer Team**
> 
> This document proposes a Kaspa dApp integration for SafePal Extension Wallet, following your existing provider patterns (Solana, Bitcoin, Aptos, etc.). 
>
> SafePal already supports Kaspa for storage - this adds the dApp interaction layer that merchants and dApps need.

---

## Why Add Kaspa dApp Support?

1. **SafePal already supports Kaspa** for send/receive - this just exposes it to websites
2. **Kaspa is the fastest PoW blockchain** (1 second blocks, instant confirmations)
3. **Growing dApp ecosystem** - payment processors, DEXs, NFT marketplaces need wallet connect
4. **User demand** - SafePal users want to use Kaspa on web dApps without switching wallets

---

## Proposed API (Following SafePal Patterns)

Based on your existing Solana and Bitcoin implementations, here's the Kaspa equivalent:

### Detection

```javascript
// Check if SafePal Kaspa is available
const isSafePalKaspaInstalled = window.safepal?.kaspa;
```

### Provider

```javascript
function getKaspaProvider() {
  const provider = window.safepal?.kaspa;
  if (!provider) {
    window.open('https://www.safepal.com/download?product=2');
    throw 'Please install SafePal Wallet with Kaspa support';
  }
  return provider;
}
```

### Connect (Request Authorization)

```javascript
// Connect to wallet and get user's Kaspa address
try {
  await window.safepal.kaspa.connect();
  const address = await window.safepal.kaspa.getAccount();
  console.log('Connected:', address);
  // Returns: "kaspa:qr..." (bech32 address)
} catch (error) {
  console.error('Connection rejected:', error);
}
```

### Check Connection Status

```javascript
// Check if connected
const isConnected = window.safepal.kaspa.connected;
const address = await window.safepal.kaspa.getAccount();
// Returns: "kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

### Get Network

```javascript
// Get current network (mainnet/testnet)
const network = await window.safepal.kaspa.getNetwork();
// Returns: "mainnet" | "testnet-10" | "testnet-11"
```

### Send KAS (Simple Transfer)

```javascript
// Send Kaspa - this is the key method for payments
const txResult = await window.safepal.kaspa.send({
  to: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  amount: '1.5'  // Amount in KAS (string to avoid floating point issues)
});
// Returns: { txid: 'abc123...' }

// Or with sompi (smallest unit, 1 KAS = 100,000,000 sompi)
const txResult = await window.safepal.kaspa.send({
  to: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  amountSompi: '150000000'  // 1.5 KAS in sompi
});
```

### Sign Message

```javascript
// Sign arbitrary message (for authentication/verification)
const message = 'Sign this to prove wallet ownership';
const signature = await window.safepal.kaspa.signMessage(message);
// Returns: { signature: 'hex...', publicKey: 'hex...' }
```

### Event Listeners

```javascript
// Listen for account changes
window.safepal.kaspa.on('accountChanged', (address) => {
  console.log('Account changed to:', address);
});

// Listen for network changes
window.safepal.kaspa.on('networkChanged', (network) => {
  console.log('Network changed to:', network);
});

// Listen for disconnect
window.safepal.kaspa.on('disconnect', () => {
  console.log('Wallet disconnected');
});
```

---

## Complete Example: Payment Integration

```html
<!DOCTYPE html>
<html>
<head>
  <title>Kaspa Payment with SafePal</title>
</head>
<body>
  <button id="connectBtn">Connect SafePal</button>
  <button id="payBtn" disabled>Pay 10 KAS</button>
  <div id="status"></div>

  <script>
    let connectedAddress = null;
    
    // Check if SafePal Kaspa is available
    function checkProvider() {
      if (window.safepal?.kaspa) {
        document.getElementById('status').textContent = 'SafePal detected!';
        return true;
      } else {
        document.getElementById('status').textContent = 'Please install SafePal Wallet';
        return false;
      }
    }

    // Connect wallet
    document.getElementById('connectBtn').addEventListener('click', async () => {
      if (!checkProvider()) return;
      
      try {
        await window.safepal.kaspa.connect();
        connectedAddress = await window.safepal.kaspa.getAccount();
        document.getElementById('status').textContent = `Connected: ${connectedAddress}`;
        document.getElementById('payBtn').disabled = false;
      } catch (error) {
        document.getElementById('status').textContent = `Error: ${error.message}`;
      }
    });

    // Send payment
    document.getElementById('payBtn').addEventListener('click', async () => {
      try {
        const result = await window.safepal.kaspa.send({
          to: 'kaspa:qrmerchantaddresshere',
          amount: '10'
        });
        document.getElementById('status').textContent = `Payment sent! TX: ${result.txid}`;
      } catch (error) {
        document.getElementById('status').textContent = `Payment failed: ${error.message}`;
      }
    });

    // Listen for account changes
    if (window.safepal?.kaspa) {
      window.safepal.kaspa.on('accountChanged', (newAddress) => {
        connectedAddress = newAddress;
        document.getElementById('status').textContent = `Account changed: ${newAddress}`;
      });
    }

    // Initial check
    checkProvider();
  </script>
</body>
</html>
```

---

## Technical Notes for Implementation

### Kaspa Address Format
- Mainnet: `kaspa:qr...` (bech32 with "kaspa" prefix)
- Testnet: `kaspatest:qr...`
- Addresses are 61-63 characters total

### Transaction Structure
Kaspa uses UTXO model similar to Bitcoin. Your existing Bitcoin provider code can be adapted:
- Use `kaspa-wasm` or `@aspect/kaspa-wasm` for transaction construction
- Kaspa has native WASM support for browser environments

### Existing Resources
- Kaspa WASM: https://github.com/aspect/kaspa-wasm
- Kasware (reference implementation): https://github.com/kasware-wallet/extension
- Kastle (reference implementation): https://github.com/forbole/kastle

### API Endpoints (for balance/broadcast)
- Mainnet: `https://api.kaspa.org`
- Explorer: `https://explorer.kaspa.org`

---

## Who Needs This?

1. **KasperoPay** - Payment processor with 500+ merchant signups waiting
2. **Kaspa DEXs** - Decentralized exchanges building on Kaspa
3. **KRC-20 token** - Projects need wallet connect for token operations
4. **NFT Marketplaces** - IGV, KSPR Bot, others building on Kaspa

---

## Contact

This proposal was prepared by the KasperoPay team.

- **Project**: KasperoPay (Kaspa payment processor)
- **Website**: https://kaspa-store.com/merchant
- **Contact**: [kasperolabs@gmail.com]

We're happy to assist with testing or provide additional technical details.
