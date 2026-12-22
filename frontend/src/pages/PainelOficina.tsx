import React, { useEffect, useState, useMemo } from "react";
import {
  Wrench,
  Clock,
  CheckCircle2,
  Phone,
  Search,
  MessageCircle,
  Edit3,
  Play,
  Check,
  RotateCcw,
  Layers,
  ExternalLink,
  X,
  History,
  Smartphone,
  Sparkles,
  Sliders,
  DollarSign,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { api, gerarLinkWhatsApp } from "../services/api.js";
import { OrdemServico, StatusOS, Estatisticas, CategoriaServico, ParametrosOtimizacao } from "../types/index.js";
import { StatusBadge } from "../components/StatusBadge.js";
import { QrMecanicoModal } from "../components/QrMecanicoModal.js";
import { ModalOtimizacao } from "../components/ModalOtimizacao.js";
import { resolverSimplex, ResultadoSimplex } from "../utils/simplex.js";

interface PainelOficinaProps {
  onVerHistorico: (numeroSerie: string) => void;
  onVerStatusPublico: (ordemId: string) => void;
}

const PARAMETROS_INICIAIS: ParametrosOtimizacao = {
  horasDisponiveis: 8,
  tempoRapido: 20,
  lucroRapido: 50,
  tempoMedio: 60,
  lucroMedio: 130,
  tempoLongo: 180,
  lucroLongo: 300,
};

export const PainelOficina: React.FC<PainelOficinaProps> = ({
  onVerHistorico,
  onVerStatusPublico,
}) => {
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [estatisticas, setEstatisticas] = useState<Estatisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState<string>("TODAS");
  const [busca, setBusca] = useState("");

  const [modalOrdem, setModalOrdem] = useState<OrdemServico | null>(null);
  const [servicoRealizado, setServicoRealizado] = useState("");
  const [pecasUtilizadas, setPecasUtilizadas] = useState("");
  const [salvandoTecnico, setSalvandoTecnico] = useState(false);

  // Estados da Fila Otimizada (Programação Linear - Simplex)
  const [otimizacaoAtiva, setOtimizacaoAtiva] = useState(false);
  const [modalOtimizacaoAberto, setModalOtimizacaoAberto] = useState(false);
  const [parametros, setParametros] = useState<ParametrosOtimizacao>(() => {
    const salvo = localStorage.getItem("bikeshop_parametros_pl");
    return salvo ? JSON.parse(salvo) : PARAMETROS_INICIAIS;
  });

  // Modal QR Code do Mecânico
  const [modalQrMecanico, setModalQrMecanico] = useState(false);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [lista, stats] = await Promise.all([
        api.listarOrdens(filtroStatus, busca),
        api.obterEstatisticas(),
      ]);
      setOrdens(lista);
      setEstatisticas(stats);
    } catch (err) {
      console.error("Erro ao carregar ordens:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, [filtroStatus]);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    carregarDados();
  };

  const handleMudarStatus = async (ordemId: string, novoStatus: StatusOS) => {
    try {
      await api.atualizarStatus(ordemId, novoStatus);
      await carregarDados();
    } catch (err: any) {
      alert("Erro ao alterar status: " + err.message);
    }
  };

  const handleMudarCategoria = async (ordemId: string, categoria: CategoriaServico) => {
    try {
      const { ordem } = await api.atualizarCategoria(ordemId, categoria);
      setOrdens((atuais) =>
        atuais.map((ordemAtual) => ordemAtual.id === ordem.id ? ordem : ordemAtual)
      );
    } catch (err: any) {
      alert("Erro ao alterar categoria: " + err.message);
    }
  };

  const abrirModalTecnico = (ordem: OrdemServico) => {
    setModalOrdem(ordem);
    setServicoRealizado(ordem.servicoRealizado || "");
    setPecasUtilizadas(ordem.pecasUtilizadas || "");
  };

  const handleSalvarTecnico = async (concluirTambem = false) => {
    if (!modalOrdem) return;
    try {
      setSalvandoTecnico(true);
      await api.atualizarRegistroTecnico(modalOrdem.id, {
        servicoRealizado,
        pecasUtilizadas,
      });

      if (concluirTambem) {
        await api.atualizarStatus(modalOrdem.id, "CONCLUIDO");
      }

      setModalOrdem(null);
      await carregarDados();
    } catch (err: any) {
      alert("Erro ao salvar anotações: " + err.message);
    } finally {
      setSalvandoTecnico(false);
    }
  };

  const handleSalvarParametros = (novos: ParametrosOtimizacao) => {
    setParametros(novos);
    localStorage.setItem("bikeshop_parametros_pl", JSON.stringify(novos));
    setModalOtimizacaoAberto(false);
  };

  // -------------------------------------------------------------
  // RESOLUÇÃO VIA MÉTODO SIMPLEX (CANÔNICO)
  // Calcula o plano ótimo de produção/atendimento do dia
  // -------------------------------------------------------------

  // IMPORTANTE: usar useMemo para garantir referência estável de ordensAtivas
  const ordensAtivas = useMemo(
    () => ordens.filter((o) => o.status !== "CONCLUIDO"),
    [ordens]
  );

  const demandaRapido = useMemo(
    () => ordensAtivas.filter((o) => o.categoriaServico === "RAPIDO").length,
    [ordensAtivas]
  );
  const demandaMedio = useMemo(
    () => ordensAtivas.filter((o) => o.categoriaServico === "MEDIO").length,
    [ordensAtivas]
  );
  const demandaLongo = useMemo(
    () => ordensAtivas.filter((o) => o.categoriaServico === "LONGO").length,
    [ordensAtivas]
  );

  const resultadoSimplex: ResultadoSimplex = useMemo(() => {
    return resolverSimplex({
      tempoDisponivelMinutos: parametros.horasDisponiveis * 60,
      tempoRapido: parametros.tempoRapido,
      lucroRapido: parametros.lucroRapido,
      demandaRapido,
      tempoMedio: parametros.tempoMedio,
      lucroMedio: parametros.lucroMedio,
      demandaMedio,
      tempoLongo: parametros.tempoLongo,
      lucroLongo: parametros.lucroLongo,
      demandaLongo,
    });
  }, [parametros, demandaRapido, demandaMedio, demandaLongo]);

  // Identifica quais ordens foram selecionadas pelo Simplex para o dia
  const ordensPriorizadasSimplex = useMemo(() => {
    if (!otimizacaoAtiva) return new Set<string>();

    const selecionadas = new Set<string>();
    let cRapido = 0;
    let cMedio = 0;
    let cLongo = 0;

    // Primeiro inclui as que já estão em andamento
    ordensAtivas.forEach((o) => {
      if (o.status === "EM_ANDAMENTO") {
        selecionadas.add(o.id);
      }
    });

    // Depois preenche até a cota ótima encontrada pelo Simplex
    [...ordensAtivas]
      .sort((a, b) => new Date(a.dataEntrada).getTime() - new Date(b.dataEntrada).getTime())
      .forEach((o) => {
        if (o.status !== "EM_ANDAMENTO") {
          if (o.categoriaServico === "RAPIDO" && cRapido < resultadoSimplex.solucaoOtima.x1_rapido) {
            selecionadas.add(o.id);
            cRapido++;
          } else if (o.categoriaServico === "MEDIO" && cMedio < resultadoSimplex.solucaoOtima.x2_medio) {
            selecionadas.add(o.id);
            cMedio++;
          } else if (o.categoriaServico === "LONGO" && cLongo < resultadoSimplex.solucaoOtima.x3_longo) {
            selecionadas.add(o.id);
            cLongo++;
          }
        }
      });

    return selecionadas;
  }, [otimizacaoAtiva, ordensAtivas, resultadoSimplex]);

  // Ordenação das ordens na interface — useMemo para evitar recálculo desnecessário
  const ordensExibidas = useMemo(() => {
    return [...ordens].sort((a, b) => {
      const chegadaA = new Date(a.dataEntrada).getTime();
      const chegadaB = new Date(b.dataEntrada).getTime();

      if (!otimizacaoAtiva) return chegadaA - chegadaB;

      if (a.status === "CONCLUIDO" && b.status !== "CONCLUIDO") return 1;
      if (b.status === "CONCLUIDO" && a.status !== "CONCLUIDO") return -1;

      if (a.status === "EM_ANDAMENTO" && b.status !== "EM_ANDAMENTO") return -1;
      if (b.status === "EM_ANDAMENTO" && a.status !== "EM_ANDAMENTO") return 1;

      const categoriaDefinidaA = a.categoriaServico !== "A_DEFINIR";
      const categoriaDefinidaB = b.categoriaServico !== "A_DEFINIR";
      if (categoriaDefinidaA !== categoriaDefinidaB) {
        return categoriaDefinidaA ? -1 : 1;
      }

      const prioA = ordensPriorizadasSimplex.has(a.id) ? 1 : 0;
      const prioB = ordensPriorizadasSimplex.has(b.id) ? 1 : 0;

      if (prioA !== prioB) {
        return prioB - prioA; // As selecionadas pelo Simplex ficam no topo
      }

      return chegadaA - chegadaB;
    });
  }, [ordens, otimizacaoAtiva, ordensPriorizadasSimplex]);

  const tempoTotalMinutos = useMemo(() => ordensAtivas.reduce((acc, o) => {
    if (o.categoriaServico === "RAPIDO") return acc + parametros.tempoRapido;
    if (o.categoriaServico === "MEDIO") return acc + parametros.tempoMedio;
    if (o.categoriaServico === "LONGO") return acc + parametros.tempoLongo;
    return acc;
  }, 0), [ordensAtivas, parametros]);

  const minutosDisponiveisDia = parametros.horasDisponiveis * 60;
  const percentualCapacidade = Math.round((tempoTotalMinutos / minutosDisponiveisDia) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Topo do Painel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Wrench className="w-7 h-7 text-emerald-600" />
            Painel de Gestão da Oficina
          </h1>
          <p className="text-sm text-slate-500">
            Fila inteligente, controle operacional e notificação de clientes via WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Botão de Toggle da Fila Otimizada (Simplex) */}
          <button
            onClick={() => setOtimizacaoAtiva(!otimizacaoAtiva)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs border ${
              otimizacaoAtiva
                ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white border-emerald-500 shadow-emerald-500/20"
                : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${otimizacaoAtiva ? "animate-pulse" : "text-emerald-600"}`} />
            <span>Método Simplex: {otimizacaoAtiva ? "ATIVADO" : "NORMAL"}</span>
          </button>

          {/* Botão de Configuração de Parâmetros e Tableau */}
          <button
            onClick={() => setModalOtimizacaoAberto(true)}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer shadow-xs"
            title="Configurar Parâmetros e Ver Tabela Simplex (Tableau)"
          >
            <Sliders className="w-4 h-4 text-slate-600" />
          </button>

          <button
            onClick={() => setModalQrMecanico(true)}
            className="text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer font-semibold"
          >
            <Smartphone className="w-4 h-4 text-emerald-600" />
            <span>Tablet/Celular</span>
          </button>

          <button
            onClick={() => carregarDados()}
            className="text-xs bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Banner de Inteligência da Fila Otimizada (Simplex) */}
      <div className={`p-4 sm:p-5 rounded-3xl border transition-all ${
        otimizacaoAtiva
          ? "bg-gradient-to-r from-slate-900 to-slate-800 text-white border-slate-700 shadow-md"
          : "bg-white border-slate-200 text-slate-800 shadow-xs"
      }`}>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase ${
                otimizacaoAtiva ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-slate-100 text-slate-600"
              }`}>
                {otimizacaoAtiva ? "⚡ Solução Ótima do Simplex Ativa" : "Ordem Cronológica (Chegada)"}
              </span>
              <span className={`text-xs ${otimizacaoAtiva ? "text-slate-400" : "text-slate-500"}`}>
                Jornada Diária: <strong>{parametros.horasDisponiveis}h</strong>
              </span>
            </div>
            <p className={`text-xs ${otimizacaoAtiva ? "text-slate-300" : "text-slate-500"}`}>
              {otimizacaoAtiva
                ? `O Simplex alocou: ${resultadoSimplex.solucaoOtima.x1_rapido} Rápidas, ${resultadoSimplex.solucaoOtima.x2_medio} Médias e ${resultadoSimplex.solucaoOtima.x3_longo} Longas para maximizar o lucro diário.`
                : "Clique em 'Método Simplex' acima para calcular o plano ótimo de faturamento da bancada."}
            </p>
          </div>

          {/* Cards de Métricas de PL */}
          <div className="flex items-center gap-4 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
            <div className={`p-3 rounded-2xl border min-w-[130px] ${
              otimizacaoAtiva ? "bg-slate-800/80 border-slate-700 text-white" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                <span>Lucro Ótimo (Z)</span>
                <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <span className="text-lg font-bold text-emerald-500">
                R$ {resultadoSimplex.solucaoOtima.lucroMaximo}
              </span>
            </div>

            <div className={`p-3 rounded-2xl border min-w-[130px] ${
              otimizacaoAtiva ? "bg-slate-800/80 border-slate-700 text-white" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                <span>Tempo Alocado</span>
                <Clock className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <span className="text-lg font-bold">
                {(resultadoSimplex.solucaoOtima.tempoTotalUtilizado / 60).toFixed(1)}h
                <span className="text-xs font-normal text-slate-400 ml-1">/ {parametros.horasDisponiveis}h</span>
              </span>
            </div>

            <div className={`p-3 rounded-2xl border min-w-[130px] ${
              otimizacaoAtiva ? "bg-slate-800/80 border-slate-700 text-white" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                <span>Capacidade Fila</span>
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`text-lg font-bold ${
                  percentualCapacidade > 100 ? "text-rose-500" : percentualCapacidade > 80 ? "text-amber-500" : "text-emerald-500"
                }`}>
                  {percentualCapacidade}%
                </span>
                {percentualCapacidade > 100 && (
                  <span title="Demanda da fila excede a capacidade diária!">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de Métricas da Oficina */}
      {estatisticas && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div
            onClick={() => setFiltroStatus("FILA")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              filtroStatus === "FILA"
                ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20"
                : "bg-white border-slate-200 hover:border-amber-400 text-slate-800"
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className={`text-xs font-semibold ${filtroStatus === "FILA" ? "text-amber-100" : "text-amber-700"}`}>
                Na Fila
              </span>
              <Clock className={`w-4 h-4 ${filtroStatus === "FILA" ? "text-white" : "text-amber-500"}`} />
            </div>
            <span className="text-2xl sm:text-3xl font-bold">{estatisticas.totalFila}</span>
          </div>

          <div
            onClick={() => setFiltroStatus("EM_ANDAMENTO")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              filtroStatus === "EM_ANDAMENTO"
                ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20"
                : "bg-white border-slate-200 hover:border-blue-400 text-slate-800"
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className={`text-xs font-semibold ${filtroStatus === "EM_ANDAMENTO" ? "text-blue-100" : "text-blue-700"}`}>
                Em Andamento
              </span>
              <Wrench className={`w-4 h-4 ${filtroStatus === "EM_ANDAMENTO" ? "text-white" : "text-blue-500"}`} />
            </div>
            <span className="text-2xl sm:text-3xl font-bold">{estatisticas.totalEmAndamento}</span>
          </div>

          <div
            onClick={() => setFiltroStatus("CONCLUIDO")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              filtroStatus === "CONCLUIDO"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
                : "bg-white border-slate-200 hover:border-emerald-400 text-slate-800"
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className={`text-xs font-semibold ${filtroStatus === "CONCLUIDO" ? "text-emerald-100" : "text-emerald-700"}`}>
                Concluídos
              </span>
              <CheckCircle2 className={`w-4 h-4 ${filtroStatus === "CONCLUIDO" ? "text-white" : "text-emerald-500"}`} />
            </div>
            <span className="text-2xl sm:text-3xl font-bold">{estatisticas.totalConcluido}</span>
          </div>

          <div
            onClick={() => setFiltroStatus("TODAS")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              filtroStatus === "TODAS"
                ? "bg-slate-900 text-white border-slate-900 shadow-md"
                : "bg-white border-slate-200 hover:border-slate-400 text-slate-800"
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className={`text-xs font-semibold ${filtroStatus === "TODAS" ? "text-slate-300" : "text-slate-500"}`}>
                Total Geral
              </span>
              <Layers className={`w-4 h-4 ${filtroStatus === "TODAS" ? "text-white" : "text-slate-400"}`} />
            </div>
            <span className="text-2xl sm:text-3xl font-bold">{estatisticas.totalGeral}</span>
          </div>
        </div>
      )}

      {/* Barra de Filtros e Busca */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "TODAS", label: "Todas" },
            { id: "FILA", label: "⏳ Fila" },
            { id: "EM_ANDAMENTO", label: "🔧 Em Andamento" },
            { id: "CONCLUIDO", label: "✅ Concluídas" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFiltroStatus(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filtroStatus === item.id
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleBuscar} className="w-full sm:w-72 relative">
          <input
            type="text"
            placeholder="Buscar por cliente, bike ou chassi..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Lista de Ordens de Serviço */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Atualizando fila de ordens de serviço...</p>
        </div>
      ) : ordensExibidas.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Layers className="w-7 h-7" />
          </div>
          <p className="text-base font-semibold text-slate-700">Nenhuma ordem encontrada</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Não há ordens para o filtro selecionado. Novos atendimentos preenchidos via QR Code aparecerão aqui automaticamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ordensExibidas.map((ordem, index) => {
            const cliente = ordem.bicicleta?.cliente;
            const bicicleta = ordem.bicicleta;
            const linkWhatsPronto = cliente
              ? gerarLinkWhatsApp(
                  cliente.telefone,
                  `Olá ${cliente.nome}! Sua bicicleta ${bicicleta?.marcaModelo} está pronta para retirada na Bike Shop! Ordem de Serviço #${ordem.id.slice(0, 8)}.`
                )
              : "#";

            const categoria = ordem.categoriaServico || "A_DEFINIR";
            const selecionadaSimplex = ordensPriorizadasSimplex.has(ordem.id);

            return (
              <div
                key={ordem.id}
                className={`bg-white rounded-3xl border p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative ${
                  otimizacaoAtiva && selecionadaSimplex && ordem.status !== "CONCLUIDO"
                    ? "border-emerald-400 ring-2 ring-emerald-500/10"
                    : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-3 gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {otimizacaoAtiva && ordem.status !== "CONCLUIDO" && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                              selecionadaSimplex
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-slate-200 text-slate-600"
                            }`}
                            title={selecionadaSimplex ? "Alocada na Solução Ótima do Simplex para hoje" : "Fica para a próxima jornada"}
                          >
                            {selecionadaSimplex ? `⭐ ${index + 1}º no Plano Ótimo` : "Fila de Espera"}
                          </span>
                        )}
                        <span className="text-xs font-mono font-bold text-slate-500">
                          #{ordem.id.slice(0, 8)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(ordem.dataEntrada).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5 truncate">
                        {bicicleta?.marcaModelo}
                      </h3>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={ordem.status} size="sm" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-slate-50/80 px-3 py-2.5 rounded-2xl mb-3 border border-slate-100 text-xs gap-2">
                    <span className="text-slate-500 font-medium whitespace-nowrap">Complexidade:</span>
                    <div className="flex items-center gap-1 flex-wrap justify-end">
                      {[
                        { id: "A_DEFINIR", label: "A Definir", cor: "bg-slate-200 text-slate-700" },
                        { id: "RAPIDO", label: "🟢 Rápido (x1)", cor: "bg-emerald-100 text-emerald-800 border-emerald-300" },
                        { id: "MEDIO", label: "🟡 Médio (x2)", cor: "bg-amber-100 text-amber-800 border-amber-300" },
                        { id: "LONGO", label: "🟣 Longo (x3)", cor: "bg-purple-100 text-purple-800 border-purple-300" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleMudarCategoria(ordem.id, item.id as CategoriaServico)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all border cursor-pointer ${
                            categoria === item.id
                              ? `${item.cor} ring-2 ring-emerald-500/20 shadow-xs`
                              : "bg-white text-slate-400 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl mb-3 border border-slate-100 text-xs gap-3">
                    <span className="text-slate-500 whitespace-nowrap">Série/Chassi:</span>
                    <button
                      onClick={() => onVerHistorico(bicicleta?.numeroSerie || "")}
                      title="Ver histórico desta bicicleta"
                      className="font-mono font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline cursor-pointer truncate"
                    >
                      <History className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{bicicleta?.numeroSerie}</span>
                    </button>
                  </div>

                  <div className="space-y-1 mb-3 text-xs">
                    <div className="flex items-center justify-between text-slate-700 gap-2">
                      <span className="font-semibold text-slate-900 truncate">{cliente?.nome}</span>
                      <a
                        href={cliente ? `tel:${cliente.telefone}` : "#"}
                        className="text-emerald-600 hover:text-emerald-800 font-medium flex items-center gap-1 shrink-0"
                      >
                        <Phone className="w-3 h-3" />
                        {cliente?.telefone}
                      </a>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">{cliente?.endereco}</p>
                  </div>

                  <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-2.5 mb-3 text-xs text-amber-900">
                    <span className="font-semibold block text-[10px] text-amber-700 uppercase tracking-wider mb-0.5">
                      Problema relatado:
                    </span>
                    <p className="line-clamp-2">{ordem.problemaRelatado}</p>
                  </div>

                  {(ordem.servicoRealizado || ordem.pecasUtilizadas) && (
                    <div className="bg-emerald-50/60 border border-emerald-200/60 rounded-xl p-2.5 mb-3 text-xs text-emerald-900 space-y-1">
                      {ordem.servicoRealizado && (
                        <p className="line-clamp-1">
                          <strong className="font-semibold">Serviço:</strong> {ordem.servicoRealizado}
                        </p>
                      )}
                      {ordem.pecasUtilizadas && (
                        <p className="line-clamp-1">
                          <strong className="font-semibold">Peças:</strong> {ordem.pecasUtilizadas}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Ações Operacionais */}
                <div className="border-t border-slate-100 pt-3 space-y-2 mt-2">
                  <div className="grid grid-cols-2 gap-2">
                    {ordem.status === "FILA" ? (
                      <button
                        onClick={() => handleMudarStatus(ordem.id, "EM_ANDAMENTO")}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Iniciar Serviço</span>
                      </button>
                    ) : ordem.status === "EM_ANDAMENTO" ? (
                      <button
                        onClick={() => abrirModalTecnico(ordem)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Concluir Serviço</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleMudarStatus(ordem.id, "EM_ANDAMENTO")}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reabrir</span>
                      </button>
                    )}

                    <button
                      onClick={() => abrirModalTecnico(ordem)}
                      className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                      <span>{ordem.servicoRealizado ? "Editar Laudo" : "Registro Técnico"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={linkWhatsPronto}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>Avisar no WhatsApp</span>
                    </a>

                    <button
                      onClick={() => onVerStatusPublico(ordem.id)}
                      title="Ver tela de status do cliente"
                      className="p-2 text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Técnico */}
      {modalOrdem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-mono text-slate-400 font-semibold uppercase">
                  OS #{modalOrdem.id.slice(0, 8)}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  Registro Técnico & Peças
                </h3>
                <p className="text-xs text-slate-500">
                  {modalOrdem.bicicleta?.marcaModelo} - {modalOrdem.bicicleta?.cliente?.nome}
                </p>
              </div>
              <button
                onClick={() => setModalOrdem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Serviços Executados pelo Mecânico
                </label>
                <textarea
                  rows={3}
                  value={servicoRealizado}
                  onChange={(e) => setServicoRealizado(e.target.value)}
                  placeholder="Ex: Sangria completa freio traseiro Shimano, alinhamento de gancheira e regulagem de câmbio..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Peças Substituídas / Insumos
                </label>
                <textarea
                  rows={2}
                  value={pecasUtilizadas}
                  onChange={(e) => setPecasUtilizadas(e.target.value)}
                  placeholder="Ex: Óleo mineral Shimano 50ml, pastilha B05S, cabo inox..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2">
              <button
                disabled={salvandoTecnico}
                onClick={() => handleSalvarTecnico(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {salvandoTecnico ? "Salvando..." : "Apenas Salvar Registro"}
              </button>

              <button
                disabled={salvandoTecnico}
                onClick={() => handleSalvarTecnico(true)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Salvar e Marcar Concluído</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal QR Code do Mecânico */}
      {modalQrMecanico && (
        <QrMecanicoModal onFechar={() => setModalQrMecanico(false)} />
      )}

      {/* Modal de Configuração de Parâmetros e Visualização do Tableau Simplex */}
      {modalOtimizacaoAberto && (
        <ModalOtimizacao
          parametros={parametros}
          resultadoSimplex={resultadoSimplex}
          demandas={{ rapido: demandaRapido, medio: demandaMedio, longo: demandaLongo }}
          onSalvar={handleSalvarParametros}
          onFechar={() => setModalOtimizacaoAberto(false)}
        />
      )}
    </div>
  );
};
