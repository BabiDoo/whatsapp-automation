## Sprint 1 — Estruturação inicial do backend

Nesta sprint, montei a base do projeto **`whatsapp-automation`**, preparando o ambiente de desenvolvimento, a estrutura inicial do backend em **NestJS**, a integração com **PostgreSQL** via **Prisma**, e os primeiros módulos da aplicação.

### 1. Criação do projeto NestJS

Primeiro, instalei globalmente a CLI do NestJS e criei o projeto base:

```bash
npm i -g @nestjs/cli
nest new whatsapp-automation
cd whatsapp-automation
```

Com isso, gerei a estrutura inicial da aplicação backend.

---

### 2. Instalação das dependências principais

Em seguida, instalei as bibliotecas necessárias para a stack do projeto:

```bash
npm install @prisma/client @nestjs/config class-validator class-transformer csv-parse pg pg-boss dotenv
npm install -D prisma @types/multer
```

#### Finalidade das principais dependências

* **@prisma/client / prisma**: ORM e ferramentas de migração
* **@nestjs/config**: carregamento de variáveis de ambiente
* **class-validator / class-transformer**: validação de DTOs
* **csv-parse**: leitura de arquivos CSV
* **pg**: driver do PostgreSQL
* **pg-boss**: fila assíncrona para processamento futuro
* **dotenv**: suporte a variáveis de ambiente
* **@types/multer**: tipagem para upload de arquivos

---

### 3. Inicialização do Prisma

Depois, inicializei o Prisma no projeto:

```bash
npx prisma init
```

Esse comando gerou a pasta `prisma/` e os arquivos iniciais de configuração do ORM.

---

### 4. Subida do banco PostgreSQL com Docker

Configurei o banco de dados PostgreSQL em um arquivo `docker-compose.yml` para rodar localmente em container.

A ideia foi deixar o ambiente padronizado e fácil de subir sempre que necessário.

Depois disso, subi o banco com Docker para permitir a conexão da aplicação com o PostgreSQL.

---

### 5. Configuração das variáveis de ambiente

Configurei o arquivo `.env` com as variáveis principais da aplicação:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/whatsapp_automation?schema=public"
PORT=3000
NODE_ENV=development
```

Essas variáveis foram usadas para:

* conexão com o banco PostgreSQL
* definição da porta da API
* ambiente de execução

---

### 6. Modelagem inicial do banco com Prisma

Depois disso, criei o `schema.prisma` com a estrutura inicial do banco, modelando as entidades principais do sistema.

Após definir o schema, rodei os comandos do Prisma para validar, formatar, gerar migration e gerar o client:

```bash
npx prisma format
npx prisma validate
npx prisma migrate dev --name init
npx prisma generate
```

#### Resultado dessa etapa

* schema validado
* migration inicial criada
* banco sincronizado
* Prisma Client gerado para uso nos services do NestJS

---

### 7. Criação da estrutura modular do NestJS

Com o banco pronto, comecei a estruturar a aplicação em módulos, seguindo a organização por domínio.

Exemplos:

```bash
nest g module common/database
nest g module modules/health
```

Também criei controllers e services iniciais para começar a organizar as responsabilidades da aplicação:

```bash
nest g controller modules/health
nest g service modules/health
```

---

### 8. Organização da base da aplicação

Ao longo da sprint, a estrutura inicial ficou preparada para sustentar os próximos módulos do sistema, como:

* contacts
* lists
* campaigns
* flows
* queue
* workers

Além disso, deixei a arquitetura preparada para:

* uso de DTOs
* validação de entrada
* integração com banco
* processamento assíncrono futuro

---

### 9. Resultado da Sprint 1

Ao final da Sprint 1, ficaram concluídos:

* criação do projeto backend com NestJS
* instalação e configuração das dependências principais
* inicialização do Prisma
* configuração do PostgreSQL com Docker
* configuração do `.env`
* modelagem inicial do banco
* criação da migration inicial
* geração do Prisma Client
* criação da base modular do projeto
* criação dos primeiros módulos, controllers e services

---

## Resumo objetivo

A Sprint 1 foi dedicada à **fundação técnica do projeto**.
O foco não foi ainda implementar automações ou disparos, mas sim deixar pronta uma base sólida com:

* **NestJS estruturado**
* **PostgreSQL funcionando**
* **Prisma configurado**
* **ambiente preparado para evolução dos módulos**
* **arquitetura pronta para campanhas, fluxos e filas assíncronas**