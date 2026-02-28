# Sprint 2 — Implementação de Campanhas e Lógica de Fila (Send Queue)

Nesta sprint, o foco foi a implementação da lógica central de disparos, permitindo a criação de campanhas, a seleção de listas de contatos, a renderização de templates personalizados e o agendamento de mensagens em uma fila de envio assíncrona.

---

### 1. Módulos de Contatos e Listas

Finalizei a implementação dos módulos de base para gestão de audiência:

*   **Contacts**: CRUD completo para gestão de contatos individuais.
*   **Lists**: Implementação de listas de contatos e a relação N:N que permite que um contato pertença a várias listas.
*   **Importação CSV**: Endpoint para importação em massa de contatos, criando automaticamente listas vinculadas.

---

### 2. Módulo de Campanhas

Criei o motor de campanhas (`CampaignsModule`), que serve como o orquestrador dos disparos.

*   **Persistência**: As campanhas são salvas no banco com status `DRAFT`.
*   **Configurações**: Suporte a `delayMinSeconds` e `delayMaxSeconds` para humanização dos disparos.
*   **Segmentação**: Vínculo obrigatório com uma `listId` para definir os destinatários.

---

### 3. Engine de Template (Placeholders)

Implementei um sistema de renderização de mensagens que permite personalizar o conteúdo para cada contato.

*   **Placeholders suportados**: `{{name}}` e `{{nome}}`.
*   **Flexibilidade**: A engine é case-insensitive e suporta espaços extras (ex: `{{  name  }}`).
*   **Fallback**: Caso o placeholder não seja reconhecido, o sistema mantém o texto original ou usa aliases definidos no service.
*   **Correção de Ambiente**: Ajuste no arquivo `requests.http` para escapar os placeholders e evitar conflitos com variáveis do IDE.

---

### 4. Gestão da Fila de Envio (Send Queue)

Desenvolvi o `QueueService`, responsável por gerenciar o ciclo de vida de cada mensagem individual.

*   **Enfileiramento em Massa (Bulk)**: Ao iniciar uma campanha, o sistema gera centenas de registros na `send_queue` de uma só vez usando `createMany`, otimizando a performance do banco.
*   **Agendamento Progressivo**: Cada mensagem recebe um `scheduledAt` calculado com um delay aleatório baseado nas regras da campanha, evitando bloqueios por disparos muito rápidos.
*   **Estados da Fila**: Implementação dos status `PENDING`, `PROCESSING`, `SENT` e `FAILED`.

---

### 5. Fluxo de "Início de Campanha"

O endpoint `POST /campaigns/:id/start` agora executa o seguinte fluxo:

1.  Valida se a campanha existe e se a lista tem contatos ativos.
2.  Muda o status da campanha para `RUNNING`.
3.  Percorre todos os membros da lista vinculada.
4.  Renderiza a mensagem final para cada contato (substituindo o nome).
5.  Calcula o horário de envio de cada mensagem (cronograma).
6.  Salva tudo na `send_queue`.

---

### 6. Sistema de Logs e Auditoria

Implementei o rastreamento completo de cada tentativa de envio:

*   **SendLog**: Sempre que um item da fila é processado (sucesso ou falha), um log é gerado com o status, o provedor utilizado, a mensagem final e o eventual erro retornado.
*   **Provider Mock**: Estrutura preparada para aceitar múltiplos provedores, iniciando com um `MOCK` para testes locais sem custo.

---

### 7. Tecnologias e Comandos Utilizados

*   **Prisma Transactions**: Uso de transações para garantir que o log seja gravado junto com a atualização do status da fila.
*   **Docker/Postgres**: Utilização intensiva para validação dos dados da fila via terminal.
*   **REST Client**: Configuração de scripts de teste automatizado para validar todo o fluxo de criação e disparo.

---

### 8. Resultado da Sprint 2

Ao final desta sprint, temos:

*   Capacidade de criar e gerenciar campanhas via API.
*   Motor de template funcional para personalização de mensagens.
*   Fila de envio populada automaticamente com agendamentos futuros.
*   Sistema preparado para a integração com o provedor real de WhatsApp na próxima etapa.

---

## Resumo Objetivo

A Sprint 2 entregou a **inteligência do sistema**. Saímos de um banco de dados vazio para um sistema capaz de segmentar contatos, preparar mensagens personalizadas e organizar uma fila de milhares de disparos com cronograma inteligente e auditoria completa.
