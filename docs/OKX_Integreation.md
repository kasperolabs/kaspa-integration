# OKX Wallet Kaspa Provider API - Proposed Implementation

> **For OKX Web3 Developer Team**
> 
> This document proposes a Kaspa dApp integration for OKX Wallet Extension, following your existing provider patterns (Bitcoin, Solana, NEAR, etc.).
>
> OKX already supports Kaspa for storage - this adds the `window.okxwallet.kaspa` provider that dApps need.

---

## Why Add Kaspa dApp Support?

1. **OKX already supports Kaspa** storage since November 2023
2. **You have `@okxweb3/coin-kaspa`** npm package - the SDK already exists!
3. **Kaspa is top 30 by market cap** with active development
4. **Growing dApp ecosystem** needs `window.okxwallet.kaspa` provider

---

## Current State

```javascript
// What exists today:
window.okxwallet              // ✅ Exists
window.okxwallet.bitcoin      // ✅ Has full dApp API
window.okxwallet.solana       // ✅ Has full dApp API
window.okxwallet.near         // ✅ Has full dApp API
window.okxwallet.kaspa        // ❌ Missing - this is what we need!
```

---

## Proposed API (Following OKX Patterns)

Based on your existing Bitcoin provider, here's the Kaspa equivalent:

### Connect Wallet

```javascript
/**
 * window.okxwallet.kaspa.connect()
 * 
 * Connect to wallet and get user's Kaspa address
 * 
 * @returns {Promise<{address: string, publicKey: string}>}
 */
const result = await window.okxwallet.kaspa.connect();
// Returns:
// {
//   address: "kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
//   publicKey: "04a627f388196639041ce226c0229560127ef9a5a39d4885123cd82dc82d8b497"
// }
```

### Get Accounts

```javascript
/**
 * window.okxwallet.kaspa.getAccounts()
 * 
 * Get connected Kaspa addresses
 * 
 * @returns {Promise<string[]>}
 */
const accounts = await window.okxwallet.kaspa.getAccounts();
// Returns: ["kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"]
```

### Get Network

```javascript
/**
 * window.okxwallet.kaspa.getNetwork()
 * 
 * Get current network
 * 
 * @returns {Promise<string>}
 */
const network = await window.okxwallet.kaspa.getNetwork();
// Returns: "mainnet" | "testnet-10" | "testnet-11"
```

### Send KAS

```javascript
/**
 * window.okxwallet.kaspa.send({ from, to, value })
 * 
 * Send KAS to address (similar to Bitcoin provider)
 * 
 * @param {object} params
 * @param {string} params.from - Sender address (connected wallet)
 * @param {string} params.to - Recipient address
 * @param {string} params.value - Amount in KAS (e.g., "1.5")
 * @returns {Promise<{txid: string}>}
 */
const result = await window.okxwallet.kaspa.send({
  from: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  to: 'kaspa:qpyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy',
  value: '10.5'
});
// Returns: { txid: "abc123def456..." }
```

### Sign Message

```javascript
/**
 * window.okxwallet.kaspa.signMessage(message, type)
 * 
 * Sign arbitrary message
 * 
 * @param {string} message - Message to sign
 * @param {string} [type] - Signature type (optional)
 * @returns {Promise<string>} - Signature
 */
const signature = await window.okxwallet.kaspa.signMessage(
  'Sign this message to verify ownership',
  'schnorr'  // Kaspa uses Schnorr signatures
);
// Returns: "signature_hex_string"
```

### Event Listeners

```javascript
/**
 * Account changed event
 * Emitted when user switches accounts
 */
window.okxwallet.kaspa.on('accountChanged', (addressInfo) => {
  console.log(addressInfo);
  // {
  //   address: "kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  //   publicKey: "04a627f388..."
  // }
});

/**
 * Accounts changed event (array format, like other providers)
 */
window.okxwallet.kaspa.on('accountsChanged', (accounts) => {
  console.log(accounts);
  // ["kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"]
});
```

---

## Complete Integration Example

