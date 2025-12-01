import { getConnection } from '../database/connections.js';
import sql from 'mssql';

/**
 * Obtiene el carrito del usuario autenticado
 */
export const getCarritoByUser = async (req, res) => {
  try {
    const userId = req.user.id; // obtenido del token JWT

    const pool = await getConnection();
    const result = await pool.request()
      .input('user_id', sql.Int, userId)
      .query(`
        SELECT c.producto_id, c.cantidad, p.nombre, p.precio_unidad
        FROM carritos c
        INNER JOIN producto p ON c.producto_id = p.id
        WHERE c.user_id = @user_id
      `);

    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Agrega un producto al carrito del usuario autenticado
 */
export const addToCarrito = async (req, res) => {
  try {
    const userId = req.user.id;
    const { producto_id, cantidad } = req.body;

    const pool = await getConnection();

    // Si el producto ya está en el carrito, actualiza la cantidad
    const existing = await pool.request()
      .input('user_id', sql.Int, userId)
      .input('producto_id', sql.Int, producto_id)
      .query('SELECT cantidad FROM carritos WHERE user_id = @user_id AND producto_id = @producto_id');

    if (existing.recordset.length > 0) {
      await pool.request()
        .input('user_id', sql.Int, userId)
        .input('producto_id', sql.Int, producto_id)
        .input('cantidad', sql.Int, cantidad)
        .query(`
          UPDATE carritos
          SET cantidad = cantidad + @cantidad
          WHERE user_id = @user_id AND producto_id = @producto_id
        `);
      return res.json({ message: 'Cantidad actualizada en el carrito' });
    }

    // Si no existe, inserta uno nuevo
    await pool.request()
      .input('user_id', sql.Int, userId)
      .input('producto_id', sql.Int, producto_id)
      .input('cantidad', sql.Int, cantidad)
      .query(`
        INSERT INTO carritos (user_id, producto_id, cantidad)
        VALUES (@user_id, @producto_id, @cantidad)
      `);

    res.status(201).json({ message: 'Producto agregado al carrito' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Elimina un producto del carrito del usuario autenticado
 */
export const deleteFromCarrito = async (req, res) => {
  try {
    const userId = req.user.id;
    const { producto_id } = req.params;

    const pool = await getConnection();
    await pool.request()
      .input('user_id', sql.Int, userId)
      .input('producto_id', sql.Int, producto_id)
      .query('DELETE FROM carritos WHERE user_id = @user_id AND producto_id = @producto_id');

    res.json({ message: 'Producto eliminado del carrito' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
