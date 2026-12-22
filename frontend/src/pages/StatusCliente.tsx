import React, { useEffect, useState } from "react";
import {
  Bike,
  Clock,
  Wrench,
  CheckCircle2,
  Phone,
  ArrowLeft,
  Sparkles,
  PackageCheck,
  RefreshCw,
} from "lucide-react";
import { api, gerarLinkWhatsApp } from "../services/api.js";
import { OrdemServico } from "../types/index.js";
import { StatusBadge } from "../components/StatusBadge.js";

interface StatusClienteProps {
  ordemId: string;
  onVoltar: () => void;
}

export const StatusCliente: React.FC<StatusClienteProps> = ({ ordemId, onVoltar }) => {
  const [ordem, setOrdem] = useState<OrdemServico | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);

  const carregarOrdem = async (silencioso = false) => {
    if (!silencioso) setLoading(true);
    else setAtualizando(true);

    try {
      const data = await api.obterOrdem(ordemId);
      setOrdem(data);
      setErro(null);
    } catch (err: any) {
      setErro(err.message || "Não foi possível carregar os dados do serviço.");
    } finally {
      setLoading(false);
      setAtualizando(false);
    }
  };

  useEffect(() => {
    carregarOrdem();
    const intervalo = setInterval(() => {
      carregarOrdem(true);
    }, 10000);
    return () => clearInterval(intervalo);
  }, [ordemId]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">Buscando status do seu atendimento...</p>
      </div>
    );
  }

  if (erro || !ordem) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-3xl border border-red-200 mb-4">
          <p className="font-semibold mb-1">Ordem de Serviço não encontrada</p>
          <p className="text-xs text-red-600">{erro || "Verifique o código ou QR Code informado."}</p>
        </div>
        <button
          onClick={onVoltar}
          className="text-slate-600 hover:text-slate-900 text-sm font-medium flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao início
        </button>
      </div>
    );
  }

  const etapas = [
    {
      chave: "FILA",
      titulo: "Fila de Espera",
      descricao: "Bicicleta recebida na oficina, aguardando início da revisão.",
      icone: Clock,
      concluido: ordem.status === "FILA" || ordem.status === "EM_ANDAMENTO" || ordem.status === "CONCLUIDO",
      ativo: ordem.status === "FILA",
    },
    {
      chave: "EM_ANDAMENTO",
      titulo: "Em Manutenção",
      descricao: "Mecânico trabalhando na regulagem, peças e testes da bicicleta.",
      icone: Wrench,
      concluido: ordem.status === "EM_ANDAMENTO" || ordem.status === "CONCLUIDO",
      ativo: ordem.status === "EM_ANDAMENTO",
    },
    {
      chave: "CONCLUIDO",
      titulo: "Pronto para Retirada",
      descricao: "Serviço finalizado com sucesso! Pode retirar na loja.",
      icone: CheckCircle2,
      concluido: ordem.status === "CONCLUIDO",
      ativo: ordem.status === "CONCLUIDO",
    },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex justify-between items-center">
        <button
          onClick={onVoltar}
          className="text-slate-600 hover:text-slate-900 text-xs sm:text-sm font-medium flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <button
          onClick={() => carregarOrdem(true)}
          title="Atualizar agora"
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${atualizando ? "animate-spin text-emerald-600" : ""}`} />
          <span>{atualizando ? "Atualizando..." : "Atualizar"}</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 relative overflow-hidden">
        {ordem.status === "CONCLUIDO" && (
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        )}

        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-[11px] font-mono text-slate-400 font-semibold tracking-wider uppercase">
              Ordem de Serviço
            </span>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              #{ordem.id.slice(0, 8)}
            </h1>
          </div>
          <StatusBadge status={ordem.status} size="md" />
        </div>

        {ordem.status === "CONCLUIDO" ? (
          <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 text-emerald-800 mb-6 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Sua bicicleta está pronta!</p>
              <p className="text-xs text-emerald-700 mt-0.5">
                A manutenção foi concluída e o veículo passou nos testes finais. Você já pode passar na oficina para retirá-la.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 mb-6">
            Acompanhamento em tempo real atualizado automaticamente pela equipe técnica.
          </p>
        )}

        <div className="space-y-6 relative pl-2">
          <div className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-slate-200 -z-0" />

          {etapas.map((etapa) => {
            const Icone = etapa.icone;
            return (
              <div key={etapa.chave} className="flex items-start gap-4 relative z-10">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs border transition-all ${
                    etapa.ativo
                      ? "bg-emerald-600 text-white border-emerald-600 ring-4 ring-emerald-500/20 scale-105"
                      : etapa.concluido
                      ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                      : "bg-slate-100 text-slate-400 border-slate-200"
                  }`}
                >
                  <Icone className="w-5 h-5" />
                </div>

                <div className="pt-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-sm font-bold ${
                        etapa.ativo
                          ? "text-emerald-700"
                          : etapa.concluido
                          ? "text-slate-900"
                          : "text-slate-400"
                      }`}
                    >
                      {etapa.titulo}
                    </h3>
                    {etapa.ativo && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">
                        Status Atual
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{etapa.descricao}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Bike className="w-4 h-4 text-emerald-600" />
          Dados da Manutenção
        </h2>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl">
            <span className="text-slate-400 block mb-0.5">Bicicleta</span>
            <span className="font-semibold text-slate-800 text-sm block">
              {ordem.bicicleta?.marcaModelo}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl">
            <span className="text-slate-400 block mb-0.5">Nº de Série</span>
            <span className="font-mono font-semibold text-slate-800 text-sm block">
              {ordem.bicicleta?.numeroSerie}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl">
            <span className="text-slate-400 block mb-0.5">Cliente</span>
            <span className="font-semibold text-slate-800 text-sm block">
              {ordem.bicicleta?.cliente?.nome}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl">
            <span className="text-slate-400 block mb-0.5">Data de Entrada</span>
            <span className="font-semibold text-slate-800 text-sm block">
              {new Date(ordem.dataEntrada).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
          <span className="text-xs font-semibold text-slate-500 block mb-1">
            Problema Relatado pelo Cliente:
          </span>
          <p className="text-xs sm:text-sm text-slate-700 italic">
            "{ordem.problemaRelatado}"
          </p>
        </div>

        {(ordem.servicoRealizado || ordem.pecasUtilizadas) && (
          <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              <span>Registro Técnico Executado pela Oficina</span>
            </div>

            {ordem.servicoRealizado && (
              <div>
                <span className="text-[11px] font-semibold text-emerald-900 block">
                  Serviços Realizados:
                </span>
                <p className="text-xs text-emerald-800 mt-0.5 whitespace-pre-line">
                  {ordem.servicoRealizado}
                </p>
              </div>
            )}

            {ordem.pecasUtilizadas && (
              <div>
                <span className="text-[11px] font-semibold text-emerald-900 block">
                  Peças Substituídas / Utilizadas:
                </span>
                <p className="text-xs text-emerald-800 mt-0.5 whitespace-pre-line">
                  {ordem.pecasUtilizadas}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <a
        href={gerarLinkWhatsApp(
          "11999999999",
          `Olá! Gostaria de falar sobre a Ordem de Serviço #${ordem.id.slice(0, 8)} (${ordem.bicicleta?.marcaModelo})`
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
      >
        <Phone className="w-4 h-4" />
        <span>Falar com a Oficina no WhatsApp</span>
      </a>
    </div>
  );
};
