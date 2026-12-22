export type StatusOS = "FILA" | "EM_ANDAMENTO" | "CONCLUIDO";

export type CategoriaServico = "A_DEFINIR" | "RAPIDO" | "MEDIO" | "LONGO";

export interface Cliente {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  endereco: string;
  criadoEm: string;
}

export interface Bicicleta {
  id: string;
  clienteId: string;
  numeroSerie: string;
  marcaModelo: string;
  cliente?: Cliente;
  ordens?: OrdemServico[];
}

export interface OrdemServico {
  id: string;
  bicicletaId: string;
  problemaRelatado: string;
  status: StatusOS;
  categoriaServico: CategoriaServico;
  servicoRealizado?: string | null;
  pecasUtilizadas?: string | null;
  dataEntrada: string;
  dataConclusao?: string | null;
  bicicleta?: Bicicleta & { cliente?: Cliente };
}

export interface NovoAtendimentoPayload {
  nome: string;
  cpf: string;
  telefone: string;
  endereco: string;
  numeroSerie: string;
  marcaModelo: string;
  problemaRelatado: string;
  categoriaServico?: CategoriaServico;
}

export interface Estatisticas {
  totalFila: number;
  totalEmAndamento: number;
  totalConcluido: number;
  totalGeral: number;
  categorias?: Record<string, number>;
}

export interface ParametrosOtimizacao {
  horasDisponiveis: number; // horas de bancada no dia (ex: 8)
  tempoRapido: number;     // minutos (ex: 20)
  lucroRapido: number;     // R$ (ex: 50)
  tempoMedio: number;      // minutos (ex: 60)
  lucroMedio: number;      // R$ (ex: 130)
  tempoLongo: number;      // minutos (ex: 180)
  lucroLongo: number;      // R$ (ex: 300)
}
