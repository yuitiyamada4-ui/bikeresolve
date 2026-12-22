export interface IteracaoSimplex {
  numero: number;
  tabela: number[][];
  cabecalho: string[];
  base: string[];
  colunaPivo?: number;
  linhaPivo?: number;
  elementoPivo?: number;
  motivo?: string;
}

export interface ResultadoSimplex {
  solucaoOtima: {
    x1_rapido: number;
    x2_medio: number;
    x3_longo: number;
    lucroMaximo: number;
    tempoTotalUtilizado: number;
    folgaTempoHoras: number;
  };
  iteracoes: IteracaoSimplex[];
  convergiu: boolean;
  mensagem: string;
}

export interface EntradaSimplex {
  tempoDisponivelMinutos: number; // T
  tempoRapido: number;           // t1
  lucroRapido: number;           // c1
  demandaRapido: number;         // D1
  tempoMedio: number;            // t2
  lucroMedio: number;            // c2
  demandaMedio: number;          // D2
  tempoLongo: number;            // t3
  lucroLongo: number;            // c3
  demandaLongo: number;          // D3
}

/**
 * Resolve o problema de maximização de lucro da oficina de bicicletas
 * utilizando o Método Simplex Tabular Clássico (Primal Simplex Algorithm).
 *
 * Modelo (adaptado dinamicamente conforme demanda existente):
 * Max Z = c1*x1 + c2*x2 + c3*x3
 * Sujeito a:
 *   t1*x1 + t2*x2 + t3*x3 + s1 = T (Tempo total de bancada)
 *   x1 + s2 = D1  (se D1 > 0)       (Demanda de Rápidos)
 *   x2 + s3 = D2  (se D2 > 0)       (Demanda de Médios)
 *   x3 + s4 = D3  (se D3 > 0)       (Demanda de Longos)
 *   x1, x2, x3, s1, s2, s3, s4 >= 0
 *
 * Categorias sem demanda são fixadas em 0 e suas restrições são omitidas,
 * evitando degeneração e garantindo que o tableau seja sempre não trivial.
 */
