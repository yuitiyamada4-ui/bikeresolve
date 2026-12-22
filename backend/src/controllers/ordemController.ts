import { Request, Response } from "express";
import { prisma } from "../prisma.js";
import { z } from "zod";

const criarOrdemSchema = z.object({
  nome: z.string().min(2, "Nome � obrigat�rio"),
  cpf: z.string().min(11, "CPF inv�lido"),
  telefone: z.string().min(8, "Telefone � obrigat�rio"),
  endereco: z.string().min(3, "Endere�o � obrigat�rio"),
  numeroSerie: z.string().optional().default(""),
  marcaModelo: z.string().min(2, "Marca e modelo s�o obrigat�rios"),
  problemaRelatado: z.string().min(3, "Descri��o do problema � obrigat�ria"),
  categoriaServico: z.enum(["A_DEFINIR", "RAPIDO", "MEDIO", "LONGO"]).optional(),
});

export const criarOrdem = async (req: Request, res: Response): Promise<void> => {
  try {
    const dados = criarOrdemSchema.parse(req.body);

    const cpfLimpo = dados.cpf.trim();
    const numeroSerieLimpo = (dados.numeroSerie || "").trim().toUpperCase();

    // 1. Localiza ou cria o cliente
    let cliente = await prisma.cliente.findFirst({
      where: { cpf: cpfLimpo },
    });

    if (!cliente) {
      cliente = await prisma.cliente.create({
        data: {
          nome: dados.nome.trim(),
          cpf: cpfLimpo,
          telefone: dados.telefone.trim(),
          endereco: dados.endereco.trim(),
        },
      });
    } else {
      cliente = await prisma.cliente.update({
        where: { id: cliente.id },
        data: {
          nome: dados.nome.trim(),
          telefone: dados.telefone.trim(),
          endereco: dados.endereco.trim(),
        },
      });
    }

    // 2. Localiza ou cria a bicicleta
    let bicicleta = numeroSerieLimpo
      ? await prisma.bicicleta.findFirst({ where: { numeroSerie: numeroSerieLimpo } })
      : null;

    if (!bicicleta) {
      bicicleta = await prisma.bicicleta.create({
        data: {
          clienteId: cliente.id,
          numeroSerie: numeroSerieLimpo || "NÃO INFORMADO",
          marcaModelo: dados.marcaModelo.trim(),
        },
      });
    } else {
      bicicleta = await prisma.bicicleta.update({
        where: { id: bicicleta.id },
        data: {
          clienteId: cliente.id,
          marcaModelo: dados.marcaModelo.trim(),
        },
      });
    }

    // 3. Cria a Ordem de Servi�o com status FILA e categoria A_DEFINIR por padr�o
    const ordem = await prisma.ordemServico.create({
      data: {
        bicicletaId: bicicleta.id,
        problemaRelatado: dados.problemaRelatado.trim(),
        status: "FILA",
        categoriaServico: dados.categoriaServico || "A_DEFINIR",
      },
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
    });

    res.status(201).json({
      mensagem: "Ordem de servi�o aberta com sucesso!",
      ordem,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ erro: "Dados inv�lidos", detalhes: error.errors });
      return;
    }
    console.error("Erro ao criar ordem:", error);
    res.status(500).json({ erro: "Falha interna ao criar ordem de servi�o." });
  }
};

export const listarOrdens = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, busca, categoria } = req.query;

    const where: any = {};

    if (status && typeof status === "string" && ["FILA", "EM_ANDAMENTO", "CONCLUIDO"].includes(status.toUpperCase())) {
      where.status = status.toUpperCase();
    }

    if (categoria && typeof categoria === "string" && ["A_DEFINIR", "RAPIDO", "MEDIO", "LONGO"].includes(categoria.toUpperCase())) {
      where.categoriaServico = categoria.toUpperCase();
    }

    if (busca && typeof busca === "string" && busca.trim()) {
      const termo = busca.trim();
      where.OR = [
        { id: { contains: termo } },
        { problemaRelatado: { contains: termo } },
        {
          bicicleta: {
            OR: [
              { numeroSerie: { contains: termo } },
              { marcaModelo: { contains: termo } },
              {
                cliente: {
                  OR: [
                    { nome: { contains: termo } },
                    { cpf: { contains: termo } },
                    { telefone: { contains: termo } },
                  ],
                },
              },
            ],
          },
        },
      ];
    }

    const ordens = await prisma.ordemServico.findMany({
      where,
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
      orderBy: {
        dataEntrada: "desc",
      },
    });

    res.json(ordens);
  } catch (error: any) {
    console.error("Erro ao listar ordens:", error);
    res.status(500).json({ erro: "Falha ao listar ordens de servi�o." });
  }
};

