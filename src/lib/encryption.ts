// Encryption utilities for secure localStorage usage
// Uses Web Crypto API for AES-GCM encryption

const ENCRYPTION_KEY_STORAGE = "encryption_key";

// Generate a new encryption key
export async function generateEncryptionKey(): Promise<CryptoKey> {
  return await crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true, // extractable
    ["encrypt", "decrypt"]
  );
}

// Store encryption key securely (this is still localStorage but encrypted differently)
export async function storeEncryptionKey(key: CryptoKey): Promise<void> {
  const exportedKey = await crypto.subtle.exportKey("raw", key);
  const keyArray = new Uint8Array(exportedKey);
  const keyString = Array.from(keyArray, byte => byte.toString(16).padStart(2, '0')).join('');

  // Use a more secure approach - store in sessionStorage for temporary use
  // In production, consider using IndexedDB or other secure storage
  sessionStorage.setItem(ENCRYPTION_KEY_STORAGE, keyString);
}

// Retrieve encryption key
export async function getEncryptionKey(): Promise<CryptoKey | null> {
  const keyString = sessionStorage.getItem(ENCRYPTION_KEY_STORAGE);
  if (!keyString) return null;

  const keyArray = new Uint8Array(keyString.match(/.{2}/g)?.map(byte => parseInt(byte, 16)) || []);
  return await crypto.subtle.importKey(
    "raw",
    keyArray,
    {
      name: "AES-GCM",
      length: 256,
    },
    false, // extractable
    ["encrypt", "decrypt"]
  );
}

// Encrypt data
export async function encryptData(data: string, key: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for GCM

  const encrypted = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    dataBuffer
  );

  // Combine IV and encrypted data
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  // Convert to base64 for storage
  return btoa(String.fromCharCode(...combined));
}

// Decrypt data
export async function decryptData(encryptedData: string, key: CryptoKey): Promise<string> {
  try {
    const combined = new Uint8Array(atob(encryptedData).split('').map(c => c.charCodeAt(0)));
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      key,
      encrypted
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    console.error("Decryption failed:", error);
    throw new Error("Failed to decrypt data");
  }
}

// Secure storage wrapper
export class SecureStorage {
  private static instance: SecureStorage;
  private key: CryptoKey | null = null;

  private constructor() {}

  static async getInstance(): Promise<SecureStorage> {
    if (!SecureStorage.instance) {
      SecureStorage.instance = new SecureStorage();
      await SecureStorage.instance.initialize();
    }
    return SecureStorage.instance;
  }

  private async initialize(): Promise<void> {
    this.key = await getEncryptionKey();
    if (!this.key) {
      this.key = await generateEncryptionKey();
      await storeEncryptionKey(this.key);
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    if (!this.key) await this.initialize();
    if (!this.key) throw new Error("Encryption key not available");

    const encrypted = await encryptData(value, this.key);
    localStorage.setItem(key, encrypted);
  }

  async getItem(key: string): Promise<string | null> {
    if (!this.key) await this.initialize();
    if (!this.key) return null;

    const encrypted = localStorage.getItem(key);
    if (!encrypted) return null;

    try {
      return await decryptData(encrypted, this.key);
    } catch (error) {
      console.error("Failed to decrypt item:", key, error);
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    localStorage.removeItem(key);
  }
}