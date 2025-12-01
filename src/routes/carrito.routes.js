import { Router } from 'express';
import {
  getCarritoByUser,
  addToCarrito,
  deleteFromCarrito
} from '../controllers/carrito.controllers.js';
import { verifyToken } from '../utils/verifyToken.js';

const router = Router();

/**
 * @swagger
 * /api/carrito:
 *   get:
 *     summary: Obtiene el carrito del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Carrito
 *     responses:
 *       200:
 *         description: Lista de productos en el carrito
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   producto_id:
 *                     type: integer
 *                   nombre:
 *                     type: string
 *                   precio_unidad:
 *                     type: number
 *                   cantidad:
 *                     type: integer
 *       401:
 *         description: Token no proporcionado o inválido
 */
router.get('/carrito', verifyToken, getCarritoByUser);

/**
 * @swagger
 * /api/carrito:
 *   post:
 *     summary: Agrega un producto al carrito del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Carrito
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               producto_id:
 *                 type: integer
 *                 example: 3
 *               cantidad:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Producto agregado al carrito
 *       400:
 *         description: Datos incompletos o inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 */
router.post('/', verifyToken, addToCarrito);

/**
 * @swagger
 * /api/carrito:
 *   put:
 *     summary: Actualiza la cantidad de un producto en el carrito
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Carrito
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               producto_id:
 *                 type: integer
 *                 example: 3
 *               cantidad:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       200:
 *         description: Cantidad actualizada correctamente
 *       400:
 *         description: Datos incompletos o inválidos
 *       401:
 *         description: Token no proporcionado o inválido
 */


/**
 * @swagger
 * /api/carrito/{producto_id}:
 *   delete:
 *     summary: Elimina un producto del carrito del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Carrito
 *     parameters:
 *       - in: path
 *         name: producto_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto a eliminar del carrito
 *     responses:
 *       200:
 *         description: Producto eliminado correctamente
 *       401:
 *         description: Token no proporcionado o inválido
 *       404:
 *         description: Producto no encontrado en el carrito
 */
router.delete('/:producto_id', verifyToken, deleteFromCarrito);

export default router;
