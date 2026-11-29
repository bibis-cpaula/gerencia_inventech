# Guia do Supabase — banco de dados do Inventech

Este guia explica, do zero, como o banco de dados do projeto funciona e como cada pessoa da equipe
liga o backend nele. Não é preciso ter usado Supabase antes.

---

## 1. O que é o Supabase

O **Supabase** é um serviço na nuvem que entrega um banco de dados **PostgreSQL** pronto, com um painel
web para ver e editar os dados. Na prática, para o nosso projeto:

- **Ninguém precisa instalar banco no computador.** O banco fica na internet e todos usam o mesmo.
- **Os dados são compartilhados.** O produto que um cadastra aparece para todos.
- **O plano gratuito é suficiente** para o projeto (500 MB de banco).

Como o sistema funciona:

```
 Navegador (React)  ──►  Backend (Spring Boot)  ──►  Supabase (PostgreSQL na nuvem)
 localhost:5173          localhost:8080               usuário + senha do arquivo .env
```

O frontend **não** conversa com o Supabase. Só o backend conecta no banco, usando os dados do arquivo
`estoque-backend/.env`.

---

## 2. Criar o projeto no Supabase (só UMA pessoa da equipe faz isto)

1. Acesse https://supabase.com e clique em **Start your project**. Entre com a conta do GitHub.
2. Se pedir, crie uma **Organization** (ex.: `Inventech`), plano **Free**.
3. Clique em **New project** e preencha:
   - **Name:** `inventech-estoque`
   - **Database Password:** clique em **Generate a password** e **guarde essa senha** num lugar seguro.
     Ela é a senha do banco e vai no `.env` de todo mundo.
   - **Region:** `South America (São Paulo)` (mais perto, então mais rápido).
4. Clique em **Create new project** e espere uns 2 minutos até o projeto ficar pronto.

### Convidar o resto da equipe

No painel: ícone da organização (canto superior esquerdo) → **Organization settings** → **Team** →
**Invite member** → informe o e-mail de cada pessoa. Assim todos conseguem ver as tabelas e os dados
pelo painel.

---

## 3. Pegar os dados de conexão

1. Abra o projeto no Supabase e clique no botão **Connect** (no topo da página).
2. Na aba **Connection String**, em **Method**, escolha **Session pooler**.
3. Vai aparecer algo assim:

   ```
   postgresql://postgres.abcdefghijklmnop:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres
                └──────── usuário ───────┘                └──────────────── servidor ─────────────┘
   ```

> **Por que "Session pooler"?** A opção "Direct connection" só funciona em redes com IPv6, e a maioria das
> redes (inclusive de empresa e faculdade) não tem. O "Transaction pooler" (porta 6543) dá erro com o
> Hibernate. O **Session pooler** (porta 5432) funciona em qualquer lugar.

---

## 4. Configurar o backend (CADA pessoa faz no seu computador)

1. Na pasta `estoque-backend`, copie o arquivo `.env.example` e renomeie a cópia para `.env`.
2. Preencha com os dados do passo 3:

   ```properties
   DB_URL=jdbc:postgresql://aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require
   DB_USER=postgres.abcdefghijklmnop
   DB_PASSWORD=a-senha-do-banco
   ```

   Como montar cada linha a partir da string do Supabase:

   | Linha | O que colocar |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://` + o **servidor** (tudo depois do `@`) + `?sslmode=require` |
   | `DB_USER` | o **usuário** (o trecho `postgres.xxxx` antes do `:`) |
   | `DB_PASSWORD` | a senha do banco (a que foi gerada no passo 2) |

3. Rode o backend normalmente (no Windows, troque `./mvnw` por `.\mvnw.cmd`):

   ```bash
   cd estoque-backend
   ./mvnw spring-boot:run
   ```

   Na **primeira vez**, o backend cria sozinho as tabelas `produto` e `movimentacao`
   (com o script `src/main/resources/schema-postgresql.sql`). Nas próximas vezes ele só confere que
   elas existem, sem apagar nada.

