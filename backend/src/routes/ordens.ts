import { Router } from "express";
import {
  criarOrdem,
  listarOrdens,
  obterOrdemPorId,
  atualizarStatus,
  atualizarCategoria,
  atualizarRegistroTecnico,
  obterEstatisticas,
} from "../controllers/ordemController.js";

const router = Router();

// Rota de estatísticas (deve vir antes de /:id)
router.get("/estatisticas", obterEstatisticas);

// Rotas principais de ordens
router.post("/", criarOrdem);
router.get("/", listarOrdens);
router.get("/:id", obterOrdemPorId);
router.patch("/:id/status", atualizarStatus);
router.patch("/:id/categoria", atualizarCategoria);
router.patch("/:id/tecnico", atualizarRegistroTecnico);

export default router;