export function resolverSimplex(dados: EntradaSimplex): ResultadoSimplex {
  const {
    tempoDisponivelMinutos,
    tempoRapido,
    lucroRapido,
    demandaRapido,
    tempoMedio,
    lucroMedio,
    demandaMedio,
    tempoLongo,
    lucroLongo,
    demandaLongo,
  } = dados;

  // Se não há nenhuma demanda categorizada, retorna solução trivial com tableau inicial
  if (demandaRapido === 0 && demandaMedio === 0 && demandaLongo === 0) {
    const cabecalhoTrivial = ["x1 (Rápido)", "x2 (Médio)", "x3 (Longo)", "s1 (Tempo)", "b (LD)"];
    const tabelaTrivial = [
      [tempoRapido, tempoMedio, tempoLongo, 1, tempoDisponivelMinutos],
      [-lucroRapido, -lucroMedio, -lucroLongo, 0, 0],
    ];
    return {
      solucaoOtima: { x1_rapido: 0, x2_medio: 0, x3_longo: 0, lucroMaximo: 0, tempoTotalUtilizado: 0, folgaTempoHoras: parseFloat((tempoDisponivelMinutos / 60).toFixed(2)) },
      iteracoes: [{
        numero: 0,
        tabela: tabelaTrivial.map(r => [...r]),
        cabecalho: cabecalhoTrivial,
        base: ["s1"],
        motivo: "Nenhuma ordem categorizada ainda. Defina a complexidade das ordens para calcular o plano ótimo.",
      }],
      convergiu: true,
      mensagem: "Sem demanda categorizada. Classifique as ordens para ativar o Simplex.",
    };
  }

  // Variáveis de decisão: x1 (Rápido), x2 (Médio), x3 (Longo)
  // Slack s1 = folga de tempo. s2, s3, s4 = folgas de demanda (apenas para categorias com D > 0)
  const cabecalho = ["x1 (Rápido)", "x2 (Médio)", "x3 (Longo)", "s1 (Tempo)"];
  const base: string[] = ["s1"];

  // Restrição 0: Tempo (sempre presente)
  // Linha: [t1, t2, t3, 1, ..., T]
  const linhasTempo = [tempoRapido, tempoMedio, tempoLongo, 1];

  // Restrições de demanda (apenas para categorias com demanda > 0)
  const restricoesdemanda: { nome: string; colX: number; D: number }[] = [];
  if (demandaRapido > 0) restricoesdemanda.push({ nome: "s2 (Fila R)", colX: 0, D: demandaRapido });
  if (demandaMedio > 0) restricoesdemanda.push({ nome: "s3 (Fila M)", colX: 1, D: demandaMedio });
  if (demandaLongo > 0) restricoesdemanda.push({ nome: "s4 (Fila L)", colX: 2, D: demandaLongo });

  // Número total de variáveis = 3 (x) + 1 (s1) + n restrições de demanda
  const nSlackDemanda = restricoesdemanda.length;
  const totalVars = 4 + nSlackDemanda; // x1, x2, x3, s1, s_demanda...
  const nColunas = totalVars + 1; // +1 para b (LD)

  // Monta cabeçalho
  restricoesdemanda.forEach(r => cabecalho.push(r.nome));
  cabecalho.push("b (LD)");

  // Monta tableau
  // Linha 0: restrição de tempo
  const linhaTempoCompleta = [...linhasTempo, ...Array(nSlackDemanda).fill(0), tempoDisponivelMinutos];

  const linhasRestricoes: number[][] = [linhaTempoCompleta];
  base.push(...restricoesdemanda.map(r => r.nome));

  // Linhas de demanda — cada uma tem 1 na posição de x correspondente e 1 no slack respectivo
  restricoesdemanda.forEach((r, idx) => {
    const linha = Array(nColunas).fill(0);
    linha[r.colX] = 1;         // coeficiente da variável de decisão
    linha[4 + idx] = 1;         // slack desta restrição de demanda
    linha[nColunas - 1] = r.D; // lado direito
    linhasRestricoes.push(linha);
  });

  // Linha Z: maximizar Z = c1*x1 + c2*x2 + c3*x3
  // Na forma padrão do Simplex: Z - c1*x1 - c2*x2 - c3*x3 = 0 → linha com -c
  const linhaZ = [-lucroRapido, -lucroMedio, -lucroLongo, 0, ...Array(nSlackDemanda).fill(0), 0];

  let tabela: number[][] = [...linhasRestricoes, linhaZ];

  // base tem 1 elemento (s1) + nSlackDemanda; ajusta para só ter as variáveis de restrição
  // (s1 já foi adicionado, e as slacks de demanda foram adicionados via push acima)
  // Precisamos reconstruir a base corretamente
  const baseCorreta: string[] = ["s1", ...restricoesdemanda.map(r => r.nome)];

  const iteracoes: IteracaoSimplex[] = [];
  const maxIteracoes = 20;
  let iteracaoAtual = 0;
  let convergiu = false;
  let baseAtual = [...baseCorreta];

  while (iteracaoAtual < maxIteracoes) {
    const numLinhas = tabela.length;
    const numColunas = tabela[0].length;
    const linhaZ = tabela[numLinhas - 1];

    // 1. Condição de Otimalidade: procura coeficiente mais negativo na linha Z
    let menorCoeficiente = 0;
    let colunaPivo = -1;

    for (let j = 0; j < numColunas - 1; j++) {
      if (linhaZ[j] < menorCoeficiente && Math.abs(linhaZ[j]) > 1e-6) {
        menorCoeficiente = linhaZ[j];
        colunaPivo = j;
      }
    }

    // Se não há coeficientes negativos na linha Z → Solução Ótima!
    if (colunaPivo === -1) {
      convergiu = true;
      iteracoes.push({
        numero: iteracaoAtual,
        tabela: tabela.map((row) => [...row]),
        cabecalho,
        base: [...baseAtual],
        motivo: iteracaoAtual === 0
          ? "Tableau Inicial já é Ótimo: todos os coeficientes da linha Z são ≥ 0. Solução encontrada sem pivoteamento."
          : "Solução Ótima alcançada: nenhum coeficiente negativo na linha Z.",
      });
      break;
    }

    // 2. Teste da Razão Mínima (saída da base)
    let menorRazao = Infinity;
    let linhaPivo = -1;

    for (let i = 0; i < numLinhas - 1; i++) {
      const a_ij = tabela[i][colunaPivo];
      const b_i = tabela[i][numColunas - 1];

      if (a_ij > 1e-6) {
        const razao = b_i / a_ij;
        if (razao < menorRazao) {
          menorRazao = razao;
          linhaPivo = i;
        }
      }
    }

    // Problema ilimitado
    if (linhaPivo === -1) {
      iteracoes.push({
        numero: iteracaoAtual,
        tabela: tabela.map((row) => [...row]),
        cabecalho,
        base: [...baseAtual],
        colunaPivo,
        motivo: "Problema Ilimitado: nenhuma razão positiva encontrada para saída da base.",
      });
      break;
    }

    const elementoPivo = tabela[linhaPivo][colunaPivo];

    // Salva iteração antes do pivoteamento
    iteracoes.push({
      numero: iteracaoAtual,
      tabela: tabela.map((row) => [...row]),
      cabecalho,
      base: [...baseAtual],
      colunaPivo,
      linhaPivo,
      elementoPivo,
      motivo: `Pivô em Linha ${linhaPivo + 1} (${baseAtual[linhaPivo]}→${cabecalho[colunaPivo]}), Coluna ${colunaPivo + 1} (${cabecalho[colunaPivo]}). Razão mínima = ${menorRazao.toFixed(2)}.`,
    });

    // 3. Atualiza variável na base
    const todasVars = ["x1", "x2", "x3", "s1", ...restricoesdemanda.map(r => r.nome.split(" ")[0])];
    baseAtual[linhaPivo] = todasVars[colunaPivo] ?? cabecalho[colunaPivo];

    // 4. Pivoteamento (Gauss-Jordan)
    const pivo = tabela[linhaPivo][colunaPivo];
    for (let j = 0; j < numColunas; j++) {
      tabela[linhaPivo][j] = tabela[linhaPivo][j] / pivo;
    }
    for (let i = 0; i < tabela.length; i++) {
      if (i !== linhaPivo) {
        const fator = tabela[i][colunaPivo];
        for (let j = 0; j < numColunas; j++) {
          tabela[i][j] = tabela[i][j] - fator * tabela[linhaPivo][j];
        }
      }
    }

    iteracaoAtual++;
  }

  // 5. Extração dos Resultados Finais
  const numColunas = tabela[0].length;
  const numLinhas = tabela.length;
  const valoresBase: Record<string, number> = {};

  baseAtual.forEach((varName, idx) => {
    valoresBase[varName] = tabela[idx][numColunas - 1];
  });

  const x1 = Math.max(0, valoresBase["x1"] || 0);
  const x2 = Math.max(0, valoresBase["x2"] || 0);
  const x3 = Math.max(0, valoresBase["x3"] || 0);
  const s1_folga = Math.max(0, valoresBase["s1"] || 0);

  const lucroMaximo = tabela[numLinhas - 1][numColunas - 1];
  const tempoTotalUtilizado = x1 * tempoRapido + x2 * tempoMedio + x3 * tempoLongo;

  return {
    solucaoOtima: {
      x1_rapido: Math.round(x1),
      x2_medio: Math.round(x2),
      x3_longo: Math.round(x3),
      lucroMaximo: Math.round(lucroMaximo),
      tempoTotalUtilizado: Math.round(tempoTotalUtilizado),
      folgaTempoHoras: parseFloat((s1_folga / 60).toFixed(2)),
    },
    iteracoes,
    convergiu,
    mensagem: convergiu
      ? `Solução Ótima encontrada em ${iteracaoAtual} iteração(ões) com lucro máximo de R$ ${Math.round(lucroMaximo)}.`
      : "O Simplex atingiu o limite de iterações sem convergência.",
  };
}