4. Abra http://localhost:8080/swagger-ui.html ou o frontend em http://localhost:5173 e cadastre um produto.
   Depois veja no Supabase: menu lateral → **Table Editor** → tabela `produto`.

> ⚠️ **Nunca coloque a senha no GitHub.** O arquivo `.env` já está no `.gitignore`, então o git ignora ele.
> Mande a senha para a equipe por mensagem privada, nunca num arquivo do projeto.

---

## 5. Usando o painel do Supabase no dia a dia

| Quero... | Onde |
|---|---|
| Ver e editar os dados das tabelas | **Table Editor** |
| Rodar um comando SQL (ex.: `select * from movimentacao`) | **SQL Editor** |
| Criar as tabelas na mão (opcional) | **SQL Editor** → colar o conteúdo de `database/estoque_db.sql` → **Run** |
| Trocar a senha do banco | **Project Settings** → **Database** → **Reset database password** |
| Ver os dados de conexão de novo | botão **Connect** |

### Sobre o aviso "RLS" (Row Level Security)

O script do banco **ativa o RLS** nas duas tabelas. Isso impede que alguém leia ou altere o estoque
pela API pública que o Supabase cria automaticamente. O nosso backend conecta como dono das tabelas
e **não é afetado**. Se o painel mostrar "RLS enabled, no policies", está certo assim.

### Mudar a estrutura do banco (ex.: tabela `fornecedor`)

Altere **os dois** arquivos, que devem ficar iguais:

- `database/estoque_db.sql`
- `estoque-backend/src/main/resources/schema-postgresql.sql`

Se só um deles for alterado, o teste `BancoDeDadosTest` (do `./mvnw test`) falha e mostra a diferença.

Use sempre `CREATE TABLE IF NOT EXISTS`, porque o script roda toda vez que o backend inicia.
Para mudar uma tabela que já existe (adicionar coluna, por exemplo), rode o `ALTER TABLE` no **SQL Editor**
do Supabase e atualize os dois arquivos para quem criar o banco do zero.

---

## 6. Rodar sem Supabase (offline)

Para testar sem internet ou sem o `.env`, use o perfil `dev`. Ele usa um banco em memória
com produtos de exemplo, e os dados somem ao desligar:

```bash
./mvnw spring-boot:run "-Dspring-boot.run.profiles=dev"
```

Os testes automáticos (`./mvnw test`) também usam banco em memória e **nunca** mexem no Supabase.

---

## 7. Problemas comuns

| Mensagem de erro | Causa e solução |
|---|---|
| `Could not resolve placeholder 'DB_URL'` | O arquivo `.env` não existe ou não está na pasta `estoque-backend`. Rode o `mvnw` de dentro dessa pasta. |
| `password authentication failed for user ...` | Senha ou usuário errados. Confira se o `DB_USER` tem o `.xxxx` do projeto (ex.: `postgres.abcdefghijklmnop`, não só `postgres`). |
| `UnknownHostException` ou `Network is unreachable` | Provavelmente está usando a "Direct connection". Troque pelo **Session pooler** (passo 3). |
| `prepared statement "S_1" already exists` | Está usando a porta **6543** (Transaction pooler). Use a porta **5432** (Session pooler). |
| `Connection timed out` / `Connection refused` | A rede está bloqueando a porta 5432 (comum em rede de empresa). Teste em outra rede ou pelo celular roteado. |
| `Tenant or user not found` | O projeto está **pausado**. No plano gratuito, o Supabase pausa o projeto depois de 7 dias sem uso. Abra o painel e clique em **Restore project**. |
| `remaining connection slots are reserved` / `too many clients` | Muita gente conectada ao mesmo tempo. Feche backends esquecidos rodando. O backend já usa no máximo 5 conexões. |
