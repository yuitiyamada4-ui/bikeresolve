import React, { useState } from "react";
import { Lock, ArrowRight, X, AlertCircle } from "lucide-react";
import { api } from "../services/api.js";

interface LoginModalProps {
  onSucesso: () => void;
  onFechar: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onSucesso, onFechar }) => {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;
    setLoading(true);
    setErro(null);

    try {
      const res = await api.login(pin);
      localStorage.setItem("bikeshop_token", res.token);
      localStorage.setItem("bikeshop_autenticado", "true");
      onSucesso();
    } catch (err: any) {
      setErro(err.message || "PIN incorreto. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleTecla = (num: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + num);
    }
  };

  const handleApagar = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-fadeIn relative">
        <button
          onClick={onFechar}
          className="absolute right-4 top-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
          <Lock className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-1">
          Acesso da Oficina
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Digite o PIN de acesso da equipe técnica para gerenciar a fila e ordens de serviço.
        </p>

        {erro && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-center items-center gap-3 py-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center text-lg font-bold font-mono transition-all ${
                  pin.length > idx
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 scale-105"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {pin.length > idx ? "•" : ""}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleTecla(num)}
                className="py-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-100 rounded-xl text-base font-bold text-slate-700 transition-all cursor-pointer shadow-xs"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleApagar}
              className="py-3 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 rounded-xl text-xs font-semibold text-slate-500 transition-all cursor-pointer"
            >
              Apagar
            </button>
            <button
              type="button"
              onClick={() => handleTecla("0")}
              className="py-3 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-100 rounded-xl text-base font-bold text-slate-700 transition-all cursor-pointer shadow-xs"
            >
              0
            </button>
            <button
              type="submit"
              disabled={loading || pin.length < 4}
              className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer shadow-sm shadow-emerald-600/20 flex items-center justify-center"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-5 h-5" />
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-400 pt-1">
            💡 Dica: O PIN padrão é <strong>1234</strong>
          </p>
        </form>
      </div>
    </div>
  );
};
