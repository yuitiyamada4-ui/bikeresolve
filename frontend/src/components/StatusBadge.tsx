import React from "react";
import { Clock, Wrench, CheckCircle2 } from "lucide-react";
import { StatusOS } from "../types/index.js";

interface StatusBadgeProps {
  status: StatusOS;
  size?: "sm" | "md" | "lg";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = "md" }) => {
  const configs = {
    FILA: {
      label: "Fila de Espera",
      icon: Clock,
      classes: "bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-500/20",
      dot: "bg-amber-500",
    },
    EM_ANDAMENTO: {
      label: "Em Andamento",
      icon: Wrench,
      classes: "bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-500/20",
      dot: "bg-blue-500 animate-pulse",
    },
    CONCLUIDO: {
      label: "Pronto para Retirada",
      icon: CheckCircle2,
      classes: "bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-500/20",
      dot: "bg-emerald-500",
    },
  };

  const config = configs[status] || configs.FILA;
  const Icon = config.icon;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-2.5 py-1 gap-1.5",
    lg: "text-base px-3.5 py-1.5 gap-2 font-medium",
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border shadow-sm ${config.classes} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <Icon className={size === "sm" ? "w-3 h-3" : size === "lg" ? "w-4 h-4" : "w-3.5 h-3.5"} />
      <span>{config.label}</span>
    </span>
  );
};
