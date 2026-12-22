import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bikeshop-secret-super-key-2026";
const ADMIN_PIN = process.env.ADMIN_PIN || "1234";

export const login = (req: Request, res: Response): void => {
  const { pin } = req.body;

  if (!pin) {
    res.status(400).json({ erro: "PIN de acesso é obrigatório." });
    return;
  }

  if (pin !== ADMIN_PIN) {
    res.status(401).json({ erro: "PIN incorreto. Acesso restrito à oficina." });
    return;
  }

  const token = jwt.sign(
    { role: "mecanico", loja: "Bike Shop Central" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    mensagem: "Autenticado com sucesso!",
    token,
    usuario: {
      nome: "Equipe Técnica",
      funcao: "Mecânico / Gestor",
    },
  });
};

export const autenticar = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ erro: "Token de autenticação não fornecido." });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ erro: "Token inválido ou expirado." });
  }
};
