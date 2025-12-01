import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

// Hashear contraseña
export async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Verificar contraseña
export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
