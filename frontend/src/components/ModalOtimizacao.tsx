import React, { useState } from "react";
import { X, Clock, Check, Sliders, Table, CheckCircle2, FileSpreadsheet } from "lucide-react";
import { ParametrosOtimizacao } from "../types/index.js";
import { ResultadoSimplex } from "../utils/simplex.js";

interface ModalOtimizacaoProps {
  parametros: ParametrosOtimizacao;
  resultadoSimplex?: ResultadoSimplex;
  demandas?: { rapido: number; medio: number; longo: number };
  onSalvar: (novos: ParametrosOtimizacao) => void;
  onFechar: () => void;
}

export const ModalOtimizacao: React.FC<ModalOtimizacaoProps> = ({
  parametros,
  resultadoSimplex,
  demandas = { rapido: 0, medio: 0, longo: 0 },
  onSalvar,
  onFechar,
}) => {
  const [form, setForm] = useState<ParametrosOtimizacao>({ ...parametros });
  const [abaAtiva, setAbaAtiva] = useState<"parametros" | "solver" | "tableau">("solver");

  const handleChange = (campo: keyof ParametrosOtimizacao, valor: number) => {
    setForm((prev) => ({
      ...prev,
      [campo]: isNaN(valor) ? 0 : valor,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSalvar(form);
  };

  const rentabilidadeRapido = form.tempoRapido > 0 ? (form.lucroRapido / (form.tempoRapido / 60)).toFixed(2) : "0";
  const rentabilidadeMedio = form.tempoMedio > 0 ? (form.lucroMedio / (form.tempoMedio / 60)).toFixed(2) : "0";
  const rentabilidadeLongo = form.tempoLongo > 0 ? (form.lucroLongo / (form.tempoLongo / 60)).toFixed(2) : "0";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn max-h-[92vh] flex flex-col">
        {/* Topo da Modal */}
        <div className="flex justify-between items-start mb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                Programação Linear: Método Simplex
              </h3>
              <p className="text-xs text-slate-500">
                Modelo canônico com variáveis de folga e pivoteamento de Gauss-Jordan
              </p>
            </div>
          </div>
          <button
            onClick={onFechar}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas de Navegação */}
        <div className="flex items-center gap-2 mb-4 p-1 bg-slate-100 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setAbaAtiva("solver")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaAtiva === "solver" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>1. Modelo PL (Tabela Solver)</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("tableau")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaAtiva === "tableau" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Table className="w-4 h-4 text-emerald-600" />
            <span>2. Iterações Simplex (Tableau)</span>
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("parametros")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaAtiva === "parametros" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sliders className="w-4 h-4 text-slate-500" />
            <span>3. Configurar Parâmetros</span>
          </button>
        </div>

        {/* Conteúdo com Scroll */}
        <div className="overflow-y-auto flex-1 pr-1">
          {abaAtiva === "solver" ? (
            /* ABA 1: MODELO EXCEL SOLVER (ORGANIZAÇÃO IGUAL À AULA) */
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-emerald-50/70 border border-emerald-200 p-3 rounded-2xl">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    Quadro Geral de Otimização (Padrão Excel Solver)
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Estrutura clássica de Programação Linear: Coeficientes da Função Objetivo, Valores Ótimos e Restrições (Lado Esquerdo vs. Lado Direito).
                  </p>
                </div>
              </div>

              {/* Tabela estilo planilha Excel */}
              <div className="border border-slate-300 rounded-2xl overflow-hidden shadow-xs bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono text-center border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 text-[11px]">
                        <th className="p-2 border-r border-slate-200 text-left w-36">Rótulos</th>
                        <th className="p-2 border-r border-slate-200 bg-emerald-50/50">x1 (Rápido)</th>
                        <th className="p-2 border-r border-slate-200 bg-amber-50/50">x2 (Médio)</th>
                        <th className="p-2 border-r border-slate-200 bg-purple-50/50">x3 (Longo)</th>
                        <th className="p-2 border-r border-slate-200 bg-slate-50">Lado esquerdo (Gasto)</th>
                        <th className="p-2 border-r border-slate-200">Sinal</th>
                        <th className="p-2 bg-slate-50">Lado direito (Limite)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Linha Coeficientes da Função Objetivo */}
                      <tr className="border-b border-slate-200 hover:bg-slate-50/50">
                        <td className="p-2 text-left font-bold text-slate-800 bg-slate-50 border-r border-slate-200">
                          Coeficientes (Lucro R$)
                        </td>
                        <td className="p-2 border-r border-slate-200 font-semibold text-emerald-700">
                          R$ {form.lucroRapido}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-semibold text-amber-700">
                          R$ {form.lucroMedio}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-semibold text-purple-700">
                          R$ {form.lucroLongo}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-slate-400 bg-slate-50/50">-</td>
                        <td className="p-2 border-r border-slate-200 text-slate-400">-</td>
                        <td className="p-2 text-slate-400 bg-slate-50/50">-</td>
                      </tr>

                      {/* Linha Valores (Solução Ótima) */}
                      <tr className="border-b-2 border-slate-300 bg-emerald-50/30">
                        <td className="p-2 text-left font-bold text-emerald-900 bg-emerald-100/60 border-r border-slate-200">
                          Valores (Qtd Ótima)
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-sm text-emerald-800 bg-emerald-100/40">
                          {resultadoSimplex?.solucaoOtima.x1_rapido ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-sm text-amber-800 bg-amber-100/40">
                          {resultadoSimplex?.solucaoOtima.x2_medio ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-sm text-purple-800 bg-purple-100/40">
                          {resultadoSimplex?.solucaoOtima.x3_longo ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 text-slate-400 bg-slate-50/50">-</td>
                        <td className="p-2 border-r border-slate-200 text-slate-400">-</td>
                        <td className="p-2 text-slate-400 bg-slate-50/50">-</td>
                      </tr>

                      {/* Linha Função Objetivo (Lucro Total Z) */}
                      <tr className="border-b-2 border-slate-300 bg-slate-900 text-white font-bold">
                        <td className="p-2.5 text-left border-r border-slate-700 flex items-center justify-between">
                          <span>Função Obj (Z)</span>
                        </td>
                        <td colSpan={3} className="p-2.5 text-left px-4 border-r border-slate-700 text-emerald-400 font-mono text-sm">
                          R$ {resultadoSimplex?.solucaoOtima.lucroMaximo ?? 0}
                        </td>
                        <td colSpan={3} className="p-2.5 text-right px-3 text-slate-400 text-[10px] font-sans font-normal">
                          Max Z = {form.lucroRapido}x₁ + {form.lucroMedio}x₂ + {form.lucroLongo}x₃
                        </td>
                      </tr>

                      {/* Restrição 1: Tempo Total de Bancada */}
                      <tr className="border-b border-slate-200 hover:bg-slate-50/50">
                        <td className="p-2 text-left font-semibold text-slate-700 bg-slate-50 border-r border-slate-200">
                          Restrição Tempo (min)
                        </td>
                        <td className="p-2 border-r border-slate-200">{form.tempoRapido}</td>
                        <td className="p-2 border-r border-slate-200">{form.tempoMedio}</td>
                        <td className="p-2 border-r border-slate-200">{form.tempoLongo}</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-800 bg-slate-50">
                          {resultadoSimplex?.solucaoOtima.tempoTotalUtilizado ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-600">&le;</td>
                        <td className="p-2 font-bold text-slate-800 bg-slate-50">
                          {form.horasDisponiveis * 60} <span className="text-[10px] text-slate-500 font-normal">({form.horasDisponiveis}h)</span>
                        </td>
                      </tr>

                      {/* Restrição 2: Demanda de Rápidos */}
                      <tr className="border-b border-slate-200 hover:bg-slate-50/50">
                        <td className="p-2 text-left font-semibold text-slate-700 bg-slate-50 border-r border-slate-200">
                          Demanda Fila Rápido
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-emerald-700">1</td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-800 bg-slate-50">
                          {resultadoSimplex?.solucaoOtima.x1_rapido ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-600">&le;</td>
                        <td className="p-2 font-bold text-slate-800 bg-slate-50">
                          {demandas.rapido}
                        </td>
                      </tr>

                      {/* Restrição 3: Demanda de Médios */}
                      <tr className="border-b border-slate-200 hover:bg-slate-50/50">
                        <td className="p-2 text-left font-semibold text-slate-700 bg-slate-50 border-r border-slate-200">
                          Demanda Fila Médio
                        </td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-amber-700">1</td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-800 bg-slate-50">
                          {resultadoSimplex?.solucaoOtima.x2_medio ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-600">&le;</td>
                        <td className="p-2 font-bold text-slate-800 bg-slate-50">
                          {demandas.medio}
                        </td>
                      </tr>

                      {/* Restrição 4: Demanda de Longos */}
                      <tr className="hover:bg-slate-50/50">
                        <td className="p-2 text-left font-semibold text-slate-700 bg-slate-50 border-r border-slate-200">
                          Demanda Fila Longo
                        </td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 text-slate-300">0</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-purple-700">1</td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-800 bg-slate-50">
                          {resultadoSimplex?.solucaoOtima.x3_longo ?? 0}
                        </td>
                        <td className="p-2 border-r border-slate-200 font-bold text-slate-600">&le;</td>
                        <td className="p-2 font-bold text-slate-800 bg-slate-50">
                          {demandas.longo}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Explicação Didática Rápida */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-[11px] text-slate-600 space-y-1">
                <span className="font-bold text-slate-800 block">Como ler esta tabela de Otimização:</span>
                <p>
                  &bull; <strong>Linha Coeficientes:</strong> Representa quanto lucro (R$) cada tipo de serviço rende à oficina.
                </p>
                <p>
                  &bull; <strong>Linha Valores:</strong> O resultado ótimo calculado pelo Simplex (quantas ordens de cada tipo devem ser executadas hoje).
                </p>
                <p>
                  &bull; <strong>Função Obj (Z):</strong> O faturamento máximo possível calculado (R$ {resultadoSimplex?.solucaoOtima.lucroMaximo ?? 0}).
                </p>
                <p>
                  &bull; <strong>Lado esquerdo vs. Lado direito:</strong> Compara o recurso consumido (tempo ou bikes atendidas) contra o limite total disponível (tempo total ou tamanho da fila).
                </p>
              </div>
            </div>
          ) : abaAtiva === "tableau" ? (
            /* ABA 2: VISUALIZAÇÃO ACADÊMICA DO TABLEAU SIMPLEX */
            <div className="space-y-4 text-xs">
              {resultadoSimplex ? (
                <>
                  {/* Resumo da Solução Ótima */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Solução Ótima Calculada pelo Simplex</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs">
                      <div className="bg-white p-2 rounded-xl border border-emerald-200">
                        <span className="text-slate-500 block text-[10px]">x1 (Rápido):</span>
                        <strong className="text-emerald-700 text-sm">{resultadoSimplex.solucaoOtima.x1_rapido} bikes</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-emerald-200">
                        <span className="text-slate-500 block text-[10px]">x2 (Médio):</span>
                        <strong className="text-amber-700 text-sm">{resultadoSimplex.solucaoOtima.x2_medio} bikes</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-emerald-200">
                        <span className="text-slate-500 block text-[10px]">x3 (Longo):</span>
                        <strong className="text-purple-700 text-sm">{resultadoSimplex.solucaoOtima.x3_longo} bikes</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-emerald-200">
                        <span className="text-slate-500 block text-[10px]">Lucro Max (Z):</span>
                        <strong className="text-emerald-800 text-sm">R$ {resultadoSimplex.solucaoOtima.lucroMaximo}</strong>
                      </div>
                    </div>
                    <p className="text-[11px] text-emerald-700 pt-1">
                      Tempo alocado na bancada: <strong>{(resultadoSimplex.solucaoOtima.tempoTotalUtilizado / 60).toFixed(1)}h</strong> ({resultadoSimplex.solucaoOtima.tempoTotalUtilizado} min). Folga restante (s1): <strong>{resultadoSimplex.solucaoOtima.folgaTempoHoras}h</strong>.
                    </p>
                  </div>

                  {/* Iterações do Simplex */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <Table className="w-4 h-4 text-emerald-600" />
                      Passo a Passo das Tabelas Simplex (Tableaux):
                    </h4>

                    {resultadoSimplex.iteracoes.map((iter, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800 text-xs">
                            {idx === 0 ? "Tableau Inicial (Iteração 0)" : idx === resultadoSimplex.iteracoes.length - 1 ? `Tableau Final Ótimo (Iteração ${iter.numero})` : `Iteração ${iter.numero}`}
                          </span>
                          {iter.colunaPivo !== undefined && iter.linhaPivo !== undefined && (
                            <span className="text-[10px] font-mono bg-amber-100 text-amber-800 px-2 py-0.5 rounded-lg border border-amber-300">
                              Pivô: {iter.elementoPivo?.toFixed(1)} (L{iter.linhaPivo + 1}, C{iter.colunaPivo + 1})
                            </span>
                          )}
                        </div>

                        {iter.motivo && (
                          <p className="text-[11px] text-slate-500 italic">
                            {iter.motivo}
                          </p>
                        )}

                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px] font-mono text-center border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                                <th className="p-1.5 border-r border-slate-200">Base</th>
                                {iter.cabecalho.map((cab, cIdx) => (
                                  <th
                                    key={cIdx}
                                    className={`p-1.5 border-r border-slate-200 ${
                                      cIdx === iter.colunaPivo ? "bg-amber-100 text-amber-900" : ""
                                    }`}
                                  >
                                    {cab}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {iter.tabela.map((linha, lIdx) => {
                                const ehLinhaZ = lIdx === iter.tabela.length - 1;
                                const ehLinhaPivo = lIdx === iter.linhaPivo;
                                const nomeBase = ehLinhaZ ? "Z" : iter.base[lIdx];

                                return (
                                  <tr
                                    key={lIdx}
                                    className={`border-b border-slate-100 ${
                                      ehLinhaZ ? "bg-slate-50 font-bold" : ehLinhaPivo ? "bg-amber-50" : ""
                                    }`}
                                  >
                                    <td className="p-1.5 font-bold border-r border-slate-200 bg-slate-100/70">
                                      {nomeBase}
                                    </td>
                                    {linha.map((val, cIdx) => {
                                      const ehCelulaPivo = ehLinhaPivo && cIdx === iter.colunaPivo;
                                      return (
                                        <td
                                          key={cIdx}
                                          className={`p-1.5 border-r border-slate-100 ${
                                            ehCelulaPivo
                                              ? "bg-amber-300 font-bold text-amber-950"
                                              : cIdx === iter.colunaPivo
                                              ? "bg-amber-50"
                                              : ""
                                          }`}
                                        >
                                          {val.toFixed(1)}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-8 text-center text-slate-400">
                  <p>Abra ordens na fila para que o Simplex calcule as tabelas em tempo real.</p>
                </div>
              )}
            </div>
          ) : (
            /* ABA 3: CONFIGURAÇÃO DE PARÂMETROS */
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  Jornada de Trabalho Diária Disponível (Horas)
                </label>
                <p className="text-[11px] text-slate-500 mb-2">
                  Tempo total da bancada disponível para atendimento no dia.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={24}
                    step={0.5}
                    value={form.horasDisponiveis}
                    onChange={(e) => handleChange("horasDisponiveis", parseFloat(e.target.value))}
                    className="w-24 px-3 py-2 text-sm font-bold rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden"
                  />
                  <span className="text-slate-600 font-medium">horas = {form.horasDisponiveis * 60} minutos</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Estimativas por Categoria de Serviço
                </h4>

                <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/40">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-emerald-800 text-sm flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      Serviço Rápido (x1)
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700 font-bold bg-white px-2 py-0.5 rounded-lg border border-emerald-200">
                      R$ {rentabilidadeRapido}/hora
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 mb-1">Tempo Médio (minutos)</label>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        value={form.tempoRapido}
                        onChange={(e) => handleChange("tempoRapido", parseInt(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Lucro Médio (R$)</label>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={form.lucroRapido}
                        onChange={(e) => handleChange("lucroRapido", parseFloat(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-amber-200 bg-amber-50/40">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-amber-800 text-sm flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Serviço Médio (x2)
                    </span>
                    <span className="text-[11px] font-mono text-amber-700 font-bold bg-white px-2 py-0.5 rounded-lg border border-amber-200">
                      R$ {rentabilidadeMedio}/hora
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 mb-1">Tempo Médio (minutos)</label>
                      <input
                        type="number"
                        min={5}
                        max={600}
                        value={form.tempoMedio}
                        onChange={(e) => handleChange("tempoMedio", parseInt(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Lucro Médio (R$)</label>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={form.lucroMedio}
                        onChange={(e) => handleChange("lucroMedio", parseFloat(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-purple-200 bg-purple-50/40">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-purple-800 text-sm flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                      Serviço Longo (x3)
                    </span>
                    <span className="text-[11px] font-mono text-purple-700 font-bold bg-white px-2 py-0.5 rounded-lg border border-purple-200">
                      R$ {rentabilidadeLongo}/hora
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 mb-1">Tempo Médio (minutos)</label>
                      <input
                        type="number"
                        min={10}
                        max={1200}
                        value={form.tempoLongo}
                        onChange={(e) => handleChange("tempoLongo", parseInt(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Lucro Médio (R$)</label>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={form.lucroLongo}
                        onChange={(e) => handleChange("lucroLongo", parseFloat(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold outline-hidden focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={onFechar}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Parâmetros</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
