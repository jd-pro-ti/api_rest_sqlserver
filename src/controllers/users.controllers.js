import { getConnection } from '../database/connections.js';
import { cifrar, descifrar } from '../utils/crypto.js';
import { hashCorreo } from '../utils/hash.js';
import { hashPassword } from '../utils/bcrypt.js';
import { comparePassword } from '../utils/bcrypt.js';
import sql from 'mssql';
import crypto from 'crypto';

/**
 * Crear usuario
 */
export const createUsuario = async (req, res) => {
  try {
    const pool = await getConnection();
    const { usuario, password, correo, telefono = '', id_rol } = req.body;

    const correoCifrado = cifrar(correo);
    const correoHash = hashCorreo(correo);
    const passwordHash = await hashPassword(password); // ✅ Aquí hash

    await pool.request()
      .input('usuario', sql.VarChar, cifrar(usuario))
      .input('password', sql.VarChar, passwordHash) // guarda hash
      .input('correo', sql.VarChar, correoCifrado)
      .input('correo_hash', sql.Char(64), correoHash)
      .input('telefono', sql.VarChar, cifrar(telefono))
      .input('id_rol', sql.Int, id_rol)
      .query(`
        INSERT INTO t_usuarios (usuario, password, correo, correo_hash, telefono, id_rol)
        VALUES (@usuario, @password, @correo, @correo_hash, @telefono, @id_rol)
      `);

    res.status(201).json({ message: 'Usuario creado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { correo, password } = req.body;
    const pool = await getConnection();
    const correoHash = hashCorreo(correo);

    const result = await pool.request()
      .input('correo_hash', sql.Char(64), correoHash)
      .query('SELECT * FROM t_usuarios WHERE correo_hash = @correo_hash');

    if (result.recordset.length === 0) 
      return res.status(404).json({ message: 'Usuario no encontrado' });

    const user = result.recordset[0];
    const valid = await comparePassword(password, user.password);

    if (!valid) 
      return res.status(401).json({ message: 'Contraseña incorrecta' });

    res.json({ message: 'Login exitoso', user: { id: user.id, usuario: user.usuario } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener usuarios (solo admin puede descifrar)
export const getUsuarios = async (req, res) => {
  const { clave } = req.body;
  if (!clave) return res.status(400).json({ message: 'Debes enviar la clave para descifrar' });

  try {
    const pool = await getConnection();
    const result = await pool.request()
      .query('SELECT id, usuario, password, correo, telefono, id_rol FROM t_usuarios');

    const usuarios = result.recordset.map(u => ({
      id: u.id,
      usuario: descifrar(u.usuario, clave),
      password: u.password, // bcrypt, no se descifra
      correo: descifrar(u.correo, clave),
      telefono: descifrar(u.telefono, clave),
      id_rol: u.id_rol
    }));

    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Obtener usuario por ID (sin descifrar)
 */
export const getUsuarioById = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT u.id, u.usuario, u.correo, u.telefono, r.nombre_rol
        FROM t_usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        WHERE u.id = @id
      `);

    if (result.recordset.length === 0)
      return res.status(404).json({ message: 'Usuario no encontrado' });

    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Actualizar usuario
 */
export const updateUsuario = async (req, res) => {
  try {
    const { usuario, password, correo, telefono = '', id_rol } = req.body;
    const pool = await getConnection();

    const correoHash = correo ? hashCorreo(correo) : null;

    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('usuario', sql.VarChar, usuario ? cifrar(usuario) : '')
      .input('password', sql.VarChar, password ? cifrar(password) : null)
      .input('correo', sql.VarChar, correo ? cifrar(correo) : '')
      .input('correo_hash', sql.Char(64), correoHash)
      .input('telefono', sql.VarChar, telefono ? cifrar(telefono) : '')
      .input('id_rol', sql.Int, id_rol)
      .query(`
        UPDATE t_usuarios
        SET usuario = @usuario,
            correo = @correo,
            correo_hash = COALESCE(@correo_hash, correo_hash),
            telefono = @telefono,
            password = COALESCE(@password, password),
            id_rol = @id_rol
        WHERE id = @id
      `);

    if (result.rowsAffected[0] === 0)
      return res.status(404).json({ message: 'Usuario no encontrado' });

    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Eliminar usuario
 */
export const deleteUsuario = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('DELETE FROM t_usuarios WHERE id = @id');

    if (result.rowsAffected[0] === 0)
      return res.status(404).json({ message: 'Usuario no encontrado' });

    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Solicitar recuperación de contraseña (busca por hash)
 */
export const solicitarRecuperacion = async (req, res) => {
  try {
    const { correo } = req.body;
    const pool = await getConnection();

    const correoHash = hashCorreo(correo);

    const user = await pool.request()
      .input('correo_hash', sql.Char(64), correoHash)
      .query('SELECT * FROM t_usuarios WHERE correo_hash = @correo_hash');

    if (user.recordset.length === 0)
      return res.status(404).json({ message: 'Correo no encontrado' });

    const token = crypto.randomBytes(20).toString('hex');
    res.status(200).json({ message: 'Solicitud de recuperación recibida', token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Restablecer contraseña
 */
export const restablecerPassword = async (req, res) => {
  try {
    const { correo, nuevaPassword } = req.body;
    const pool = await getConnection();

    const passwordCifrada = nuevaPassword ? cifrar(nuevaPassword) : '';

    const correoHash = hashCorreo(correo);

    const result = await pool.request()
      .input('correo_hash', sql.Char(64), correoHash)
      .input('password', sql.VarChar, passwordCifrada)
      .query('UPDATE t_usuarios SET password = @password WHERE correo_hash = @correo_hash');

    if (result.rowsAffected[0] === 0)
      return res.status(404).json({ message: 'Correo no encontrado' });

    res.json({ message: 'Contraseña restablecida correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
