import { Router } from 'express';
import {
  createUsuario,
  getUsuarios,
  login,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
  solicitarRecuperacion,
  restablecerPassword
} from '../controllers/users.controllers.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Gestión completa de usuarios con cifrado AES-256
 */

/**
 * @swagger
 * /api/usuarios:
 *   post:
 *     summary: Crea un nuevo usuario (campos cifrados antes de guardarse)
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - usuario
 *               - password
 *               - correo
 *               - id_rol
 *             properties:
 *               usuario:
 *                 type: string
 *                 example: "Jesús Rojas"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               correo:
 *                 type: string
 *                 example: "jesusrojas@example.com"
 *               telefono:
 *                 type: string
 *                 example: "87123732"
 *               id_rol:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Usuario creado correctamente (datos cifrados)
 *       400:
 *         description: Datos inválidos
 *       500:
 *         description: Error en el servidor
 */
router.post('/usuarios', createUsuario);

/**
 * @swagger
 * /api/usuarios/get:
 *   post:
 *     summary: Obtiene todos los usuarios descifrados (requiere clave)
 *     description: Solo accesible para administradores con la clave correcta de desencriptación.
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - clave
 *             properties:
 *               clave:
 *                 type: string
 *                 example: "MiClaveSuperSecreta"
 *     responses:
 *       200:
 *         description: Lista de usuarios descifrados correctamente
 *       400:
 *         description: Clave no proporcionada o incorrecta
 *       500:
 *         description: Error al descifrar los datos
 */
router.post('/usuarios/get', getUsuarios);

/**
 * @swagger
 * /api/usuarios/login:
 *   post:
 *     summary: Inicia sesión de un usuario
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - correo
 *               - password
 *             properties:
 *               correo:
 *                 type: string
 *                 example: "usuario@example.com"
 *               password:
 *                 type: string
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Login exitoso
 *       401:
 *         description: Contraseña incorrecta
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error en el servidor
 */
router.post('/usuarios/login', login);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   get:
 *     summary: Obtiene un usuario por su ID (sin descifrar)
 *     tags: [Usuarios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Usuario encontrado (encriptado)
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/usuarios/:id', getUsuarioById);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   put:
 *     summary: Actualiza un usuario (vuelve a cifrar los campos sensibles)
 *     tags: [Usuarios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               usuario:
 *                 type: string
 *                 example: "Jesús Rojas Actualizado"
 *               password:
 *                 type: string
 *                 example: "nuevaPassword456"
 *               correo:
 *                 type: string
 *                 example: "jesus.actualizado@example.com"
 *               telefono:
 *                 type: string
 *                 example: "8719876543"
 *               id_rol:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Usuario actualizado correctamente
 *       404:
 *         description: Usuario no encontrado
 */
router.put('/usuarios/:id', updateUsuario);

/**
 * @swagger
 * /api/usuarios/{id}:
 *   delete:
 *     summary: Elimina un usuario por su ID
 *     tags: [Usuarios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usuario eliminado correctamente
 *       404:
 *         description: Usuario no encontrado
 */
router.delete('/usuarios/:id', deleteUsuario);

/**
 * @swagger
 * /api/usuarios/recuperar:
 *   post:
 *     summary: Solicita la recuperación de contraseña
 *     description: Envía un token de recuperación al correo del usuario.
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - correo
 *             properties:
 *               correo:
 *                 type: string
 *                 example: "usuario@example.com"
 *     responses:
 *       200:
 *         description: Token de recuperación enviado
 *       404:
 *         description: Correo no encontrado
 */
router.post('/usuarios/recuperar', solicitarRecuperacion);

/**
 * @swagger
 * /api/usuarios/restablecer:
 *   post:
 *     summary: Restablece la contraseña del usuario con el token válido
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - correo
 *               - nuevaPassword
 *             properties:
 *               correo:
 *                 type: string
 *                 example: "usuario@example.com"
 *               passwordq67346:
 *                 type: string
 *                 example: "NuevaClaveSegura123"
 *     responses:
 *       200:
 *         description: Contraseña restablecida correctamente
 *       404:
 *         description: Usuario no encontrado
 */
router.post('/usuarios/restablecer', restablecerPassword);

export default router;
