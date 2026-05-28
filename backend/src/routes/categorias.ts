import { Router } from "express";
import { getCategorias, getCategoriaPorSlug } from "../controllers/categoriasController";

const router = Router();

router.get("/",      getCategorias);
router.get("/:slug", getCategoriaPorSlug);

export default router;