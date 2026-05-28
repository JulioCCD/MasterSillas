import { Request, Response } from "express";
import { pool } from "../db";

// ── GET /api/categorias ───────────────────────────────────────────────────────
export const getCategorias = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT * FROM categorias ORDER BY nombre ASC"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener categorías" });
  }
};

// ── GET /api/categorias/:slug ─────────────────────────────────────────────────
export const getCategoriaPorSlug = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT * FROM categorias WHERE slug = $1",
      [req.params.slug]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener categoría" });
  }
};