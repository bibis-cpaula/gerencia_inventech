### Inventech — Sistema de Controle de Estoque

O Inventech é um sistema web desenvolvido para realizar o controle de estoque da empresa **DDA Metalúrgica**.

Projeto desenvolvido para a disciplina de Projeto Aplicado III, do curso de Análise e Desenvolvimento de Sistemas — UniSENAI Florianópolis.

**Integrantes:** Bianca de Paula, Iara Maia, João Marques, Lucas Paganella e Tyler Rossi.

### Tecnologias utilizadas

| Parte | Tecnologia |
|---|---|
| Frontend | React, JavaScript e Vite |
| Backend | Java 17 e Spring Boot 3 |
| Banco de dados | Supabase |
| Documentação da API | Swagger |


### Estrutura do projeto

```text
inventech/
├── .github/workflows/
│   └── ci.yml
├── inventech.code-workspace
├── docs/
│   └── SUPABASE.md
├── database/
│   └── estoque_db.sql
├── estoque-backend/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── src/main/java/br/com/inventech/estoque/
│       ├── model/
│       ├── repository/
│       ├── service/
│       ├── controller/
│       ├── dto/
│       ├── exception/
│       └── config/
└── estoque-frontend/
    └── src/
        ├── pages/
        ├── components/
        ├── api.js
        └── styles.css
```

O projeto está dividido em duas partes principais: backend, responsável pelas regras e comunicação com o banco de dados, e frontend, responsável pelas telas do sistema.

### Como rodar no seu computador (passo a passo)

Na primeira vez, siga todos os passos. Nas próximas, basta fazer os passos 4 e 5.

Os comandos são para o **PowerShell** ou o **Prompt de Comando** do Windows. No Mac, no Linux ou no Git Bash,
troque `.\mvnw.cmd` por `./mvnw` e `copy` por `cp`.

#### 1. Instale os programas

