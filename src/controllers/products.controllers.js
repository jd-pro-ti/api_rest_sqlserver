import { getConnection } from "../database/connections.js";
import sql from "mssql";

/**
 * Obtener todos los productos con su categoría
 */
export const getProductos = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().query(`
      SELECT p.id, p.nombre, p.descripcion, p.id_categoria, c.nombre AS categoria,
             p.precio_mayoreo, p.precio_unidad
      FROM products p
      INNER JOIN categoria c ON p.id_categoria = c.id
    `);
    res.json(result.recordset);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Obtener un producto por ID
 */
export const getProducto = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT p.id, p.nombre, p.descripcion, p.id_categoria, c.nombre AS categoria,
               p.precio_mayoreo, p.precio_unidad
        FROM products p
        INNER JOIN categoria c ON p.id_categoria = c.id
        WHERE p.id = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Crear un nuevo producto
 */
export const createProducto = async (req, res) => {
  try {
    const { nombre, descripcion, id_categoria, precio_mayoreo, precio_unidad } = req.body;

    if (!nombre || !id_categoria || !precio_mayoreo || !precio_unidad) {
      return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    const pool = await getConnection();
    const result = await pool
      .request()
      .input("nombre", sql.VarChar, nombre)
      .input("descripcion", sql.Text, descripcion)
      .input("id_categoria", sql.Int, id_categoria)
      .input("precio_mayoreo", sql.Int, precio_mayoreo)
      .input("precio_unidad", sql.Int, precio_unidad)
      .query(`
        INSERT INTO products (nombre, descripcion, id_categoria, precio_mayoreo, precio_unidad)
        VALUES (@nombre, @descripcion, @id_categoria, @precio_mayoreo, @precio_unidad);
        SELECT SCOPE_IDENTITY() AS id;
      `);

    res.status(201).json({
      message: "Producto creado correctamente",
      producto: {
        id: result.recordset[0].id,
        nombre,
        descripcion,
        id_categoria,
        precio_mayoreo,
        precio_unidad,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Actualizar un producto
 */
export const updateProducto = async (req, res) => {
  try {
    const { nombre, descripcion, id_categoria, precio_mayoreo, precio_unidad } = req.body;

    const pool = await getConnection();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .input("nombre", sql.VarChar, nombre)
      .input("descripcion", sql.Text, descripcion)
      .input("id_categoria", sql.Int, id_categoria)
      .input("precio_mayoreo", sql.Int, precio_mayoreo)
      .input("precio_unidad", sql.Int, precio_unidad)
      .query(`
        UPDATE products
        SET nombre = @nombre,
            descripcion = @descripcion,
            id_categoria = @id_categoria,
            precio_mayoreo = @precio_mayoreo,
            precio_unidad = @precio_unidad
        WHERE id = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json({
      message: "Producto actualizado correctamente",
      producto: {
        id: req.params.id,
        nombre,
        descripcion,
        id_categoria,
        precio_mayoreo,
        precio_unidad,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Eliminar un producto
 */
export const deleteProducto = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM products WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json({ message: "Producto eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
