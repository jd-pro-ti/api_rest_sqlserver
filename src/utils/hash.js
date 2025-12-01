import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

// Hash para buscar correo sin desencriptarlo
export function hashCorreo(correo) {
  return crypto.createHash('sha256').update(correo).digest('hex');
}
