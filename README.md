# INVENTECH — Controle de Estoque

Sistema web de controle de estoque desenvolvido para a disciplina de Projeto Aplicado III do curso de Análise e Desenvolvimento de Sistemas do UniSENAI Florianópolis.

## Funcionalidades

- Cadastro e gerenciamento de produtos e fornecedores.
- Registro de entradas, saídas e estornos de estoque.
- Histórico de movimentações e exportação em CSV.
- Alertas de estoque baixo.
- Gerenciamento de usuários com perfis de administrador e operador.

## Tecnologias

- Frontend: React, JavaScript e Vite.
- Backend: Java 17, Spring Boot e Spring Security.
- Banco de dados: PostgreSQL (Supabase) e H2 para desenvolvimento.
- Documentação da API: Swagger.

## Como executar

Requisitos: JDK 17 ou superior e Node.js 22 ou 24 com npm.

### Backend

Na raiz do projeto, execute:

```bash
cd estoque-backend
chmod +x mvnw
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

No Windows, utilize `mvnw.cmd` no lugar de `./mvnw` e ignore o comando `chmod`.

O perfil `dev` utiliza um banco H2 em memória com dados de demonstração. Os dados são reiniciados ao encerrar a aplicação. As contas de teste locais estão documentadas em `estoque-backend/src/main/resources/dados-exemplo.sql`.

### Frontend

Em outro terminal, a partir da raiz do projeto:

```bash
cd estoque-frontend
npm install
npm run dev
```

- Aplicação: http://localhost:5173
- API: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui.html

### Banco PostgreSQL

Para utilizar o PostgreSQL, copie `estoque-backend/.env.example` para `estoque-backend/.env` e preencha as variáveis de conexão com os dados do seu ambiente. Execute o backend sem o perfil `dev`.

Não versione arquivos `.env` nem credenciais de acesso.

## Testes

Backend (na pasta `estoque-backend`):

```bash
./mvnw test
```

Frontend (na pasta `estoque-frontend`):

```bash
npm test
```

## Integrantes

Bianca de Paula, Iara Maia, João Marques, Lucas Paganella e Tyler Rossi.
