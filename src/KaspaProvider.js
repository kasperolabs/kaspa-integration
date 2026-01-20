/**
 * Kaspa Wallet Provider - Reference Implementation
 * 
 * This is a reference implementation showing the minimal interface needed
 * for a browser extension wallet to support Kaspa dApp interactions.
 * 
 * Wallet teams (SafePal, OKX, etc.) can use this as a starting point.
 * 
 * Based on patterns from:
 * - Kasware (window.kasware)
 * - Kastle (window.kastle)  
 * - OKX Bitcoin (window.okxwallet.bitcoin)
 * - SafePal Solana (window.safepal)
 */

class KaspaProvider {
  constructor() {
    this._events = {};
    this._connected = false;
    this._address = null;
    this._publicKey = null;
    this._network = 'mainnet';
  }

  // ============================================
  // CONNECTION METHODS
  // ============================================

  /**
   * Connect to wallet - prompts user to approve connection
   * @returns {Promise<{address: string, publicKey: string}>}
   */
  async connect() {
    // Implementation: Show popup asking user to approve connection
    // On approval, return the selected account
    
    // Example return:
    return {
      address: 'kaspa:qrxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      publicKey: '04a627f388196639041ce226c0229560127ef9a5a39d4885123cd82dc82d8b497'
    };
  }

  /**
   * Disconnect from dApp
   */
  async disconnect() {
    this._connected = false;
    this._address = null;
    this._emit('disconnect');
  }

  /**
   * Check if connected
   * @returns {boolean}
   */
  get connected() {
    return this._connected;
  }

  /**
   * Get connected account address
   * @returns {Promise<string>}
   */
  async getAccount() {
    if (!this._connected) {
      throw new Error('Not connected');
    }
    return this._address;
  }

  /**
   * Get all connected accounts (for multi-account support)
   * @returns {Promise<string[]>}
   */
  async getAccounts() {
    if (!this._connected) {
      return [];
    }
    return [this._address];
  }

  /**
   * Get public key of connected account
   * @returns {Promise<string>}
   */
  async getPublicKey() {
    if (!this._connected) {
      throw new Error('Not connected');
    }
    return this._publicKey;
  }

  // ============================================
  // NETWORK METHODS
  // ============================================

  /**
   * Get current network
   * @returns {Promise<string>} 'mainnet' | 'testnet-10' | 'testnet-11'
   */
  async getNetwork() {
    return this._network;
  }

  /**
   * Switch network
   * @param {string} network - 'mainnet' | 'testnet-10' | 'testnet-11'
   * @returns {Promise<void>}
   */
  async switchNetwork(network) {
    // Implementation: Switch the wallet's active network
    this._network = network;
    this._emit('networkChanged', network);
  }

  // ============================================
  // TRANSACTION METHODS
  // ============================================

  /**
   * Send KAS to address
   * This is the primary method for payments
   * 
   * @param {object} params
   * @param {string} params.to - Recipient Kaspa address
   * @param {string} params.amount - Amount in KAS (e.g., "1.5")
   * @param {string} [params.amountSompi] - Amount in sompi (smallest unit)
   * @returns {Promise<{txid: string}>}
   */
  async sendKaspa(params) {
    const { to, amount, amountSompi } = params;

    // Validate address
    if (!to || !to.startsWith('kaspa:')) {
      throw new Error('Invalid Kaspa address');
    }

    // Convert amount to sompi if needed (1 KAS = 100,000,000 sompi)
    let sompiAmount;
    if (amountSompi) {
      sompiAmount = BigInt(amountSompi);
    } else if (amount) {
      sompiAmount = BigInt(Math.floor(parseFloat(amount) * 100000000));
    } else {
      throw new Error('Amount required');
    }

    // Implementation:
    // 1. Show popup to user with transaction details
    // 2. On approval, construct transaction using kaspa-wasm
    // 3. Sign transaction with user's private key
    // 4. Broadcast to network
    // 5. Return txid

    // Example return:
    return {
      txid: 'abc123def456789...'
    };
  }

  /**
   * Alternative name for sendKaspa (for compatibility)
   */
  async send(params) {
    return this.sendKaspa(params);
  }

