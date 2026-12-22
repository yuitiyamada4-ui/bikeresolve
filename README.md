# 🚴 Bike Shop System - Sistema de Gestão & Autoatendimento QR Code

Aplicação web mobile-first desenvolvida para otimizar o atendimento, a gestão de serviços e o acompanhamento de manutenções em oficinas de bicicletas.

Elimina fichas de papel e filas de espera: o próprio cliente faz o cadastro inicial via QR Code ao chegar à oficina, enquanto a equipe técnica gerencia a fila de trabalho, atualiza o status dos serviços, registra histórico por número de série e avisa o cliente no WhatsApp com 1 toque.

---

## 📸 Funcionalidades Principais

### 1. 📱 Módulo do Cliente (Autoatendimento & Acompanhamento)
- **Check-in Rápido via QR Code (`/` ou `/checkin`)**:
  - Formulário mobile-first com máscaras de CPF e WhatsApp.
  - Cadastro de dados do cliente, identificação da bicicleta (marca/modelo/número de série) e problema relatado.
- **Acompanhamento em Tempo Real (`?statusId=[ID]`)**:
  - Linha do tempo visual de 3 etapas: **Fila de Espera** ➔ **Em Manutenção** ➔ **Pronto para Retirada**.
  - Detalhes da bicicleta, laudo do mecânico, peças trocadas e canal de contato direto com a loja.
  - Atualização automática (polling em tempo real).

### 2. 🔧 Módulo do Mecânico / Oficina
- **Painel Operacional (`Painel da Oficina`)**:
  - Métricas em tempo real (Total na Fila, Em Andamento, Concluídos e Total Geral).
  - Filtros por status e busca inteligente por cliente, modelo de bike ou chassi.
  - Mudança de status em 1 toque: `Iniciar Serviço`, `Concluir Serviço`, `Reabrir`.
- **Registro Técnico Detalhado**:
  - Anotação dos serviços executados e peças/insumos substituídos.
- **Notificação Direta no WhatsApp**:
  - Botão que abre a conversa com o cliente no WhatsApp (`wa.me`) com mensagem pronta informando a conclusão e o código da OS.

### 3. 🔍 Histórico Técnico por Chassi / Número de Série
- Busca pelo número de chassi/série do veículo.
- Exibe o proprietário atual e a linha do tempo completa de todas as manutenções prévias e peças trocadas na oficina.

### 4. 🖨️ Cartaz de Balcão & Gerador de QR Code
- Tela pronta para exibição em tablet no balcão da oficina ou impressão em folha A4 com passo a passo para o cliente escanear.

---

## 🛠️ Tecnologias Utilizadas

- **Front-end**: React 18, TypeScript, Tailwind CSS, Lucide Icons, QRCode SVG, Vite.
- **Back-end**: Node.js, Express, TypeScript, Zod (validação de schemas), JWT.
- **Banco de Dados**: Prisma ORM (SQLite para execução local imediata sem necessidade de instalar banco de dados).
  - *Compatibilidade*: 100% compatível com **PostgreSQL / Supabase** apenas alterando a variável `DATABASE_URL` no `.env`.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js instalado (v18+)

### Inicialização Rápida (1 Clique no Windows)
Basta dar dois cliques no arquivo:
```cmd
iniciar.bat
```
ou pelo PowerShell:
```powershell
./iniciar.ps1
```

### Inicialização Manual

#### 1. Iniciar o Backend:
```bash
cd backend
npm run dev
```
> O servidor API iniciará em: `http://localhost:3001` (com banco `dev.db` já pré-populado).

#### 2. Iniciar o Frontend:
```bash
cd frontend
npm run dev
```
> Acesse a aplicação no navegador em: `http://localhost:5173`

---

## 📡 Endpoints da API REST

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Status de saúde da API |
| `GET` | `/api/ordens/estatisticas` | Contadores gerais da oficina |
| `POST` | `/api/ordens` | Abertura de OS (cria cliente, bike e ordem) |
| `GET` | `/api/ordens` | Listagem de ordens (suporta `?status=` e `?busca=`) |
| `GET` | `/api/ordens/:id` | Detalhes de uma OS específica |
| `PATCH` | `/api/ordens/:id/status` | Altera status (`FILA`, `EM_ANDAMENTO`, `CONCLUIDO`) |
| `PATCH` | `/api/ordens/:id/tecnico` | Registra serviços realizados e peças |
| `GET` | `/api/bicicletas/historico/:numeroSerie` | Histórico completo de manutenções pelo chassi |
| `POST` | `/api/auth/login` | Login com PIN da oficina |

---

## 💾 Modelagem do Banco de Dados (Prisma)

- **`Cliente`**: `id` (UUID), `nome`, `cpf`, `telefone`, `endereco`, `criadoEm`.
- **`Bicicleta`**: `id` (UUID), `clienteId` (FK), `numeroSerie` (Indexado), `marcaModelo`.
- **`OrdemServico`**: `id` (UUID), `bicicletaId` (FK), `problemaRelatado`, `status` (`FILA`, `EM_ANDAMENTO`, `CONCLUIDO`), `servicoRealizado`, `pecasUtilizadas`, `dataEntrada`, `dataConclusao`.

### Alternar para PostgreSQL / Supabase
No arquivo `backend/prisma/schema.prisma`, altere o provider para `postgresql` e configure o `DATABASE_URL` no `backend/.env`:
```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/bikeshop?schema=public"
```
Em seguida execute:
```bash
cd backend
npx prisma db push
```
