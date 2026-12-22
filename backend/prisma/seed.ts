import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed do banco de dados...");

  // Limpa registros anteriores
  await prisma.ordemServico.deleteMany();
  await prisma.bicicleta.deleteMany();
  await prisma.cliente.deleteMany();

  // Cliente 1
  const cliente1 = await prisma.cliente.create({
    data: {
      nome: "Carlos Eduardo Silva",
      cpf: "123.456.789-00",
      telefone: "11987654321",
      endereco: "Rua das Palmeiras, 142 - Apto 31, São Paulo - SP",
      bicicletas: {
        create: [
          {
            numeroSerie: "CALOI-ELITE-9921",
            marcaModelo: "Caloi Elite Carbon FS 2023 - Preto/Vermelho",
            ordens: {
              create: [
                {
                  problemaRelatado: "Barulho de estalo no movimento central ao forçar o pedal em subidas e folga leve na caixa de direção.",
                  status: "FILA",
                },
              ],
            },
          },
        ],
      },
    },
  });

  // Cliente 2
  const cliente2 = await prisma.cliente.create({
    data: {
      nome: "Mariana Costa Souza",
      cpf: "987.654.321-11",
      telefone: "11976543210",
      endereco: "Av. Paulista, 1800 - Bela Vista, São Paulo - SP",
      bicicletas: {
        create: [
          {
            numeroSerie: "SPEC-CHISEL-4481",
            marcaModelo: "Specialized Chisel Comp 2022 - Cinza",
            ordens: {
              create: [
                {
                  problemaRelatado: "Freio traseiro hidráulico borrachudo sem pressão e corrente pulando nas marchas pesadas.",
                  status: "EM_ANDAMENTO",
                  servicoRealizado: "Iniciada sangria completa do freio hidráulico traseiro e alinhamento de gancheira.",
                  pecasUtilizadas: "Óleo mineral Shimano 50ml",
                },
              ],
            },
          },
        ],
      },
    },
  });

  // Cliente 3
  const cliente3 = await prisma.cliente.create({
    data: {
      nome: "Roberto Mendes Santos",
      cpf: "456.789.123-22",
      telefone: "11991234567",
      endereco: "Rua Vergueiro, 2500 - Vila Mariana, São Paulo - SP",
      bicicletas: {
        create: [
          {
            numeroSerie: "TREK-MARLIN-7712",
            marcaModelo: "Trek Marlin 7 Gen 2 - Azul Marinho",
            ordens: {
              create: [
                {
                  problemaRelatado: "Revisão geral periódica de 1.000km, substituição de pastilhas gastas e lubrificação de cubos.",
                  status: "CONCLUIDO",
                  servicoRealizado: "Desmontagem completa, limpeza por ultrassom, lubrificação cerâmica nos cubos e central, troca de pastilhas e regulagem fina de marchas.",
                  pecasUtilizadas: "Par de pastilhas Shimano B05S-RX, Cabo de câmbio de inox, Conduíte teflonado Jagwire",
                  dataConclusao: new Date(),
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Seed concluído com sucesso!");
  console.log({ cliente1: cliente1.nome, cliente2: cliente2.nome, cliente3: cliente3.nome });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
