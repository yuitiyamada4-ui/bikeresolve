import { Router } from "express";
import { obterHistoricoBicicleta } from "../controllers/ordemController.js";

const router = Router();

// Histórico de manutenções por número de série
router.get("/historico/:numeroSerie", obterHistoricoBicicleta);

export default router;
