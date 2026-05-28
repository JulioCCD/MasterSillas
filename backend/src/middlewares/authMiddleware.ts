import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Este middleware protege rutas que requieren login
export const verificarToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // El token viene en el header: Authorization: Bearer <token>
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token requerido" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    (req as any).usuario = decoded;
    next(); // continúa a la ruta
  } catch {
    return res.status(403).json({ error: "Token inválido o expirado" });
  }
};

// Middleware para verificar que el usuario es admin
export const soloAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const usuario = (req as any).usuario;
  if (usuario?.rol !== "admin") {
    return res.status(403).json({ error: "Acceso solo para administradores" });
  }
  next();
};