export const obterOrdemPorId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const ordem = await prisma.ordemServico.findUnique({
      where: { id },
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
    });

    if (!ordem) {
      res.status(404).json({ erro: "Ordem de servi�o n�o encontrada." });
      return;
    }

    res.json(ordem);
  } catch (error: any) {
    console.error("Erro ao buscar ordem:", error);
    res.status(500).json({ erro: "Falha ao buscar ordem de servi�o." });
  }
};

export const atualizarStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["FILA", "EM_ANDAMENTO", "CONCLUIDO"].includes(status)) {
      res.status(400).json({ erro: "Status inv�lido. Use FILA, EM_ANDAMENTO ou CONCLUIDO." });
      return;
    }

    const dataAtualizacao: any = { status };
    if (status === "CONCLUIDO") {
      dataAtualizacao.dataConclusao = new Date();
    } else {
      dataAtualizacao.dataConclusao = null;
    }

    const ordem = await prisma.ordemServico.update({
      where: { id },
      data: dataAtualizacao,
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
    });

    res.json({
      mensagem: "Status atualizado com sucesso!",
      ordem,
    });
  } catch (error: any) {
    console.error("Erro ao atualizar status:", error);
    res.status(500).json({ erro: "Falha ao atualizar status da ordem." });
  }
};

export const atualizarCategoria = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { categoriaServico } = req.body;

    if (!categoriaServico || !["A_DEFINIR", "RAPIDO", "MEDIO", "LONGO"].includes(categoriaServico)) {
      res.status(400).json({ erro: "Categoria inv�lida. Use A_DEFINIR, RAPIDO, MEDIO ou LONGO." });
      return;
    }

    const ordem = await prisma.ordemServico.update({
      where: { id },
      data: { categoriaServico },
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
    });

    res.json({
      mensagem: "Categoria de servi�o atualizada!",
      ordem,
    });
  } catch (error: any) {
    console.error("Erro ao atualizar categoria:", error);
    res.status(500).json({ erro: "Falha ao atualizar categoria da ordem." });
  }
};

export const atualizarRegistroTecnico = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { servicoRealizado, pecasUtilizadas } = req.body;

    const ordem = await prisma.ordemServico.update({
      where: { id },
      data: {
        servicoRealizado: servicoRealizado !== undefined ? servicoRealizado : undefined,
        pecasUtilizadas: pecasUtilizadas !== undefined ? pecasUtilizadas : undefined,
      },
      include: {
        bicicleta: {
          include: {
            cliente: true,
          },
        },
      },
    });

    res.json({
      mensagem: "Registro t�cnico atualizado com sucesso!",
      ordem,
    });
  } catch (error: any) {
    console.error("Erro ao atualizar registro t�cnico:", error);
    res.status(500).json({ erro: "Falha ao salvar anota��es t�cnicas." });
  }
};

export const obterHistoricoBicicleta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { numeroSerie } = req.params;

    if (!numeroSerie || !numeroSerie.trim()) {
      res.status(400).json({ erro: "N�mero de s�rie n�o informado." });
      return;
    }

    const numeroSerieLimpo = numeroSerie.trim().toUpperCase();

    const bicicleta = await prisma.bicicleta.findFirst({
      where: {
        numeroSerie: {
          equals: numeroSerieLimpo,
        },
      },
      include: {
        cliente: true,
        ordens: {
          orderBy: {
            dataEntrada: "desc",
          },
        },
      },
    });

    if (!bicicleta) {
      res.status(404).json({ erro: "Nenhuma bicicleta encontrada com este n�mero de s�rie." });
      return;
    }

    res.json(bicicleta);
  } catch (error: any) {
    console.error("Erro ao buscar hist�rico da bicicleta:", error);
    res.status(500).json({ erro: "Falha ao buscar hist�rico do ve�culo." });
  }
};

export const obterEstatisticas = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [totalFila, totalEmAndamento, totalConcluido, totalGeral, categorias] = await Promise.all([
      prisma.ordemServico.count({ where: { status: "FILA" } }),
      prisma.ordemServico.count({ where: { status: "EM_ANDAMENTO" } }),
      prisma.ordemServico.count({ where: { status: "CONCLUIDO" } }),
      prisma.ordemServico.count(),
      prisma.ordemServico.groupBy({
        by: ["categoriaServico"],
        where: { status: { in: ["FILA", "EM_ANDAMENTO"] } },
        _count: true,
      }),
    ]);

    const contagemCategorias: Record<string, number> = {
      A_DEFINIR: 0,
      RAPIDO: 0,
      MEDIO: 0,
      LONGO: 0,
    };

    categorias.forEach((c) => {
      contagemCategorias[c.categoriaServico] = c._count;
    });

    res.json({
      totalFila,
      totalEmAndamento,
      totalConcluido,
      totalGeral,
      categorias: contagemCategorias,
    });
  } catch (error: any) {
    console.error("Erro ao obter estat�sticas:", error);
    res.status(500).json({ erro: "Falha ao calcular estat�sticas." });
  }
};
