import { Request, Response } from "express";
import { pool } from "../db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ── POST /api/auth/registro ───────────────────────────────────────────────────
export const registro = async (req: Request, res: Response) => {
  try {
    const { nombre, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y password son requeridos" });
    }

    // Verificar si el email ya existe
    const existe = await pool.query(
      "SELECT id FROM usuarios WHERE email = $1", [email]
    );
    if (existe.rows.length > 0) {
      return res.status(400).json({ error: "El email ya está registrado" });
    }

    // Encriptar contraseña (salt=10 = nivel de seguridad)
    const hash = await bcrypt.hash(password, 10);

    const result = await pool.query(`
      INSERT INTO usuarios (nombre, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, nombre, email, rol
    `, [nombre, email, hash]);

    const usuario = result.rows[0];

    // Generar token JWT
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.status(201).json({ usuario, token });

  } catch (error) {
    console.error("Error registro:", error);
    res.status(500).json({ error: "Error al registrar usuario" });
  }
};

// ── POST /api/auth/login ──────────────────────────────────────────────────────
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y password son requeridos" });
    }

    // Buscar usuario
    const result = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1", [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const usuario = result.rows[0];

    // Comparar contraseña
    const passwordOk = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordOk) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    // Generar token
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.json({
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      token,
    });

  } catch (error) {
    console.error("Error login:", error);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
};

// ── GET /api/auth/perfil ──────────────────────────────────────────────────────
export const getPerfil = async (req: Request, res: Response) => {
  try {
    // req.usuario viene del middleware de autenticación
    const userId = (req as any).usuario.id;

    const result = await pool.query(
      "SELECT id, nombre, email, rol, created_at FROM usuarios WHERE id = $1",
      [userId]
    );

    res.json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ error: "Error al obtener perfil" });
  }
};