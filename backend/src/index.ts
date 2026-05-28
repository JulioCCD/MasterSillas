import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import productosRoutes  from "./routes/productos";
import categoriasRoutes from "./routes/categorias";
import authRoutes       from "./routes/auth";
import pedidosRoutes from "./routes/pedidos"; 
import pagosRoutes from "./routes/pagos";

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middlewares globales ──────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json()); // permite leer JSON en req.body

// ── Rutas ─────────────────────────────────────────────────────────────────────
app.use("/api/productos",  productosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/auth",       authRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/pagos", pagosRoutes);
// ── Ruta de prueba ────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    status: "OK",
    mensaje: "Master Sillas API funcionando 🪑",
    fecha: new Date().toISOString(),
  });
});

// ── Iniciar servidor ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});