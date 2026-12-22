import { OrdemServico, NovoAtendimentoPayload, Bicicleta, Estatisticas, StatusOS, CategoriaServico } from "../types/index.js";

const BASE_URL = "/api";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("bikeshop_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.erro || `Erro HTTP ${res.status}`);
  }

  return data as T;
}

export const api = {
  criarOrdem: (dados: NovoAtendimentoPayload) =>
    request<{ mensagem: string; ordem: OrdemServico }>("/ordens", {
      method: "POST",
      body: JSON.stringify(dados),
    }),

  listarOrdens: (status?: string, busca?: string, categoria?: string) => {
    const params = new URLSearchParams();
    if (status && status !== "TODAS") params.append("status", status);
    if (busca && busca.trim()) params.append("busca", busca.trim());
    if (categoria && categoria !== "TODAS") params.append("categoria", categoria);
    const query = params.toString() ? `?${params.toString()}` : "";
    return request<OrdemServico[]>(`/ordens${query}`);
  },

  obterOrdem: (id: string) => request<OrdemServico>(`/ordens/${id}`),

  atualizarStatus: (id: string, status: StatusOS) =>
    request<{ mensagem: string; ordem: OrdemServico }>(`/ordens/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  atualizarCategoria: (id: string, categoriaServico: CategoriaServico) =>
    request<{ mensagem: string; ordem: OrdemServico }>(`/ordens/${id}/categoria`, {
      method: "PATCH",
      body: JSON.stringify({ categoriaServico }),
    }),

  atualizarRegistroTecnico: (
    id: string,
    dados: { servicoRealizado?: string; pecasUtilizadas?: string }
  ) =>
    request<{ mensagem: string; ordem: OrdemServico }>(`/ordens/${id}/tecnico`, {
      method: "PATCH",
      body: JSON.stringify(dados),
    }),

  obterHistoricoBicicleta: (numeroSerie: string) =>
    request<Bicicleta>(`/bicicletas/historico/${encodeURIComponent(numeroSerie)}`),

  obterEstatisticas: () => request<Estatisticas>("/ordens/estatisticas"),

  obterInfoRede: () =>
    request<{ ipRede: string; portaFrontend: number; portaBackend: number }>("/network-info"),

  login: (pin: string) =>
    request<{ token: string; usuario: { nome: string; funcao: string } }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ pin }),
    }),
};

export function formatarTelefoneWhatsApp(telefone: string): string {
  const numeros = telefone.replace(/\D/g, "");
  if (numeros.length === 10 || numeros.length === 11) {
    return `55${numeros}`;
  }
  return numeros;
}

export function gerarLinkWhatsApp(telefone: string, mensagem: string): string {
  const fone = formatarTelefoneWhatsApp(telefone);
  return `https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}`;
}
