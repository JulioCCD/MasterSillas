import { Router } from "express";
import {
  getProductos,
  getProductoPorSlug,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "../controllers/productosController";
import { verificarToken, soloAdmin } from "../middlewares/authMiddleware";

const router = Router();

// Rutas públicas (cualquiera puede verlas)
router.get("/",      getProductos);
router.get("/:slug", getProductoPorSlug);

// Rutas privadas (solo admin)
router.post("/",      verificarToken, soloAdmin, crearProducto);
router.put("/:id",    verificarToken, soloAdmin, actualizarProducto);
router.delete("/:id", verificarToken, soloAdmin, eliminarProducto);

export default router;