| Programa | Versão | Onde baixar | Como conferir no terminal |
|---|---|---|---|
| Java (JDK) | 17 ou superior | [adoptium.net](https://adoptium.net) | `java -version` |
| Node.js | 20 ou superior (de preferência a versão LTS) | [nodejs.org](https://nodejs.org) | `node -v` |
| Git | qualquer versão recente | [git-scm.com](https://git-scm.com) | `git --version` |

- O **Maven não precisa ser instalado**: o backend vem com o Maven Wrapper (`mvnw`), que baixa a versão certa sozinho.
- Depois de instalar, **feche e abra o terminal de novo**, senão ele não enxerga os programas novos.
- Recomendado: usar o VS Code e abrir o arquivo `inventech.code-workspace`
  (**Arquivo > Abrir Workspace a partir do Arquivo...**).

#### 2. Baixe o projeto

O repositório é **privado**: antes de tudo, peça ao dono (a conta `Ispikee` no GitHub) para te adicionar como
colaborador e aceite o convite que chega por e-mail. Depois:

```bash
git clone https://github.com/Ispikee/inventech-estoque.git
cd inventech-estoque
```

Na primeira vez, o Git pede para você entrar na sua conta do GitHub. Use o `git clone`, e não o botão
**Download ZIP**: a pasta do ZIP não fica ligada ao repositório, então não dá para enviar as suas alterações depois.

#### 3. Configure o banco de dados (Supabase)

O banco da equipe fica na nuvem, no Supabase, então não é preciso instalar banco nenhum. O backend se conecta a ele
usando o arquivo `estoque-backend/.env`, que contém a senha e por isso **não vai para o GitHub**.

1. Peça ao Lucas, **por mensagem privada**, as 3 linhas do `.env` (`DB_URL`, `DB_USER` e `DB_PASSWORD`).
2. Crie o seu `.env` a partir do modelo:

   ```bash
   cd estoque-backend
   copy .env.example .env
   ```

3. Abra o `.env` no VS Code, troque as linhas `DB_URL`, `DB_USER` e `DB_PASSWORD` pelas que você recebeu e salve.
   O arquivo deve ficar assim (com a senha de verdade no lugar dos `xxxx`):

   ```properties
   DB_URL=jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require
   DB_USER=postgres.cvewceaifdvzvgflrnbp
   DB_PASSWORD=xxxxxxxxxxxxx

   ADMIN_NOME=
   ADMIN_EMAIL=
   ADMIN_SENHA=
   ```

   - A senha vai **sem aspas e sem colchetes**, do jeito que você recebeu.
   - Deixe as linhas `ADMIN_` **em branco**. Elas só servem para criar o primeiro administrador num banco vazio, e o
     banco da equipe já tem os usuários (veja o passo 6).

> ⚠️ A `DB_PASSWORD` é a senha do **banco inteiro**: quem tem ela pode ler, alterar e apagar todos os dados. Nunca
> coloque essa senha em outro arquivo do projeto nem a mande no grupo. Ela é diferente das senhas de login do sistema
> (passo 6), que podem ser compartilhadas com a equipe. O passo a passo completo do Supabase (onde achar os dados de
> conexão, como convidar alguém para o painel) está em **[docs/SUPABASE.md](docs/SUPABASE.md)**.

Ainda sem o `.env`? Dá para rodar tudo com o banco de teste (veja o passo 4).

#### 4. Rode o backend (terminal 1)

Na pasta do projeto:

```bash
cd estoque-backend
.\mvnw.cmd spring-boot:run
```

- Na primeira vez, ele baixa o Maven e as bibliotecas do projeto. Isso pode levar alguns minutos.
- O backend está pronto quando aparecer a linha `Started EstoqueApplication`. **Deixe esse terminal aberto**:
  fechar o terminal desliga o backend.
- Para conferir, abra http://localhost:8080/produtos no navegador. Deve aparecer
  `{"status":401,"mensagem":"Faça login para continuar",...}`: é o certo, porque a API só responde para quem fez
  login. Se a página não abrir, o backend não está rodando.
- A documentação da API (Swagger), onde dá para testar cada rota, fica em http://localhost:8080/swagger-ui.html.

**Banco de teste (sem Supabase):** para rodar sem internet, sem o `.env` ou sem mexer nos dados da equipe, use:

```bash
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

Esse modo usa um banco em memória que já vem com produtos, fornecedores e movimentações de exemplo, além de
**usuários de teste próprios** (veja o passo 6). Os dados somem quando o backend é desligado.

#### 5. Rode o frontend (terminal 2)

Abra **outro** terminal na pasta do projeto:

```bash
cd estoque-frontend
npm install
npm run dev
```

- O `npm install` só é necessário na primeira vez e quando o `package.json` mudar (por exemplo, depois de um `git pull`).
- Abra **http://localhost:5173** no navegador e deixe esse terminal aberto também.
- Para desligar o backend ou o frontend, aperte **Ctrl + C** no terminal dele.

Pelo VS Code, esses comandos também estão em **Terminal > Executar Tarefa...** (com o `inventech.code-workspace` aberto).

#### 6. Entre no sistema (logins de teste)

Ao abrir http://localhost:5173 aparece a tela de login. Os usuários dependem de qual banco o backend está usando:

**Com o Supabase** (`.\mvnw.cmd spring-boot:run`): estes usuários estão salvos no banco da equipe e servem para todos.

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@estoque.com` | `admin1234` |
| Operador | `operador@estoque.com` | `operador1234` |

**Com o banco de teste** (perfil `dev`): estes usuários são criados toda vez que o backend inicia e somem ao desligar.

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@inventech.dev` | `admin123` |
| Operador | `operador@inventech.dev` | `operador123` |

> Os logins de um banco **não funcionam no outro**. Se aparecer "E-mail ou senha inválidos", confira se você está
> usando a tabela certa para o modo em que o backend foi iniciado.

**O que cada perfil pode fazer:**

| Funcionalidade | Administrador | Operador |
|---|---|---|
| Consultar estoque, fornecedores, alertas e histórico | Sim | Sim |
| Registrar entradas e saídas | Sim | Sim |
| Cadastrar, editar e excluir produtos | Sim | Não |
| Gerenciar fornecedores | Sim | Não |
| Estornar movimentações | Sim | Não |
| Gerenciar usuários | Sim | Não |

Para testar as permissões, entre com o operador: os cartões **Fornecedores** e **Usuários** não aparecem na tela
inicial, e os botões de cadastro e edição ficam escondidos.

**Como funcionam as credenciais:**

- Existem **dois tipos de senha** no projeto, e eles não se misturam:
  - **Senha do banco** (`DB_PASSWORD`, no `.env`): é usada pelo backend para se conectar ao Supabase. É secreta, só
    por mensagem privada (passo 3).
  - **Senhas de login** (as tabelas acima): servem para entrar nas telas do sistema. São de teste e podem ser
    compartilhadas com a equipe.
- Os usuários ficam na tabela `usuario` do Supabase (**Table Editor > usuario**). A coluna `senha_hash` não mostra
  a senha, e sim um código que começa com `$2a$10$`: o sistema guarda só o hash (BCrypt), e não dá para descobrir a
  senha olhando para ele. **Não edite essa coluna pelo painel**: a senha deixa de funcionar.
- **Novos usuários** são cadastrados pelo sistema: entre como administrador, vá em **Usuários > + Novo Usuário**,
  escolha o perfil e defina uma senha de 8 a 72 caracteres. Na lista de usuários, **Visualizar** abre a opção
  **Redefinir senha**, e **Desativar** bloqueia um acesso sem apagar o usuário. Não crie usuários pelo painel do
  Supabase, porque a senha precisa ser salva como hash.
- **Se o banco for recriado do zero** (sem nenhum usuário), o primeiro administrador é criado pelo `.env`: preencha
  `ADMIN_NOME`, `ADMIN_EMAIL` e `ADMIN_SENHA` (mínimo de 8 caracteres) e inicie o backend. Deve aparecer a linha
  `Primeiro administrador criado` no terminal. Depois disso, essas linhas podem voltar a ficar em branco: com o banco
  já tendo usuários, elas são ignoradas.

#### 7. Teste o sistema pelas telas

Com o backend e o frontend rodando, entre como **administrador** (passo 6) e siga este roteiro para conferir se está
tudo funcionando:

1. **Tela inicial:** depois do login, aparecem os cartões **Produtos**, **Movimentar Estoque**, **Histórico**,
   **Alertas de Estoque**, **Fornecedores** e **Usuários**. Se aparecer "Não foi possível conectar à API", o backend
   não está rodando (volte ao passo 4).
2. **Cadastro:** em **Produtos > + Novo Produto**, preencha o código, o nome, a quantidade inicial (ex.: 10) e o
   estoque mínimo (ex.: 5) e clique em **Cadastrar produto**. A página do produto novo se abre.
3. **Entrada:** em **Movimentar Estoque**, escolha o produto, marque **Entrada**, informe 5 e clique em
   **Registrar movimentação**. Deve aparecer a mensagem verde com o estoque atual (15).
4. **Saída maior que o estoque:** marque **Saída** e informe 100. O botão fica desativado e aparece o aviso de que a
   saída é maior que o estoque disponível: o estoque nunca fica negativo.
5. **Estoque baixo:** registre uma saída de 10, que deixa o produto no mínimo (5). Na lista de **Produtos** ele aparece
   como **Estoque baixo**, e a tela inicial mostra um alerta.
6. **Histórico:** as movimentações aparecem da mais recente para a mais antiga. Teste os filtros e o botão
   **Exportar CSV** (o arquivo abre no Excel).
7. **No Supabase** (se você tiver acesso ao painel): em **Table Editor**, os dados aparecem nas tabelas `produto` e
   `movimentacao`.

> ⚠️ Com o Supabase, os dados são **os mesmos para toda a equipe**, e as movimentações **não podem ser apagadas**
> pelo sistema: o histórico é permanente, e um produto com movimentações não pode ser excluído. Para testar à vontade,
> use o banco de teste (perfil `dev`, no passo 4).

#### 8. Rode os testes automáticos

```bash
cd estoque-backend
.\mvnw.cmd test
```

Deve terminar com `BUILD SUCCESS` e `Failures: 0, Errors: 0`. As linhas de `WARNING` que aparecem no meio são avisos
do Java e podem ser ignoradas. Esses testes usam um banco em memória e **nunca mexem no Supabase**, então podem ser
rodados à vontade.

```bash
cd estoque-frontend
npm test
```

Todos os testes devem aparecer como `passed`.

Os mesmos testes rodam sozinhos no GitHub em todo pull request e a cada push na `main` (aba **Actions** do
repositório). Se algum falhar, o commit fica marcado com um X vermelho.

#### Problemas comuns

| Problema | Solução |
|---|---|
| `git clone` dá `Repository not found` | O repositório é privado: confira se você aceitou o convite de colaborador e se entrou com a conta certa do GitHub. |
| `java`, `node` ou `git` "não é reconhecido como um comando" | O programa não foi instalado, ou o terminal foi aberto antes da instalação. Instale (passo 1) e abra um terminal novo. |
| `JAVA_HOME is set to an invalid directory` ou erro de versão do Java | A variável de ambiente `JAVA_HOME` aponta para um Java antigo ou apagado. Corrija para a pasta do JDK 17+ ou apague a variável. |
| No PowerShell, o `npm` dá "a execução de scripts foi desabilitada neste sistema" | Rode os comandos do npm no **Prompt de Comando** (cmd) ou libere uma vez com `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| `Port 8080 was already in use` | Já tem um backend rodando, talvez em outro terminal. Feche-o com Ctrl + C. |
| O frontend abriu em http://localhost:5174, e não na 5173 | A porta 5173 está ocupada por outro frontend. Feche-o e rode de novo: a API só aceita chamadas da porta 5173. |
| "Não foi possível conectar à API" nas telas | O backend não está rodando ou parou com erro. Veja a mensagem no terminal 1. |
| `Could not resolve placeholder 'DB_URL'` | Falta o arquivo `.env`, ou ele não está na pasta `estoque-backend` (passo 3). |
| "E-mail ou senha inválidos" no login | Confira se está usando os logins do banco certo: os do Supabase só funcionam sem o perfil `dev`, e os `@inventech.dev` só com ele (passo 6). Se o usuário foi desativado, um administrador precisa reativá-lo em **Usuários**. |
| "Seu perfil não tem permissão para esta operação" | Você entrou como operador. Cadastros, fornecedores, estornos e usuários são só para o administrador. |
| No terminal do backend: `Nenhum usuário cadastrado. Para criar o primeiro administrador...` | O banco está sem usuários. Preencha `ADMIN_EMAIL` e `ADMIN_SENHA` no `.env` e reinicie o backend (passo 6, "Se o banco for recriado do zero"). |
| `password authentication failed` ou `Tenant or user not found` | Senha ou usuário errados no `.env`, ou o projeto do Supabase foi pausado por falta de uso. Veja [docs/SUPABASE.md](docs/SUPABASE.md#7-problemas-comuns). |
| O frontend dá erro depois de um `git pull` | Rode `npm install` de novo na pasta `estoque-frontend`. |

### Telas do sistema

O sistema possui as seguintes telas:

| Tela | Rota |
|---|---|
| Menu inicial | `#/` |
| Lista de produtos | `#/produtos` |
| Detalhes do produto | `#/produtos/:id` |
| Cadastro de produto | `#/produtos/novo` |
| Edição de produto | `#/produtos/:id/editar` |
| Movimentação de estoque | `#/movimentar` |
| Histórico de movimentações | `#/historico` |

### GitHub

O projeto está disponível no repositório:

`github.com/Ispikee/inventech-estoque`

Para enviar as alterações ao GitHub, utilize os comandos (o `git pull` antes evita conflito com as
mudanças dos colegas):

```bash
git pull
git add .
git commit -m "Atualização do projeto Inventech"
git push
```
