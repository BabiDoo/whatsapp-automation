# Sprint 3 — Workers, Engine de Disparo e Abstração de Provedores

Nesta sprint, o foco foi transformar o sistema de um banco de dados estático em um motor de execução automatizado. Implementei a arquitetura de workers para processamento em segundo plano, criei a abstração de provedores de WhatsApp e estabeleci uma lógica robusta de retentativas (retry) e auditoria de disparos.

---

### 1. Arquitetura de Workers (Background Jobs)

Criei o `WorkersModule` e o `SendPendingMessagesWorker` para gerenciar a execução automática da fila em segundo plano.

*   **Processamento Autônomo**: O worker realiza um "tick" a cada 1 segundo (ajustável) para buscar mensagens com `scheduledAt` vencido.
*   **Claim Atômico**: Utilizei transações no `QueueService` (`claimDuePending`) para garantir que uma mensagem seja marcada como `PROCESSING` no exato momento em que é capturada, evitando que múltiplos workers processem o mesmo item em ambientes escaláveis.
*   **Isolamento de Erros**: Cada item da fila é processado individualmente; se um falha, o worker continua para o próximo, garantindo a continuidade da operação.

---

### 2. Motor de Disparo (Dispatch Service)

Desenvolvi o `DispatchService` como o orquestrador central do envio de mensagens.

*   **Desacoplamento**: O dispatch não depende da lógica de campanhas ou fluxos; ele apenas recebe um item da fila, identifica o provedor necessário e executa o disparo.
*   **Auditoria Automática**: O serviço é responsável por gravar automaticamente na tabela `SendLog` o resultado de cada tentativa (Sucesso ou Falha), capturando o tempo de resposta e os IDs retornados pelo provedor.

---

### 3. Abstração de Provedores (WhatsApp Providers)

Implementei uma camada de abstração para suportar múltiplos gateways de envio, facilitando a troca ou adição de novos provedores no futuro.

*   **Interface Unificada**: Criei a interface `IWhatsAppProvider` que define o contrato padrão para envio de textos, mídias e consulta de status.
*   **Mock Provider**: Desenvolvi um provedor de simulação (`MockWhatsAppProvider`) que permite testar todo o fluxo de disparo localmente, simulando latência e gerando IDs fictícios sem custos reais.
*   **Extensibilidade**: A estrutura está preparada para integrar facilmente APIs como Evolution API, Twilio ou WPPConnect via configuração simples.

---

### 4. Sistema de Retentativas e Backoff (Retry Engine)

Implementei uma lógica de resiliência para lidar com instabilidades de rede ou falhas temporárias nos provedores.

*   **Max Attempts**: Cada mensagem tem um limite de 3 tentativas por padrão.
*   **Exponential Backoff**: Caso o envio falhe, a mensagem retorna para o status `PENDING` com um novo agendamento calculado proporcionalmente (Ex: 1min -> 5min -> 15min).
*   **Rastreio de Erro**: O campo `lastError` na fila é atualizado com o log detalhado do erro, permitindo depuração rápida via dashboard ou banco de dados.

---

### 5. Ciclo de Vida do Item da Fila

O fluxo de processamento foi padronizado no seguinte ciclo de estados:

1.  **PENDING**: Aguardando o horário agendado.
2.  **PROCESSING**: Capturado pelo worker (lock atômico).
3.  **SENT / FAILED**: Resultado final após interação com o provedor.
4.  **RETRY (PENDING)**: Em caso de falha temporária, reinicia o ciclo com delay adicional.

---

### 6. Tecnologias e Padrões Implementados

*   **Prisma Client Extensions**: Uso intensivo de `include` e `select` para otimizar a carga de dados de contatos e campanhas durante o envio.
*   **OnModuleInit / OnModuleDestroy**: Gerenciamento correto do ciclo de vida do Worker no NestJS para evitar vazamento de memória ou timers órfãos durante o reload da aplicação.
*   **Error Mapping**: Tratamento de exceções específicas de provedores para decidir entre falha definitiva ou retentativa.

---

### 7. Resultado da Sprint 3

Ao final desta sprint, o sistema atingiu o seguinte nível de maturidade:

*   **Automação Total**: Não é mais necessário rodar scripts manuais para disparar mensagens; o worker faz isso sozinho.
*   **Resiliência**: O sistema sobrevive a falhas de provedores, reagendando mensagens automaticamente.
*   **Rastreabilidade**: Cada tentativa de envio deixa um rastro digital (ID do provedor + Log de Erro).
*   **Multi-Provedor**: A aplicação está pronta para usar qualquer API de WhatsApp com esforço mínimo de codificação.

---

## Resumo Objetivo

A Sprint 3 entregou a **execução e resiliência do projeto**. Saímos de um sistema que apenas "planejava" envios para uma plataforma robusta que **executa e monitora milhares de disparos em segundo plano**, garantindo que as mensagens cheguem ao destino mesmo sob instabilidades e permitindo uma escalabilidade horizontal segura.
