# Kaspa Wallet Integration

> **Help bring Kaspa dApp support to major wallets**

This repository provides ready-to-use integration specs and reference implementations for wallet developers who want to add Kaspa dApp support to their browser extensions.

---

## 🎯 The Problem

Many popular wallets support Kaspa for **storage** (send/receive via their UI), but don't expose a **dApp API** for websites to request payments.

| Wallet | Stores Kaspa | dApp API |
|--------|--------------|----------|
| Kasware | ✅ | ✅ `window.kasware` |
| Kastle | ✅ | ✅ `window.kastle` |
| OKX | ✅ | ❌ Missing |
| SafePal | ✅ | ❌ Missing |
| MathWallet | ✅ | ❌ Missing |

**Result:** Users can hold Kaspa in these wallets but can't use it on websites, DEXs, or payment processors.

---

## 🚀 The Solution

Add a simple provider API following existing patterns:

```javascript
// What dApps need (4 methods cover 90% of use cases):

// 1. Connect
const { address } = await window.wallet.kaspa.connect();

// 2. Check connection  
const connected = window.wallet.kaspa.connected;

// 3. Send payment
const { txid } = await window.wallet.kaspa.sendKaspa({
  to: 'kaspa:qr...',
  amount: '10'
});

// 4. Sign message
const { signature } = await window.wallet.kaspa.signMessage('Verify ownership');
```

---

## 📁 Repository Contents

```
kaspa-wallet-integration/
├── README.md                     # This file
├── docs/
│   ├── WALLET_API_SPEC.md       # Full API specification
│   ├── SafePal_Integration.md   # SafePal-specific guide
│   └── OKX_Integration.md       # OKX-specific guide
├── src/
│   └── KaspaProvider.js         # Reference implementation
├── examples/
│   ├── connect-example.html     # Basic connection example
│   ├── payment-example.html     # Payment flow example
│   └── wallet-detector.html     # Test which wallets are detected
└── LICENSE
```

---

## 📖 For Wallet Developers

### Quick Start

1. **Read the spec:** [docs/WALLET_API_SPEC.md](docs/WALLET_API_SPEC.md)
2. **See reference implementation:** [src/KaspaProvider.js](src/KaspaProvider.js)
3. **Check wallet-specific guide:**
   - [SafePal Integration](docs/SafePal_Integration.md)
   - [OKX Integration](docs/OKX_Integration.md)

### Key Points

- **You already support Kaspa storage** - this just exposes it to websites
- **Follow your existing patterns** - if you have `window.wallet.bitcoin`, add `window.wallet.kaspa`
- **OKX already has the SDK** - `@okxweb3/coin-kaspa` just needs browser wrapper
- **Minimal effort, big impact** - 4 methods enable most use cases

---

## 🧪 For dApp Developers

### Detecting Wallets

```javascript
// Check for any Kaspa-enabled wallet
const hasKasware = typeof window.kasware !== 'undefined';
const hasKastle = typeof window.kastle !== 'undefined';
const hasOKXKaspa = typeof window.okxwallet?.kaspa !== 'undefined';
const hasSafePalKaspa = typeof window.safepal?.kaspa !== 'undefined';

if (hasKasware || hasKastle || hasOKXKaspa || hasSafePalKaspa) {
  console.log('Kaspa wallet available!');
}
```

### Universal Connect (with fallback)

```javascript
async function connectKaspaWallet() {
  // Try wallets in order of preference
  if (window.kasware) {
    return await window.kasware.requestAccounts();
  }
  if (window.kastle) {
    return await window.kastle.connect();
  }
  if (window.okxwallet?.kaspa) {
    return await window.okxwallet.kaspa.connect();
  }
  if (window.safepal?.kaspa) {
    return await window.safepal.kaspa.connect();
  }
  
  throw new Error('No Kaspa wallet found');
}
```

---

## 🔗 Resources

### Kaspa Technical
- [Kaspa WASM](https://github.com/aspect/kaspa-wasm) - Transaction construction
- [Kaspa API](https://api.kaspa.org) - Blockchain data
- [Kaspa Explorer](https://explorer.kaspa.org) - Transaction explorer

### Reference Wallets (Open Source)
- [Kasware](https://github.com/kasware-wallet/extension) - Browser extension
- [Kastle](https://github.com/forbole/kastle) - Browser extension

### Existing SDKs
- [@okxweb3/coin-kaspa](https://www.npmjs.com/package/@okxweb3/coin-kaspa) - OKX's Kaspa SDK

---

## 🤝 Who Needs This?

| Project | Need |
|---------|------|
| **KasperoPay** | Payment processor - merchants accepting KAS at checkout |
| **Kaspa DEXs** | Trading interfaces need wallet connect |
| **KRC-20 Projects** | Token operations require signing |
| **NFT Marketplaces** | Buy/sell flows need payment API |

---

## 📊 Kaspa Stats

- **Top 30** cryptocurrency by market cap
- **1 second** block times (fastest PoW)
- **Instant** confirmations
- **100k+ TPS** theoretical capacity
- **Active** development community

---

## 🙋 Contributing

We welcome contributions! 

- **Wallet developers:** PRs to add your integration guide
- **dApp developers:** Issues for API feedback
- **Community:** Help test wallet implementations

---

## 📬 Contact

This repository is maintained by the Kaspa community.

- **Twitter:** [@KasperoLabs(https://twitter.com/KasperoLabs)

---

## 📄 License

MIT License - Use freely, attribution appreciated.
