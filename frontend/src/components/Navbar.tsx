import React from "react";
import { Bike, Wrench, Search, QrCode, LogOut, Lock } from "lucide-react";

interface NavbarProps {
  modo: "cliente" | "oficina";
  abaOficina: "oficina" | "historico" | "qrcode";
  setAbaOficina: (aba: "oficina" | "historico" | "qrcode") => void;
  filaCount?: number;
  onAbrirLoginOficina: () => void;
  onSairOficina: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  modo,
  abaOficina,
  setAbaOficina,
  filaCount = 0,
  onAbrirLoginOficina,
  onSairOficina,
}) => {
  // 1. Navbar Exclusiva do Cliente (Mobile & Desktop limpa, sem acesso a dados de outros)
  if (modo === "cliente") {
    return (
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs no-print">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Bike<span className="text-emerald-600">Resolve</span>
              </span>
              <p className="text-[11px] text-slate-500 font-medium">
                Autoatendimento ao Cliente
              </p>
            </div>
          </div>

          {/* Botão sutil para a oficina no PC da loja */}
          <button
            onClick={onAbrirLoginOficina}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-emerald-200 transition-all cursor-pointer"
            title="Acesso restrito para funcionários da oficina"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Acesso da</span> Oficina
          </button>
        </div>
      </header>
    );
  }

  // 2. Navbar Exclusiva do Mecânico / Oficina (Painel Completo)
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Marca da Oficina */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                Bike<span className="text-emerald-400">Resolve</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                  OFICINA
                </span>
              </span>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Painel Operacional do Mecânico
              </p>
            </div>
          </div>

          {/* Navegação Desktop da Oficina */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setAbaOficina("oficina")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                abaOficina === "oficina"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Fila de Manutenção</span>
              {filaCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold bg-amber-500 text-white rounded-full">
                  {filaCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setAbaOficina("historico")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                abaOficina === "historico"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Histórico por Chassi</span>
            </button>

            <button
              onClick={() => setAbaOficina("qrcode")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                abaOficina === "qrcode"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>QR Code Balcão</span>
            </button>
          </nav>

          {/* Botão de Bloquear / Voltar para visão do cliente */}
          <div className="flex items-center gap-2">
            <button
              onClick={onSairOficina}
              className="flex items-center gap-1.5 text-xs text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Bloquear Painel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navegação Mobile da Oficina */}
      <div className="md:hidden border-t border-slate-800 bg-slate-950 grid grid-cols-3 px-2 py-1.5 text-center">
        <button
          onClick={() => setAbaOficina("oficina")}
          className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all flex flex-col items-center cursor-pointer ${
            abaOficina === "oficina" ? "text-emerald-400 bg-slate-900" : "text-slate-400"
          }`}
        >
          <div className="relative">
            <Wrench className="w-4 h-4 mb-0.5" />
            {filaCount > 0 && (
              <span className="absolute -top-1 -right-2 w-3.5 h-3.5 flex items-center justify-center text-[9px] font-bold bg-amber-500 text-white rounded-full">
                {filaCount}
              </span>
            )}
          </div>
          Fila
        </button>

        <button
          onClick={() => setAbaOficina("historico")}
          className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all flex flex-col items-center cursor-pointer ${
            abaOficina === "historico" ? "text-emerald-400 bg-slate-900" : "text-slate-400"
          }`}
        >
          <Search className="w-4 h-4 mb-0.5" />
          Histórico
        </button>

        <button
          onClick={() => setAbaOficina("qrcode")}
          className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all flex flex-col items-center cursor-pointer ${
            abaOficina === "qrcode" ? "text-emerald-400 bg-slate-900" : "text-slate-400"
          }`}
        >
          <QrCode className="w-4 h-4 mb-0.5" />
          QR Balcão
        </button>
      </div>
    </header>
  );
};
