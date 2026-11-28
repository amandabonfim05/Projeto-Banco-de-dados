# Knoot — Grafo de Conhecimento

> Plataforma para criar ideias, ligá-las entre si e visualizar tudo como um grafo interativo, além de montar trilhas de estudo (*roadmaps*). Projeto full-stack da disciplina de Banco de Dados, com boa parte da regra de negócio no próprio PostgreSQL.

![Java](https://img.shields.io/badge/Java_21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_3-6DB33F?style=flat&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

## Funcionalidades

- **Ideias** com tipo, nível de dificuldade e tags por categoria.
- **Conexões** tipadas entre ideias, exibidas como um grafo interativo com React Flow.
- **Roadmaps:** trilhas ordenadas de ideias, com opção de visibilidade pública ou privada.
- **Busca textual** por título e conteúdo.
- **Autenticação** com JWT (Spring Security).

## Destaques do banco de dados

O banco ([`BD/knoot_bd.sql`](BD/knoot_bd.sql), cerca de 600 linhas) foi o foco do projeto:

- **Modelagem** com tipos `ENUM`, chaves estrangeiras, tabela associativa (`idea_tags`) e índices nas consultas mais frequentes.
- **Busca textual acelerada:** buscas com `ILIKE '%termo%'` usam índices GIN da extensão `pg_trgm` em título e conteúdo, em vez de varrer a tabela inteira.
- **11 procedures** (`sp_register_user`, `sp_connect_ideas`, `sp_search_ideas`, `sp_transfer_ideas`, `sp_user_report`, entre outras) que concentram as operações principais.
- **Triggers de regra de negócio:**
  - auditoria automática de inserções, alterações e exclusões em `audit_log`;
  - estatísticas por usuário (`user_stats`) atualizadas a cada nova ideia ou conexão;
  - bloqueio de conexões duplicadas em sentido inverso;
  - bloqueio da exclusão de usuários que ainda têm roadmaps públicos;
  - `updated_at` mantido pelo próprio banco.

## Arquitetura

```
React + TypeScript (Vite, Tailwind, React Flow, Zustand)
        │  REST + JWT
        ▼
Spring Boot 3 (Web, Security, Data JPA, Validation)
        │  JPA / Hibernate
        ▼
PostgreSQL (procedures, triggers, pg_trgm)
```

No back-end, o código segue a divisão em camadas: `controller`, `dto`, `model`, `repository`, além de um `GlobalExceptionHandler` com exceções de domínio (`BadRequest`, `Conflict` e `ResourceNotFound`).

## Rodando localmente

Pré-requisitos: Java 21, Maven, Node 20+ e PostgreSQL.

```bash
# 1. Banco
createdb knoot
psql -d knoot -f BD/knoot_bd.sql

# 2. API (http://localhost:8080)
cd knoot_backend
export DATABASE_URL=jdbc:postgresql://localhost:5432/knoot DB_USER=postgres DB_PASSWORD=sua_senha JWT_SECRET=um_segredo_longo
mvn spring-boot:run

# 3. Front-end (http://localhost:5173)
cd knoot_frontend
npm install
npm run dev
```

---

## 🇺🇸 English

**Knoot is a knowledge-graph platform.** Users create ideas, link them with typed connections, explore them as an interactive graph (React Flow), and organize them into learning roadmaps. I built it as a full-stack project for a Database Systems course.

The main focus was the database. The PostgreSQL schema (~600 lines) uses enum types, GIN trigram indexes (`pg_trgm`) to speed up substring search, 11 stored procedures for the core operations, and triggers for audit logging, per-user statistics, preventing duplicate reverse connections, and blocking the deletion of users who still have public roadmaps. The REST API is written in Spring Boot 3 / Java 21 (Spring Security + JWT, Data JPA). The front-end uses React 19, TypeScript, Tailwind and Zustand.

---

Desenvolvido por **[Amanda Bonfim](https://github.com/amandabonfim05)**