```html
<!DOCTYPE html>
<html>
<head>
  <title>Kaspa Payment - OKX Wallet</title>
</head>
<body>
  <button class="connectKaspaButton">Connect OKX Kaspa</button>
  <button class="sendKaspaButton" disabled>Send 1 KAS</button>
  <p id="walletStatus">Not connected</p>
  <p id="txResult"></p>

  <script>
    let kaspaAddress = null;

    // Check for OKX Kaspa provider
    function isOKXKaspaAvailable() {
      return typeof window.okxwallet?.kaspa !== 'undefined';
    }

    // Connect button
    document.querySelector('.connectKaspaButton').addEventListener('click', async () => {
      if (!isOKXKaspaAvailable()) {
        alert('Please install OKX Wallet with Kaspa support');
        window.open('https://www.okx.com/web3');
        return;
      }

      try {
        const result = await window.okxwallet.kaspa.connect();
        kaspaAddress = result.address;
        document.getElementById('walletStatus').textContent = `Connected: ${kaspaAddress}`;
        document.querySelector('.sendKaspaButton').disabled = false;
      } catch (error) {
        document.getElementById('walletStatus').textContent = `Error: ${error.message}`;
      }
    });

    // Send button
    document.querySelector('.sendKaspaButton').addEventListener('click', async () => {
      try {
        const result = await window.okxwallet.kaspa.send({
          from: kaspaAddress,
          to: 'kaspa:qrmerchantaddresshere',
          value: '1'
        });
        document.getElementById('txResult').textContent = `TX sent: ${result.txid}`;
      } catch (error) {
        document.getElementById('txResult').textContent = `Failed: ${error.message}`;
      }
    });

    // Listen for account changes
    if (isOKXKaspaAvailable()) {
      window.okxwallet.kaspa.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          kaspaAddress = accounts[0];
          document.getElementById('walletStatus').textContent = `Account: ${kaspaAddress}`;
        } else {
          kaspaAddress = null;
          document.getElementById('walletStatus').textContent = 'Disconnected';
          document.querySelector('.sendKaspaButton').disabled = true;
        }
      });
    }
  </script>
</body>
</html>
```

---

## You Already Have the SDK!

OKX has already built the Kaspa SDK - it just needs to be exposed to web pages:

```bash
npm install @okxweb3/coin-kaspa
```

```javascript
// From your existing @okxweb3/coin-kaspa package:
import { KaspaWallet } from "@okxweb3/coin-kaspa";

let wallet = new KaspaWallet();

// Address generation - already works!
let address = await wallet.getNewAddress({ privateKey: "..." });

// Transaction signing - already works!
let signedTx = await wallet.signTransaction({ privateKey: "...", data: txData });

// Message signing - already works!
let signature = await wallet.signMessage({ privateKey: "...", data: { message: "..." }});
```

The infrastructure exists - it just needs the browser provider wrapper to inject `window.okxwallet.kaspa`.

---

## Technical Notes

### Kaspa Specifics
- **Address format**: `kaspa:qr...` (bech32 with "kaspa" prefix)
- **Signature scheme**: Schnorr (same as Bitcoin Taproot)
- **Block time**: ~1 second
- **Transaction model**: UTXO (similar to Bitcoin)

### API Endpoints
- Mainnet API: `https://api.kaspa.org`
- Testnet API: `https://api-tn.kaspa.org`

### Reference Implementations
- **Kasware**: https://github.com/kasware-wallet/extension (most similar to OKX pattern)
- **Kastle**: https://github.com/forbole/kastle

---

## Who Needs This?

| Project | Use Case |
|---------|----------|
| **KasperoPay** | Payment processor - merchants accepting KAS |
| **KSPR Bot** | KRC-20 token operations |
| **Kaspa DEXs** | Trading interfaces |
| **NFT Marketplaces** | Buying/selling Kaspa NFTs |

OKX has **50M+ users** - exposing Kaspa dApp support would immediately make them all potential Kaspa dApp users.

---

## Summary

| What Exists | What's Needed |
|-------------|---------------|
| ✅ OKX supports Kaspa storage | Add `window.okxwallet.kaspa` provider |
| ✅ `@okxweb3/coin-kaspa` SDK | Expose via browser extension |
| ✅ Bitcoin/Solana provider patterns | Follow same pattern for Kaspa |

---

## Contact

This proposal was prepared by the KasperoPay team.

- **Project**: KasperoPay (Kaspa payment processor)
- **Use case**: Merchant checkout integration
- **Contact**: [kasperolabs@gmail.com]

Happy to provide testing support or additional technical details!
