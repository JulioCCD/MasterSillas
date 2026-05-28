import { Router } from "express";
import { registro, login, getPerfil } from "../controllers/authController";
import { verificarToken } from "../middlewares/authMiddleware";

const router = Router();

router.post("/registro", registro);
router.post("/login",    login);
router.get("/perfil",    verificarToken, getPerfil); // ruta protegida

export default router;