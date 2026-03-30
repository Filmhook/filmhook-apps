import 'react-native-get-random-values'; // ← MUST be first
import nacl from 'tweetnacl';
import util from 'tweetnacl-util';

// ── PRNG patch ────────────────────────────────────────────────────────────────
// Must run immediately after import, before any nacl usage
if (global.crypto?.getRandomValues) {
  nacl.setPRNG((x, n) => {
    const randomBytes = new Uint8Array(n);
    global.crypto.getRandomValues(randomBytes);
    for (let i = 0; i < n; i++) x[i] = randomBytes[i];
  });
} else {
  console.warn('⚠️ global.crypto.getRandomValues unavailable — PRNG not patched');
}

// ── Secret key ────────────────────────────────────────────────────────────────
// ⚠️ TODO: Replace with a securely stored key (e.g. from react-native-keychain)
const SECRET_KEY = util.decodeBase64(
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='
); // 32 bytes

// ── Encrypt ───────────────────────────────────────────────────────────────────
export const encryptMessage = (text) => {
  try {
    // ── Guard ──────────────────────────────────────────────────────────────
    if (text === null || text === undefined) {
      console.warn('encryptMessage: received null/undefined, using empty string');
      text = '';
    }

    // Force to string — handles numbers, booleans, etc.
    const safeText = String(text);

    const nonce = nacl.randomBytes(24);
    const messageUint8 = util.decodeUTF8(safeText);
    const encrypted = nacl.secretbox(messageUint8, nonce, SECRET_KEY);

    return {
      encrypted: util.encodeBase64(encrypted),
      nonce: util.encodeBase64(nonce),
    };
  } catch (e) {
    console.error('encryptMessage error:', e.message, '| input was:', text);
    return null; // ← caller must handle null
  }
};

// ── Decrypt ───────────────────────────────────────────────────────────────────
export const decryptMessage = (encrypted, nonce) => {
  try {
    // ── Guards ─────────────────────────────────────────────────────────────
    if (!encrypted || typeof encrypted !== 'string') {
      console.warn('decryptMessage: invalid encrypted value:', encrypted);
      return '';
    }
    if (!nonce || typeof nonce !== 'string') {
      console.warn('decryptMessage: invalid nonce value:', nonce);
      return '';
    }

    const decrypted = nacl.secretbox.open(
      util.decodeBase64(encrypted),
      util.decodeBase64(nonce),
      SECRET_KEY
    );

    if (!decrypted) {
      console.warn('decryptMessage: secretbox.open returned null');
      return '❌ Decryption failed';
    }

    return util.encodeUTF8(decrypted);
  } catch (e) {
    console.error('decryptMessage error:', e.message);
    return '❌ Error decrypting';
  }
};