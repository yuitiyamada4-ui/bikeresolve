import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Bike,
  User,
  Phone,
  CreditCard,
  MapPin,
  FileText,
  Hash,
  CheckCircle,
  ArrowRight,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { api } from "../services/api.js";
import { OrdemServico } from "../types/index.js";

interface CheckinClienteProps {
  onVerStatus: (ordemId: string) => void;
  onOrdemCriada?: () => void;
}

export const CheckinCliente: React.FC<CheckinClienteProps> = ({ onVerStatus, onOrdemCriada }) => {
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    endereco: "",
    numeroSerie: "",
    marcaModelo: "",
    problemaRelatado: "",
  });

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ordemCriada, setOrdemCriada] = useState<OrdemServico | null>(null);

  const formatarCpf = (valor: string) => {
    return valor
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .slice(0, 14);
  };

  const formatarTelefone = (valor: string) => {
    return valor
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .slice(0, 15);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let formatado = value;

    if (name === "cpf") formatado = formatarCpf(value);
    if (name === "telefone") formatado = formatarTelefone(value);
    if (name === "numeroSerie") formatado = value.toUpperCase();

    setFormData((prev) => ({ ...prev, [name]: formatado }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setLoading(true);

    try {
      const res = await api.criarOrdem(formData);
      setOrdemCriada(res.ordem);
      if (onOrdemCriada) onOrdemCriada();
    } catch (err: any) {
      setErro(err.message || "Não foi possível abrir a ordem de serviço. Verifique os dados.");
    } finally {
      setLoading(false);
    }
  };

  const urlAcompanhamento = ordemCriada
    ? `${window.location.origin}?statusId=${ordemCriada.id}`
    : "";

  if (ordemCriada) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-emerald-500 to-green-500" />

          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>

          <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full uppercase tracking-wider mb-2">
            Entrada Confirmada na Fila
          </span>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            Ordem de Serviço Aberta!
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Sua bicicleta já está registrada e na fila para avaliação do mecânico.
          </p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left mb-6 space-y-2">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <span className="text-xs text-slate-500 font-medium">Código da OS</span>
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">
                #{ordemCriada.id.slice(0, 8)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 text-xs">Cliente:</span>
              <span className="font-semibold text-slate-800">{formData.nome}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 text-xs">Bicicleta:</span>
              <span className="font-semibold text-slate-800">{formData.marcaModelo}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 text-xs">Nº de Série:</span>
              <span className="font-mono text-xs font-semibold text-slate-700">
                {formData.numeroSerie || "Não informado"}
              </span>
            </div>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/60 rounded-2xl p-5 mb-6 text-center">
            <p className="text-xs font-semibold text-emerald-800 mb-3 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Acompanhe o status no seu celular
            </p>
            <div className="bg-white p-3 rounded-xl shadow-xs inline-block mx-auto border border-emerald-100">
              <QRCodeSVG value={urlAcompanhamento} size={150} level="M" />
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Escaneie ou salve o link para ver quando a bike estiver pronta para retirada.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onVerStatus(ordemCriada.id)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ver Acompanhamento ao Vivo</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setOrdemCriada(null);
                setFormData({
                  nome: "",
                  cpf: "",
                  telefone: "",
                  endereco: "",
                  numeroSerie: "",
                  marcaModelo: "",
                  problemaRelatado: "",
                });
              }}
              className="w-full text-slate-600 hover:text-slate-900 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
            >
              Novo Atendimento
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-8">
      <div className="bg-gradient-to-r from-emerald-600 to-green-600 rounded-3xl p-6 text-white mb-6 shadow-lg shadow-emerald-700/10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
            <Bike className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Autoatendimento na Oficina</h1>
            <p className="text-emerald-100 text-xs sm:text-sm">
              Cadastre sua bicicleta sem filas para agilizar seu atendimento!
            </p>
          </div>
        </div>
      </div>

      {erro && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Erro ao processar cadastro</p>
            <p className="text-xs text-red-600 mt-0.5">{erro}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            1. Seus Dados Pessoais
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nome Completo *</label>
              <div className="relative">
                <input
                  type="text"
                  name="nome"
                  required
                  placeholder="Ex: Carlos Eduardo Silva"
                  value={formData.nome}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CPF *</label>
                <div className="relative">
                  <input
                    type="text"
                    name="cpf"
                    required
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
                  />
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telefone / WhatsApp *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="telefone"
                    required
                    placeholder="(11) 98765-4321"
                    value={formData.telefone}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Endereço Completo *</label>
              <div className="relative">
                <input
                  type="text"
                  name="endereco"
                  required
                  placeholder="Rua, Número, Bairro, Cidade"
                  value={formData.endereco}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
                />
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <Bike className="w-4 h-4 text-emerald-600" />
            2. Identificação da Bicicleta
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Marca / Modelo / Cor *
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="marcaModelo"
                  required
                  placeholder="Ex: Caloi Elite Carbon FS - Preto/Vermelho"
                  value={formData.marcaModelo}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
                />
                <Bike className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Número de Série / Chassi (Opcional)
                </label>
                <span className="text-[11px] text-slate-400">Gravado sob o quadro/pedal</span>
              </div>
              <div className="relative">
                <input
                  type="text"
                  name="numeroSerie"
                  placeholder="Ex: CALOI-98231 ou SN-49817"
                  value={formData.numeroSerie}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm font-mono tracking-wide uppercase transition-all"
                />
                <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                💡 O número de série garante o registro do histórico de todas as manutenções futuras da sua bike.
              </p>
            </div>
          </div>
        </div>

        <hr className="border-slate-100" />

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            3. Problema ou Manutenção Solicitada
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Descreva o que está acontecendo ou o serviço desejado *
            </label>
            <textarea
              name="problemaRelatado"
              rows={3}
              required
              placeholder="Ex: Barulho no câmbio ao trocar de marcha, freio traseiro borrachudo, ou revisão geral preventiva..."
              value={formData.problemaRelatado}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-hidden text-sm transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Confirmar Entrada na Oficina</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