  /**
   * Sign a transaction without broadcasting
   * @param {string} txHex - Hex-encoded transaction
   * @returns {Promise<string>} - Signed transaction hex
   */
  async signTransaction(txHex) {
    // Implementation: Sign the transaction and return signed hex
    // Don't broadcast - let dApp handle that
    return 'signed_tx_hex...';
  }

  /**
   * Sign and broadcast transaction
   * @param {string} txHex - Hex-encoded transaction
   * @returns {Promise<{txid: string}>}
   */
  async signAndBroadcastTransaction(txHex) {
    const signedTx = await this.signTransaction(txHex);
    // Broadcast to network
    return { txid: 'txid...' };
  }

  // ============================================
  // MESSAGE SIGNING
  // ============================================

  /**
   * Sign arbitrary message (for authentication)
   * @param {string} message - Message to sign
   * @returns {Promise<{signature: string, publicKey: string}>}
   */
  async signMessage(message) {
    // Implementation:
    // 1. Show popup with message to user
    // 2. On approval, sign message with Schnorr signature
    // 3. Return signature and public key for verification

    return {
      signature: 'schnorr_signature_hex...',
      publicKey: this._publicKey
    };
  }

  // ============================================
  // EVENT HANDLING
  // ============================================

  /**
   * Subscribe to events
   * @param {string} event - Event name
   * @param {function} callback - Event handler
   */
  on(event, callback) {
    if (!this._events[event]) {
      this._events[event] = [];
    }
    this._events[event].push(callback);
  }

  /**
   * Unsubscribe from events
   * @param {string} event - Event name
   * @param {function} callback - Event handler to remove
   */
  off(event, callback) {
    if (!this._events[event]) return;
    this._events[event] = this._events[event].filter(cb => cb !== callback);
  }

  /**
   * Emit event to all listeners
   * @private
   */
  _emit(event, data) {
    if (!this._events[event]) return;
    this._events[event].forEach(callback => callback(data));
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Get UTXOs for connected address
   * Useful for advanced transaction construction
   * @returns {Promise<Array>}
   */
  async getUtxos() {
    // Implementation: Query UTXOs from Kaspa node
    return [];
  }

  /**
   * Get balance in sompi
   * @returns {Promise<string>}
   */
  async getBalance() {
    // Implementation: Sum UTXOs or query from API
    return '0';
  }
}

// ============================================
// INJECTION PATTERNS
// ============================================

/**
 * For SafePal - inject as window.safepal.kaspa
 */
function injectSafePalKaspa() {
  if (!window.safepal) {
    window.safepal = {};
  }
  window.safepal.kaspa = new KaspaProvider();
}

/**
 * For OKX - inject as window.okxwallet.kaspa
 */
function injectOKXKaspa() {
  if (!window.okxwallet) {
    window.okxwallet = {};
  }
  window.okxwallet.kaspa = new KaspaProvider();
}

/**
 * Generic injection as window.kaspa
 */
function injectGenericKaspa() {
  window.kaspa = new KaspaProvider();
}

// ============================================
// SUPPORTED EVENTS
// ============================================

/**
 * Events that should be emitted:
 * 
 * 'connect' - When user approves connection
 *   callback(address: string)
 * 
 * 'disconnect' - When user disconnects
 *   callback()
 * 
 * 'accountChanged' - When user switches account
 *   callback({address: string, publicKey: string})
 * 
 * 'accountsChanged' - Alternative format (array)
 *   callback(accounts: string[])
 * 
 * 'networkChanged' - When network changes
 *   callback(network: string)
 */

// ============================================
// KASPA-SPECIFIC CONSTANTS
// ============================================

const KASPA_CONSTANTS = {
  // Address prefixes
  MAINNET_PREFIX: 'kaspa',
  TESTNET_PREFIX: 'kaspatest',
  
  // Sompi conversion (1 KAS = 100,000,000 sompi)
  SOMPI_PER_KAS: 100000000n,
  
  // Networks
  NETWORKS: {
    MAINNET: 'mainnet',
    TESTNET_10: 'testnet-10',
    TESTNET_11: 'testnet-11',
    SIMNET: 'simnet'
  },
  
  // API endpoints
  MAINNET_API: 'https://api.kaspa.org',
  TESTNET_API: 'https://api-tn.kaspa.org',
  
  // Derivation path (BIP44)
  DERIVATION_PATH: "m/44'/111111'/0'/0/0"
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KaspaProvider, KASPA_CONSTANTS };
}
