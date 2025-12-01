import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

// Validar que existan las variables de entorno necesarias
const { ENCRYPTION_KEY, IV, ADMIN_KEY } = process.env;

if (!ENCRYPTION_KEY || !IV || !ADMIN_KEY) {
  throw new Error('Faltan variables de entorno: ENCRYPTION_KEY, IV o ADMIN_KEY');
}

// Verificar longitudes correctas para AES-256-CBC
if (ENCRYPTION_KEY.length !== 32) {
  throw new Error('ENCRYPTION_KEY debe tener exactamente 32 caracteres');
}
if (IV.length !== 16) {
  throw new Error('IV debe tener exactamente 16 caracteres');
}

const ALGORITMO = 'aes-256-cbc';
const KEY_BUFFER = Buffer.from(ENCRYPTION_KEY);
const IV_BUFFER = Buffer.from(IV);

/**
 * Cifra un texto usando AES-256-CBC
 * @param {string} texto
 * @returns {string} texto cifrado en hexadecimal
 */
export function cifrar(texto) {
  if (!texto) return '';
  const cipher = crypto.createCipheriv(ALGORITMO, KEY_BUFFER, IV_BUFFER);
  let cifrado = cipher.update(texto, 'utf8', 'hex');
  cifrado += cipher.final('hex');
  return cifrado;
}

/**
 * Descifra un texto cifrado (solo si se envía la clave correcta)
 * @param {string} textoCifrado
 * @param {string} claveAdmin
 * @returns {string} texto descifrado
 */
export function descifrar(textoCifrado, claveAdmin) {
  if (!textoCifrado) return '';
  if (claveAdmin !== ADMIN_KEY) {
    throw new Error('Clave de desencriptación incorrecta');
  }
  const decipher = crypto.createDecipheriv(ALGORITMO, KEY_BUFFER, IV_BUFFER);
  let texto = decipher.update(textoCifrado, 'hex', 'utf8');
  texto += decipher.final('utf8');
  return texto;
}

export { ADMIN_KEY };
