import React, { useState, useEffect } from "react";
import {
  Search,
  Bike,
  User,
  Phone,
  Calendar,
  Wrench,
  History,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { api } from "../services/api.js";
import { Bicicleta } from "../types/index.js";
import { StatusBadge } from "../components/StatusBadge.js";

interface HistoricoBicicletaProps {
  numeroSerieInicial?: string;
  onVerStatusPublico: (ordemId: string) => void;
}

export const HistoricoBicicleta: React.FC<HistoricoBicicletaProps> = ({
  numeroSerieInicial = "",
  onVerStatusPublico,
}) => {
  const [termo, setTermo] = useState(numeroSerieInicial);
  const [bicicleta, setBicicleta] = useState<Bicicleta | null>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const buscarHistorico = async (serial: string) => {
    if (!serial.trim()) return;
    setLoading(true);
    setErro(null);

    try {
      const data = await api.obterHistoricoBicicleta(serial);
      setBicicleta(data);
    } catch (err: any) {
      setErro(err.message || "Bicicleta não encontrada.");
      setBicicleta(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (numeroSerieInicial) {
      setTermo(numeroSerieInicial);
      buscarHistorico(numeroSerieInicial);
    }
  }, [numeroSerieInicial]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    buscarHistorico(termo);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <History className="w-7 h-7 text-emerald-600" />
          Histórico Técnico do Veículo
        </h1>
        <p className="text-sm text-slate-500">
          Consulte todo o histórico de manutenções, peças trocadas e laudos técnicos pelo número de chassi/série.
        </p>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Digite o número de série (Ex: CALOI-ELITE-9921)..."
              value={termo}
              onChange={(e) => setTermo(e.target.value.toUpperCase())}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden font-mono uppercase text-sm transition-all"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-sm transition-all text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <span>Buscar</span>
            )}
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1 flex-wrap">
          <span>Exemplos para testar:</span>
          {["CALOI-ELITE-9921", "SPEC-CHISEL-4481", "TREK-MARLIN-7712"].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setTermo(ex);
                buscarHistorico(ex);
              }}
              className="font-mono bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 px-2 py-0.5 rounded border border-slate-200 transition-all text-[11px] cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {erro && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <p>{erro}</p>
        </div>
      )}

      {bicicleta && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Ficha da Bicicleta
              </span>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Bike className="w-6 h-6 text-emerald-600" />
                {bicicleta.marcaModelo}
              </h2>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="text-slate-500">Chassi:</span>
                <span className="font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg border border-slate-200">
                  {bicicleta.numeroSerie}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1.5 text-xs">
              <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Proprietário Atual
              </span>
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <User className="w-4 h-4 text-slate-500" />
                {bicicleta.cliente?.nome}
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {bicicleta.cliente?.telefone}
              </div>
              <p className="text-slate-500 text-[11px]">{bicicleta.cliente?.endereco}</p>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-emerald-600" />
              Histórico de Ordens de Serviço ({bicicleta.ordens?.length || 0})
            </h3>

            <div className="space-y-4">
              {bicicleta.ordens?.map((ordem) => (
                <div
                  key={ordem.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => onVerStatusPublico(ordem.id)}
                        className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1 cursor-pointer"
                        title="Ver acompanhamento público"
                      >
                        <span>OS #{ordem.id.slice(0, 8)}</span>
                        <ExternalLink className="w-3 h-3 text-emerald-600" />
                      </button>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Entrada: {new Date(ordem.dataEntrada).toLocaleDateString("pt-BR")}
                      </span>
                      {ordem.dataConclusao && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          Conclusão: {new Date(ordem.dataConclusao).toLocaleDateString("pt-BR")}
                        </span>
                      )}
                    </div>
                    <StatusBadge status={ordem.status} size="sm" />
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-500 block mb-0.5">
                        Problema Relatado:
                      </span>
                      <p className="text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        {ordem.problemaRelatado}
                      </p>
                    </div>

                    {ordem.servicoRealizado && (
                      <div>
                        <span className="font-semibold text-emerald-700 block mb-0.5">
                          Serviços Executados:
                        </span>
                        <p className="text-slate-800 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/60">
                          {ordem.servicoRealizado}
                        </p>
                      </div>
                    )}

                    {ordem.pecasUtilizadas && (
                      <div>
                        <span className="font-semibold text-emerald-700 block mb-0.5">
                          Peças Substituídas:
                        </span>
                        <p className="text-slate-800 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/60">
                          {ordem.pecasUtilizadas}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
