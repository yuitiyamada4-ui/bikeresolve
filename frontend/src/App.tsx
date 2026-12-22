import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar.js";
import { CheckinCliente } from "./pages/CheckinCliente.js";
import { StatusCliente } from "./pages/StatusCliente.js";
import { PainelOficina } from "./pages/PainelOficina.js";
import { HistoricoBicicleta } from "./pages/HistoricoBicicleta.js";
import { QrCodeBalcao } from "./pages/QrCodeBalcao.js";
import { LoginModal } from "./components/LoginModal.js";
import { api } from "./services/api.js";
import { Lock } from "lucide-react";

export function App() {
  const [modo, setModo] = useState<"cliente" | "oficina">("cliente");
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [abaOficina, setAbaOficina] = useState<"oficina" | "historico" | "qrcode">("oficina");
  const [statusOrdemId, setStatusOrdemId] = useState<string | null>(null);
  const [historicoSerial, setHistoricoSerial] = useState<string>("");
  const [filaCount, setFilaCount] = useState<number>(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statusId = params.get("statusId");
    const serial = params.get("serial");
    const view = params.get("view");

    // Verifica se já estava autenticado como oficina
    const autenticado = localStorage.getItem("bikeshop_autenticado") === "true";

    if (statusId) {
      setStatusOrdemId(statusId);
      setModo("cliente");
    } else if (view === "oficina") {
      if (autenticado) {
        setModo("oficina");
      } else {
        setModalLoginAberto(true);
      }
    } else if (serial && autenticado) {
      setHistoricoSerial(serial);
      setAbaOficina("historico");
      setModo("oficina");
    }

    carregarFilaCount();
  }, []);

  const carregarFilaCount = async () => {
    try {
      const stats = await api.obterEstatisticas();
      setFilaCount(stats.totalFila);
    } catch {
      // API pode estar iniciando
    }
  };

  const handleVerStatus = (ordemId: string) => {
    setStatusOrdemId(ordemId);
    window.history.pushState({}, "", `?statusId=${ordemId}`);
  };

  const handleVoltarStatus = () => {
    setStatusOrdemId(null);
    window.history.pushState({}, "", window.location.pathname);
    carregarFilaCount();
  };

  const handleLoginSucesso = () => {
    setModalLoginAberto(false);
    setModo("oficina");
    setStatusOrdemId(null);
    window.history.pushState({}, "", "?view=oficina");
    carregarFilaCount();
  };

  const handleSairOficina = () => {
    localStorage.removeItem("bikeshop_autenticado");
    localStorage.removeItem("bikeshop_token");
    setModo("cliente");
    setStatusOrdemId(null);
    window.history.pushState({}, "", window.location.pathname);
  };

  const handleVerHistoricoPorSerial = (numeroSerie: string) => {
    setHistoricoSerial(numeroSerie);
    setAbaOficina("historico");
    setStatusOrdemId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Topo Dinâmico (Cliente ou Oficina) */}
      <Navbar
        modo={modo}
        abaOficina={abaOficina}
        setAbaOficina={setAbaOficina}
        filaCount={filaCount}
        onAbrirLoginOficina={() => setModalLoginAberto(true)}
        onSairOficina={handleSairOficina}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 pb-16 md:pb-8">
        {statusOrdemId ? (
          <StatusCliente
            ordemId={statusOrdemId}
            onVoltar={handleVoltarStatus}
          />
        ) : modo === "cliente" ? (
          /* Módulo 100% Exclusivo do Cliente */
          <CheckinCliente
            onVerStatus={handleVerStatus}
            onOrdemCriada={carregarFilaCount}
          />
        ) : (
          /* Módulo 100% Exclusivo da Oficina / Mecânico */
          <>
            {abaOficina === "oficina" && (
              <PainelOficina
                onVerHistorico={handleVerHistoricoPorSerial}
                onVerStatusPublico={handleVerStatus}
              />
            )}
            {abaOficina === "historico" && (
              <HistoricoBicicleta
                numeroSerieInicial={historicoSerial}
                onVerStatusPublico={handleVerStatus}
              />
            )}
            {abaOficina === "qrcode" && <QrCodeBalcao />}
          </>
        )}
      </main>

      {/* Modal de Login por PIN para o Mecânico */}
      {modalLoginAberto && (
        <LoginModal
          onSucesso={handleLoginSucesso}
          onFechar={() => setModalLoginAberto(false)}
        />
      )}

      {/* Rodapé Seguro */}
      <footer className="no-print bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>BikeResolve System • Gestão de Oficina & Autoatendimento QR Code</p>
          {modo === "cliente" && (
            <button
              onClick={() => setModalLoginAberto(true)}
              className="text-slate-400 hover:text-emerald-700 flex items-center gap-1 transition-all cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Painel do Mecânico</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
