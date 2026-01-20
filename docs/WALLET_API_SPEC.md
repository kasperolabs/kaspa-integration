# Kaspa Wallet Provider API Specification

> Version 1.0.0

This document defines the standard API for Kaspa wallet browser extensions to expose dApp connectivity.

---

## Overview

The Kaspa Provider API allows websites to:
- Request connection to user's wallet
- Get user's Kaspa address(es)
- Request payment transactions
- Request message signatures
- Listen for account/network changes

---

## Provider Injection

Wallets should inject their provider at a predictable location:

| Wallet | Injection Point |
|--------|-----------------|
| Standalone | `window.kaspa` |
| SafePal | `window.safepal.kaspa` |
| OKX | `window.okxwallet.kaspa` |
| MathWallet | `window.mathwallet.kaspa` |

---

## API Methods

### `connect()`

Request connection to the wallet. Shows a popup asking user to approve.

```typescript
connect(): Promise<ConnectResult>

interface ConnectResult {
  address: string;      // Kaspa address (kaspa:qr...)
  publicKey?: string;   // Public key hex (optional)
}
```

**Example:**
```javascript
try {
  const { address, publicKey } = await window.kaspa.connect();
  console.log('Connected:', address);
} catch (error) {
  if (error.code === 4001) {
    console.log('User rejected connection');
  }
}
```

---

### `disconnect()`

Disconnect from dApp.

```typescript
disconnect(): Promise<void>
```

**Example:**
```javascript
await window.kaspa.disconnect();
```

---

### `getAccount()` / `getAccounts()`

Get connected account address(es).

```typescript
getAccount(): Promise<string>
getAccounts(): Promise<string[]>
```

**Example:**
```javascript
const address = await window.kaspa.getAccount();
// "kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

const accounts = await window.kaspa.getAccounts();
// ["kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"]
```

---

### `getPublicKey()`

Get public key of connected account.

```typescript
getPublicKey(): Promise<string>
```

**Example:**
```javascript
const pubkey = await window.kaspa.getPublicKey();
// "04a627f388196639041ce226c0229560127ef9a5a39d4885123cd82dc82d8b497"
```

---

### `getNetwork()`

Get current network.

```typescript
getNetwork(): Promise<NetworkType>

type NetworkType = 'mainnet' | 'testnet-10' | 'testnet-11' | 'simnet';
```

**Example:**
```javascript
const network = await window.kaspa.getNetwork();
// "mainnet"
```

---

### `switchNetwork(network)`

Switch to a different network.

```typescript
switchNetwork(network: NetworkType): Promise<void>
```

**Example:**
```javascript
await window.kaspa.switchNetwork('testnet-10');
```

---

### `sendKaspa(params)` ⭐

**Primary payment method.** Send KAS to an address.

```typescript
sendKaspa(params: SendParams): Promise<SendResult>

interface SendParams {
  to: string;           // Recipient address (required)
  amount?: string;      // Amount in KAS (e.g., "10.5")
  amountSompi?: string; // Amount in sompi (1 KAS = 100,000,000 sompi)
  priorityFee?: string; // Optional priority fee in sompi
}

interface SendResult {
  txid: string;         // Transaction ID
}
```

**Example:**
```javascript
// Send 10 KAS
const { txid } = await window.kaspa.sendKaspa({
  to: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  amount: '10'
});

// Send with sompi precision
const { txid } = await window.kaspa.sendKaspa({
  to: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  amountSompi: '1050000000'  // 10.5 KAS
});
```

**Notes:**
- Either `amount` OR `amountSompi` should be provided, not both
- Wallet should show confirmation popup with transaction details
- Wallet handles UTXO selection and change addresses internally

---

### `signMessage(message)`

Sign an arbitrary message (for authentication/verification).

```typescript
signMessage(message: string): Promise<SignMessageResult>

interface SignMessageResult {
  signature: string;    // Signature hex
  publicKey: string;    // Public key that signed
  message?: string;     // Original message (optional echo)
}
```

**Example:**
```javascript
const result = await window.kaspa.signMessage('Login to MyDApp at 2024-01-15T10:30:00Z');
// {
//   signature: "abc123...",
//   publicKey: "04a627f388..."
// }
```

---

### `signTransaction(txHex)` (Advanced)

Sign a pre-constructed transaction without broadcasting.

```typescript
signTransaction(txHex: string): Promise<string>
```

