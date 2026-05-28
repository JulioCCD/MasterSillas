import { Request, Response } from "express";
import { pool } from "../db";

// ── GET /api/productos ────────────────────────────────────────────────────────
export const getProductos = async (req: Request, res: Response) => {
  try {
    const { categoria, destacado, buscar } = req.query;

    let query = `
      SELECT 
        p.id, p.nombre, p.slug, p.descripcion,
        p.precio, p.precio_oferta, p.imagen_url,
        p.colores, p.stock, p.destacado,
        c.nombre AS categoria_nombre, c.slug AS categoria_slug
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = true
    `;
    const params: any[] = [];

    // Filtro por categoría
    if (categoria) {
      params.push(categoria);
      query += ` AND c.slug = $${params.length}`;
    }

    // Filtro por destacados
    if (destacado === "true") {
      query += ` AND p.destacado = true`;
    }

    // Búsqueda por nombre
    if (buscar) {
      params.push(`%${buscar}%`);
      query += ` AND p.nombre ILIKE $${params.length}`;
    }

    query += ` ORDER BY p.created_at DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);

  } catch (error) {
    console.error("Error getProductos:", error);
    res.status(500).json({ error: "Error al obtener productos" });
  }
};

// ── GET /api/productos/:slug ──────────────────────────────────────────────────
export const getProductoPorSlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const result = await pool.query(`
      SELECT 
        p.id, p.nombre, p.slug, p.descripcion,
        p.precio, p.precio_oferta, p.imagen_url,
        p.imagenes, p.colores, p.stock, p.destacado,
        p.modelo_3d, 
        c.nombre AS categoria_nombre, c.slug AS categoria_slug
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.slug = $1 AND p.activo = true
    `, [slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("Error getProductoPorSlug:", error);
    res.status(500).json({ error: "Error al obtener producto" });
  }
};

// ── POST /api/productos (solo admin) ─────────────────────────────────────────
export const crearProducto = async (req: Request, res: Response) => {
  try {
    const {
      nombre, slug, descripcion, precio,
      precio_oferta, imagen_url, categoria_id,
      colores, stock, destacado,
    } = req.body;

    // Validación básica
    if (!nombre || !precio || !categoria_id) {
      return res.status(400).json({ error: "nombre, precio y categoria_id son requeridos" });
    }

    const result = await pool.query(`
      INSERT INTO productos 
        (nombre, slug, descripcion, precio, precio_oferta, imagen_url, categoria_id, colores, stock, destacado)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *
    `, [nombre, slug, descripcion, precio, precio_oferta, imagen_url, categoria_id,
        JSON.stringify(colores || []), stock || 0, destacado || false]);

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error("Error crearProducto:", error);
    res.status(500).json({ error: "Error al crear producto" });
  }
};

// ── PUT /api/productos/:id (solo admin) ───────────────────────────────────────
export const actualizarProducto = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      nombre, descripcion, precio,
      precio_oferta, imagen_url, stock, destacado,
    } = req.body;

    const result = await pool.query(`
      UPDATE productos SET
        nombre       = COALESCE($1, nombre),
        descripcion  = COALESCE($2, descripcion),
        precio       = COALESCE($3, precio),
        precio_oferta= COALESCE($4, precio_oferta),
        imagen_url   = COALESCE($5, imagen_url),
        stock        = COALESCE($6, stock),
        destacado    = COALESCE($7, destacado)
      WHERE id = $8
      RETURNING *
    `, [nombre, descripcion, precio, precio_oferta, imagen_url, stock, destacado, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("Error actualizarProducto:", error);
    res.status(500).json({ error: "Error al actualizar producto" });
  }
};

// ── DELETE /api/productos/:id (solo admin) ────────────────────────────────────
export const eliminarProducto = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Soft delete: solo marca como inactivo, no borra de la BD
    await pool.query(
      "UPDATE productos SET activo = false WHERE id = $1",
      [id]
    );

    res.json({ mensaje: "Producto eliminado correctamente" });

  } catch (error) {
    console.error("Error eliminarProducto:", error);
    res.status(500).json({ error: "Error al eliminar producto" });
  }
};