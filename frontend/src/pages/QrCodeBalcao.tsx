import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Bike, Printer, Sparkles, Wifi, Edit2, Check } from "lucide-react";
import { api } from "../services/api.js";

export const QrCodeBalcao: React.FC = () => {
  const [urlCheckin, setUrlCheckin] = useState("");
  const [editandoUrl, setEditandoUrl] = useState(false);
  const [urlPersonalizada, setUrlPersonalizada] = useState("");

  useEffect(() => {
    // Busca o IP local da máquina na rede Wi-Fi da bicicletaria
    api.obterInfoRede()
      .then((info) => {
        const ip = info.ipRede || window.location.hostname;
        const porta = window.location.port ? `:${window.location.port}` : ":5173";
        const urlDetectada = `http://${ip}${porta}`;
        setUrlCheckin(urlDetectada);
        setUrlPersonalizada(urlDetectada);
      })
      .catch(() => {
        const urlFallback = window.location.origin;
        setUrlCheckin(urlFallback);
        setUrlPersonalizada(urlFallback);
      });
  }, []);

  const handleImprimir = () => {
    window.print();
  };

  const handleSalvarUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlCheckin(urlPersonalizada);
    setEditandoUrl(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Barra de ações para a oficina (oculta na impressão) */}
      <div className="no-print bg-emerald-50 border border-emerald-200 p-4 rounded-3xl space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Totem / Cartaz de Autoatendimento para a Recepção
            </h2>
            <p className="text-xs text-emerald-800 mt-0.5">
              Deixe esta tela aberta em um tablet no balcão ou imprima em folha A4 para colar na recepção.
            </p>
          </div>

          <button
            onClick={handleImprimir}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Cartaz (A4)</span>
          </button>
        </div>

        {/* Informações de Conexão Wi-Fi Local */}
        <div className="bg-white/80 p-3 rounded-2xl border border-emerald-200/80 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              Endereço do QR Code na Rede Wi-Fi:
            </span>
            <button
              onClick={() => setEditandoUrl(!editandoUrl)}
              className="text-emerald-700 hover:text-emerald-900 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <Edit2 className="w-3 h-3" />
              <span>{editandoUrl ? "Cancelar" : "Alterar IP"}</span>
            </button>
          </div>

          {editandoUrl ? (
            <form onSubmit={handleSalvarUrl} className="flex gap-2">
              <input
                type="text"
                value={urlPersonalizada}
                onChange={(e) => setUrlPersonalizada(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono outline-hidden focus:border-emerald-500"
              />
              <button
                type="submit"
                className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Salvar
              </button>
            </form>
          ) : (
            <p className="font-mono text-xs font-bold text-slate-700 bg-slate-100 p-2 rounded-lg break-all">
              {urlCheckin || "Carregando IP da rede..."}
            </p>
          )}

          <p className="text-[11px] text-slate-500">
            📌 <strong>Atenção:</strong> O cliente precisa estar conectado ao Wi-Fi da loja para que o celular consiga abrir este endereço local.
          </p>
        </div>
      </div>

      {/* Cartaz Imprimível / Display de Balcão */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-8 sm:p-12 text-center shadow-lg relative overflow-hidden print:border-none print:shadow-none print:p-4">
        {/* Marca da Loja */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
            <Bike className="w-8 h-8" />
          </div>
          <div className="text-left">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Bike<span className="text-emerald-600">Shop</span>
            </span>
            <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
              Oficina & Manutenção Especializada
            </p>
          </div>
        </div>

        <div className="max-w-md mx-auto mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
            Autoatendimento Rápido
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            Conecte-se ao nosso Wi-Fi e aponte a câmera do seu celular para abrir sua Ordem de Serviço sem pegar fila!
          </p>
        </div>

        {/* QR Code de Alta Resolução */}
        <div className="bg-slate-50 border-4 border-slate-900 rounded-3xl p-6 sm:p-8 inline-block mx-auto mb-6 shadow-inner">
          {urlCheckin ? (
            <QRCodeSVG
              value={urlCheckin}
              size={230}
              level="H"
              includeMargin={true}
            />
          ) : (
            <div className="w-[230px] h-[230px] flex items-center justify-center text-xs text-slate-400">
              Gerando QR Code...
            </div>
          )}
          <p className="text-xs font-mono font-bold text-slate-700 mt-3 break-all">
            {urlCheckin}
          </p>
        </div>

        {/* Passo a Passo para o Cliente */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto text-left mb-6">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-2 font-bold text-sm">
              1
            </div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">Conecte no Wi-Fi</p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Conecte no Wi-Fi da loja e aponte a câmera para o código.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-2 font-bold text-sm">
              2
            </div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">Cadastre os Dados</p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Preencha seu contato e a manutenção que precisa na bike.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-2 font-bold text-sm">
              3
            </div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">Pronto na Fila!</p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              A equipe da oficina recebe a OS instantaneamente.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 text-xs text-slate-400">
          Atendimento 100% digital sem fichas de papel • BikeResolve
        </div>
      </div>
    </div>
  );
};
