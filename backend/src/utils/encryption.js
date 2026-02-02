const CryptoJS = require('crypto-js');

const AES_SECRET = process.env.LICENSE_AES_SECRET || 'change-this-secret-in-env';

/**
 * Encrypt license payload (JSON) into a compact license key string.
 */
function encryptLicensePayload(payload) {
  const json = JSON.stringify(payload);
  const ciphertext = CryptoJS.AES.encrypt(json, AES_SECRET).toString();
  return ciphertext;
}

/**
 * Decrypt license key back to JSON payload.
 */
function decryptLicenseKey(key) {
  try {
    const bytes = CryptoJS.AES.decrypt(key, AES_SECRET);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decrypted);
  } catch (e) {
    return null;
  }
}

module.exports = { encryptLicensePayload, decryptLicenseKey };