**Example:**
```javascript
const signedTx = await window.kaspa.signTransaction(unsignedTxHex);
```

---

### `signAndBroadcastTransaction(txHex)` (Advanced)

Sign and broadcast a pre-constructed transaction.

```typescript
signAndBroadcastTransaction(txHex: string): Promise<{ txid: string }>
```

---

## Properties

### `connected`

Boolean indicating connection status.

```typescript
connected: boolean
```

**Example:**
```javascript
if (window.kaspa.connected) {
  console.log('Wallet is connected');
}
```

---

## Events

Wallets should emit events for state changes.

### `connect`

Emitted when connection is established.

```javascript
window.kaspa.on('connect', (address) => {
  console.log('Connected to:', address);
});
```

### `disconnect`

Emitted when wallet disconnects.

```javascript
window.kaspa.on('disconnect', () => {
  console.log('Wallet disconnected');
});
```

### `accountChanged`

Emitted when user switches account.

```javascript
window.kaspa.on('accountChanged', ({ address, publicKey }) => {
  console.log('Account changed to:', address);
});
```

### `accountsChanged`

Alternative format (array), for compatibility with other wallets.

```javascript
window.kaspa.on('accountsChanged', (accounts) => {
  console.log('Accounts:', accounts);
});
```

### `networkChanged`

Emitted when network changes.

```javascript
window.kaspa.on('networkChanged', (network) => {
  console.log('Network changed to:', network);
});
```

---

## Error Codes

Standard error codes (following EIP-1193 pattern):

| Code | Description |
|------|-------------|
| 4001 | User rejected the request |
| 4100 | Unauthorized (not connected) |
| 4200 | Unsupported method |
| 4900 | Disconnected |
| 4901 | Chain disconnected |
| -32700 | Parse error |
| -32600 | Invalid request |
| -32601 | Method not found |
| -32602 | Invalid params |
| -32603 | Internal error |

**Example:**
```javascript
try {
  await window.kaspa.sendKaspa({ to: '...', amount: '10' });
} catch (error) {
  switch (error.code) {
    case 4001:
      console.log('User rejected transaction');
      break;
    case 4100:
      console.log('Please connect wallet first');
      break;
    default:
      console.error('Error:', error.message);
  }
}
```

---

## Kaspa-Specific Constants

```javascript
const KASPA = {
  // Units
  SOMPI_PER_KAS: 100_000_000,
  
  // Address prefixes
  MAINNET_PREFIX: 'kaspa',
  TESTNET_PREFIX: 'kaspatest',
  
  // Networks
  NETWORKS: ['mainnet', 'testnet-10', 'testnet-11', 'simnet'],
  
  // Derivation path (BIP44)
  DERIVATION_PATH: "m/44'/111111'/0'/0/0",
  
  // Signature scheme
  SIGNATURE_SCHEME: 'schnorr'
};
```

---

## Address Validation

Kaspa addresses use bech32 encoding:

```javascript
function isValidKaspaAddress(address) {
  // Basic validation
  if (!address || typeof address !== 'string') return false;
  
  // Check prefix
  const validPrefixes = ['kaspa:', 'kaspatest:'];
  const hasValidPrefix = validPrefixes.some(p => address.startsWith(p));
  if (!hasValidPrefix) return false;
  
  // Check length (61-63 characters typical)
  if (address.length < 60 || address.length > 70) return false;
  
  // Check characters (bech32)
  const payload = address.split(':')[1];
  const bech32Chars = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  return [...payload].every(c => bech32Chars.includes(c));
}
```

---

## Minimal Implementation Checklist

For MVP wallet support, implement at minimum:

- [ ] `connect()` - Get user approval and return address
- [ ] `disconnect()` - Clear connection
- [ ] `connected` property - Check connection status
- [ ] `getAccount()` - Return connected address
- [ ] `sendKaspa()` - Send payment (the key method!)
- [ ] `accountChanged` event - Notify on account switch

With these 6 items, wallets can support 90% of dApp use cases.

---

## Testing

To test your implementation:

1. Load the wallet detector: [examples/wallet-detector.html](../examples/wallet-detector.html)
2. Check that your provider is detected
3. Test connect flow
4. Test a small payment on testnet
5. Verify events fire correctly

---

## Questions?

Open an issue in this repository or reach out on Kaspa Discord.
