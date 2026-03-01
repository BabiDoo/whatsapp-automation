# Sprint 5 (Fase 11) — Controle de Estados e Observabilidade da Fila

Nesta sprint, o foco foi transformar os estados de "Pausa" e "Cancelamento" em funcionalidades reais e operacionais. Implementei uma lógica de captura inteligente na fila de disparos, permitindo que o sistema interrompa processamentos em tempo real sem a necessidade de scripts manuais, além de criar uma camada completa de monitoramento administrativo para a fila de mensagens.

---

### 1. Motor de Captura Inteligente (claimDueRunnable)

Refatorei o coração do worker de disparos para que ele seja "consciente" do estado das entidades superiores (Campanhas e Fluxos).

*   **Validação de "Runnability"**: O método `claimDuePending` foi evoluído para `claimDueRunnable`. Agora, um item só sai da fila para processamento se:
    *   **Campanha**: Estiver explicitamente com status `RUNNING`.
    *   **Fluxo**: A execução estiver `ACTIVE` **e** o fluxo pai estiver `ACTIVE` e marcado como `isActive`.
*   **Interrupção em Tempo Real**: Se uma campanha for pausada, o worker para de "clamar" novos itens dela instantaneamente, sem precisar de reinicializações.

---

### 2. Controle Avançado de Campanhas

Implementei o `CampaignControlService` para dar ao usuário o poder de gerir o ciclo de vida das campanhas após o início do disparo.

*   **Pausa Atômica**: Altera o status para `PAUSED`, travando o motor de envio imediatamente.
*   **Cancelamento com Limpeza**: Ao cancelar uma campanha, o sistema não apenas muda o status, mas executa uma limpeza atômica na fila (`sendQueue`), marcando todos os itens futuros como `CANCELED`.
*   **Dashboards de Status**: Novo endpoint de status que retorna contadores agrupados (sent, pending, failed, processing, canceled), oferecendo uma visão clara do progresso da campanha.

---

### 3. Gestão de Execuções de Fluxo (Automação)

Estendi o controle de estados para o módulo de automação de fluxos, permitindo uma gestão granular por contato ou por fluxo.

*   **Controle de Execução**: Possibilidade de pausar ou cancelar a jornada de um contato específico dentro de um fluxo.
*   **Limpeza de Passos (Steps)**: O cancelamento de uma execução limpa tanto os passos futuros agendados (`FlowExecutionStep`) quanto os itens já enfileirados para disparo na `sendQueue`.
*   **Listagem de Execuções**: Endpoints para listar e filtrar execuções por fluxo e status.

---

### 4. Observabilidade e Monitoramento da Fila (Queue Admin)

Desenvolvi uma interface administrativa via API para monitoramento em tempo real do tráfego de mensagens.

*   **Consultas Especializadas**: Criado o `QueueAdminController` com filtros para itens pendentes, processados e falhos.
*   **Rastreabilidade por Contexto**: Endpoints para visualizar a fila de um contato específico ou de um fluxo inteiro.
*   **Paginação**: Suporte nativo a `take` e `skip` em todas as consultas administrativas para suportar grandes volumes de dados.

---

### 5. Ajustes de Arquitetura e Injeção de Dependências

Para suportar essas novas funcionalidades, realizei melhorias estruturais no backend NestJS.

*   **Sincronização de Módulos**: Registrei o `FlowsModule` no `AppModule`, tornando os endpoints de automação acessíveis globalmente.
*   **Gestão de Dependências**: Ajustei o `QueueModule` e o `FlowsModule` para compartilhar corretamente o `PrismaService` e instâncias de controle, evitando dependências circulares e erros de injeção.

---

### 6. Tecnologias e Padrões Implementados

*   **Prisma Transactions**: Uso de transações para garantir que o cancelamento de uma campanha e a limpeza da fila ocorram de forma atômica (tudo ou nada).
*   **GroupBy & Aggregations**: Otimização das consultas de status usando funções nativas do banco de dados para contagem de milhares de itens em milissegundos.
*   **RESTful Design**: Padronização dos endpoints de controle usando métodos `POST` para ações de estado e `GET` para consultas de monitoramento.

---

### 7. Resultado da Sprint 5

Ao final desta sprint, a plataforma atingiu um novo patamar de robustez operacional:

*   **Controle Total**: O administrador tem controle absoluto sobre o que está sendo enviado, podendo "puxar o freio de mão" de qualquer operação em segundos.
*   **Transparência**: É possível saber exatamente quantas mensagens faltam, quantas falharam e o porquê, sem olhar logs brutos.
*   **Fim dos Disparos Fantasmas**: Garantia técnica de que nenhum item de campanha pausada ou cancelada será disparado acidentalmente.

---

## Resumo Objetivo

A Sprint 5 entregou a **inteligência operacional e o controle de estados**. O sistema deixou de ser um "disparador cego" para se tornar um motor de automação consciente, capaz de reagir a comandos de pausa e cancelamento instantaneamente. Agora, a plataforma está pronta para ambientes de produção onde o controle de campanhas e a visibilidade da fila são requisitos inegociáveis.
