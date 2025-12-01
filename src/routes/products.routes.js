import { Router } from 'express';
import {
  getProductos,
  getProducto,
  createProducto,
  updateProducto,
  deleteProducto,
} from '../controllers/products.controllers.js';

const router = Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtiene todos los productos
 *     responses:
 *       200:
 *         description: Lista de productos
 */
router.get('/products', getProductos);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtiene un producto por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto encontrado
 */
router.get('/products/:id', getProducto);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crea un nuevo producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "llavero grabado"
 *               descripcion:
 *                 type: string
 *                 example: "llavero con el nombre grabado"
 *               id_categoria:
 *                 type: integer
 *                 example: 2
 *               precio_mayoreo:
 *                 type: integer
 *                 example: 300
 *               precio_unidad:
 *                 type: integer
 *                 example: 450
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
 */
router.post('/products', createProducto);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Actualiza un producto existente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Camisa reciclada"
 *               descripcion:
 *                 type: string
 *                 example: "Hecha con materiales reciclados"
 *               id_categoria:
 *                 type: integer
 *                 example: 2
 *               precio_mayoreo:
 *                 type: integer
 *                 example: 320
 *               precio_unidad:
 *                 type: integer
 *                 example: 480
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 */
router.put('/products/:id', updateProducto);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Elimina un producto por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto eliminado correctamente
 */
router.delete('/products/:id', deleteProducto);

export default router;
