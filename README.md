# WhatsApp Automation Engine 🚀

Sistema robusto de automação de mensagens para WhatsApp, focado em alta performance, resiliência e controle operacional. Desenvolvido com **NestJS**, **Prisma** e **PostgreSQL**.

## 🌟 Principais Funcionalidades

- **Gestão de Audiência**: CRUD de contatos e listas, com suporte a importação via CSV.
- **Campanhas de Disparo**: Criação de campanhas em massa com agendamento progressivo e humanizado (delays configuráveis).
- **Engine de Automação (Flows)**: Criação de fluxos de mensagens sequenciais com delays inteligentes entre passos.
- **Motor de Disparo Resiliente**:
  - Background Workers para processamento assíncrono.
  - Abstração de Provedores (Mock e suporte pronto para WPPConnect/Evolution API).
  - Sistema de Retry com Exponential Backoff (1min -> 5min -> 15min).
- **Controle Operacional Total**:
  - **Pausa e Cancelamento**: Interrupção imediata de disparos em nível de banco de dados.
  - **Observabilidade**: Endpoints administrativos para monitorar fila pendente, processada e falhas.
  - **Auditoria**: Logs detalhados de cada tentativa de envio (`SendLog`).

## 🛠️ Tecnologias

- **Backend**: NestJS
- **Banco de Dados**: PostgreSQL + Prisma ORM
- **Validação**: Class-validator + ValidationPipe
- **Logs**: Winston / Nest Logger
- **Scripts**: SQL para auditoria e sementes de teste.

## 🚀 Como Executar

### Pré-requisitos
- Node.js (v18+)
- Docker (para o banco de dados) ou PostgreSQL local.

### Instalação

```bash
# 1. Instale as dependências
npm install

# 2. Configure o ambiente
cp .env.example .env # Ajuste as variáveis de conexão

# 3. Suba o banco de dados (se usar docker)
docker-compose up -d

# 4. Rode as migrations
npx prisma migrate dev
```

### Execução

```bash
# Modo desenvolvimento
npm run start:dev

# Modo produção
npm run start:prod
```

## 📖 Documentação das Sprints

O desenvolvimento foi dividido em fases incrementais, documentadas nos links abaixo:

- [Sprint 1: Base de Contatos e Importação](SPRINT1.md)
- [Sprint 2: Motor de Campanhas e Fila](SPRINT2.md)
- [Sprint 3: Workers e Resiliência](SPRINT3.md)
- [Sprint 5: Controle e Observabilidade](SPRINT5.md)

## 🧪 Testes

O projeto conta com um arquivo `requests.http` pronto para ser usado com a extensão **REST Client** do VSCode, contendo todos os exemplos de chamadas à API.

## 🛡️ Licença

Este projeto é de uso privado e focado em fins educacionais/desenvolvimento.
