import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import os from "os";
import ordensRouter from "./routes/ordens.js";
import bicicletasRouter from "./routes/bicicletas.js";
import authRouter from "./routes/auth.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Middlewares
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());

// Função para obter o IP da máquina na rede local
function obterIpRedeLocal(): string {
  const interfaces = os.networkInterfaces();
  for (const nomeInterface in interfaces) {
    const enderecos = interfaces[nomeInterface];
    if (enderecos) {
      for (const endereco of enderecos) {
        // Ignora loopback (127.0.0.1) e IPv6
        if (endereco.family === "IPv4" && !endereco.internal && !endereco.address.startsWith("169.254")) {
          // Prioriza Wi-Fi ou Ethernet
          if (!nomeInterface.toLowerCase().includes("tailscale") && !nomeInterface.toLowerCase().includes("virtual")) {
            return endereco.address;
          }
        }
      }
    }
  }
  // Se não encontrou prioritário, busca qualquer IPv4 não interno
  for (const nomeInterface in interfaces) {
    const enderecos = interfaces[nomeInterface];
    if (enderecos) {
      for (const endereco of enderecos) {
        if (endereco.family === "IPv4" && !endereco.internal) {
          return endereco.address;
        }
      }
    }
  }
  return "localhost";
}

// Healthcheck & informações de rede
app.get("/api/health", (_req, res) => {
  res.json({
    status: "online",
    sistema: "Bike Shop API",
    ipRede: obterIpRedeLocal(),
    porta: PORT,
    horario: new Date().toISOString(),
  });
});

app.get("/api/network-info", (_req, res) => {
  res.json({
    ipRede: obterIpRedeLocal(),
    portaFrontend: 5173,
    portaBackend: PORT,
  });
});

// Rotas da API
app.use("/api/ordens", ordensRouter);
app.use("/api/bicicletas", bicicletasRouter);
app.use("/api/auth", authRouter);

// Ouve em 0.0.0.0 para aceitar conexões da rede Wi-Fi local
app.listen(PORT, "0.0.0.0", () => {
  const ip = obterIpRedeLocal();
  console.log(`🚴 Bike Shop API rodando na rede local!`);
  console.log(`🔗 Local: http://localhost:${PORT}`);
  console.log(`📡 Rede Wi-Fi: http://${ip}:${PORT}`);
});
