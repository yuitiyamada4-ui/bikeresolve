import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Smartphone, X, Wifi } from "lucide-react";
import { api } from "../services/api.js";

interface QrMecanicoModalProps {
  onFechar: () => void;
}

export const QrMecanicoModal: React.FC<QrMecanicoModalProps> = ({ onFechar }) => {
  const [urlOficina, setUrlOficina] = useState("");

  useEffect(() => {
    api.obterInfoRede()
      .then((info) => {
        const ip = info.ipRede || window.location.hostname;
        const porta = window.location.port ? `:${window.location.port}` : ":5173";
        setUrlOficina(`http://${ip}${porta}?view=oficina`);
      })
      .catch(() => {
        setUrlOficina(`${window.location.origin}?view=oficina`);
      });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-fadeIn relative">
        <button
          onClick={onFechar}
          className="absolute right-4 top-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 bg-slate-900 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
          <Smartphone className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-1">
          Acessar no Tablet / Celular
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Aponte a câmera do celular ou tablet do mecânico para o código abaixo:
        </p>

        <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 inline-block mx-auto mb-3 shadow-inner">
          {urlOficina ? (
            <QRCodeSVG value={urlOficina} size={180} level="M" />
          ) : (
            <div className="w-[180px] h-[180px] flex items-center justify-center text-xs text-slate-400">
              Gerando código...
            </div>
          )}
        </div>

        <p className="font-mono text-[11px] font-bold text-slate-600 bg-slate-100 py-1 px-2 rounded-lg mb-3 break-all">
          {urlOficina}
        </p>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-left text-xs space-y-1 text-emerald-900">
          <div className="flex items-center gap-1.5 font-bold">
            <Wifi className="w-3.5 h-3.5 text-emerald-600" />
            <span>Requisito: Conectado no Wi-Fi da loja</span>
          </div>
          <p className="text-[11px] text-emerald-800">
            Depois de escanear, digite o PIN <strong>1234</strong> para liberar o painel da oficina no seu aparelho.
          </p>
        </div>
      </div>
    </div>
  );
};
