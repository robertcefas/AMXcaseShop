# AMXcaseShop

Sistema de e-commerce para venda de capas, películas, acessórios e celulares, integrado com **acompanhamento completo de estoque** (variações por modelo/cor, controle de SKU/IMEI, estoque mínimo, alertas e histórico de movimentações) e módulo de **assistência técnica**.

## Stack Tecnológica

- **Banco de Dados:** MySQL 8.0 + Flyway
- **Backend:** Java 17 + Spring Boot 3 (Web, Data JPA, Security + JWT, Validation, OpenAPI/Swagger)
- **Frontend:** Angular 18+ (Standalone Components, SCSS)
- **Infraestrutura:** Docker e Docker Compose

## Estrutura do Projeto

```text
AMXcaseShop/
├── docker-compose.yml
├── database/
│   ├── init/01-create-database.sql
│   └── seed/produtos-ficticios.sql
├── backend/                     # Spring Boot (Java 17, Maven)
│   └── src/main/java/br/com/amxcase/
│       ├── config/              # CORS, Security, OpenAPI
│       ├── security/            # JWT Service & Filter
│       ├── catalogo/            # Categorias e Produtos
│       ├── estoque/             # Variações, Movimentações e Alertas
│       ├── carrinho/            # Carrinho de Compras
│       ├── pedido/              # Pedidos, Frete, Pagamento e Cupom
│       ├── assistencia/         # Serviços e Solicitações Técnicas
│       ├── cliente/             # Clientes, Endereços e Auth
│       └── shared/              # Exceções e Utilitários
└── frontend/                    # Angular 18+ (Standalone Components)
    └── src/app/
        ├── core/                # Services, Interceptors, Guards, Models
        ├── shared/              # Header, Footer, Cards, Pipes
        ├── styles/              # Tokens, Tipografia, Botões
        └── pages/               # Home, Categorias, Promoções, Estoque Admin, etc.
```

## Fluxo Git (GitFlow Simplificado)

- `main`: código estável e pronto para produção.
- `develop`: branch principal de integração do desenvolvimento.
- `feat/<nome>`: branches de funcionalidade criadas a partir da `develop` (ex.: `feat/estoque`, `feat/catalogo`, `feat/checkout`).
- `fix/<nome>`: branches de correção.

## Contatos Dinâmicos da Loja

O número de WhatsApp e o link do Instagram ficam armazenados na tabela `configuracao_loja` (migration `V4__configuracao_loja.sql`) e expostos via `GET /api/configuracoes/contato` e `PUT /api/admin/configuracoes/contato`, permitindo alteração sem precisar recompilar o sistema (com fallback em `frontend/src/environments/environment.ts`).

## Principais Endpoints do Backend (Swagger em `/swagger-ui.html`)

- **Autenticação e Cliente:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/clientes/me`, `GET/POST/DELETE /api/clientes/me/enderecos`
- **Catálogo:** `GET /api/categorias`, `GET /api/produtos` (`?categoria=&q=&ordem=`), `GET /api/produtos/promocoes`, `GET /api/produtos/{id}` (+ CRUD `/api/admin/categorias` e `/api/admin/produtos`)
- **Estoque (`ADMIN`):** `GET /api/estoque`, `GET /api/estoque/alertas`, `GET /api/estoque/movimentacoes`, `POST/PUT /api/estoque/variacoes`, `POST /api/estoque/movimentacoes`
- **Carrinho e Pedidos:** `GET /api/carrinho`, `GET/POST/PUT/DELETE /api/carrinho/itens`, `POST /api/carrinho/cupom`, `POST /api/frete/calcular`, `POST /api/pedidos` (baixa automática no estoque), `POST /api/pedidos/{id}/cancelar` (devolução ao estoque)
- **Assistência Técnica:** `GET /api/servicos`, `POST /api/assistencia/solicitacoes` (+ gestão `/api/admin/servicos` e `/api/admin/assistencia/solicitacoes`)

## Como Executar (após implementação dos módulos)

### Com Docker Compose
```bash
docker compose up --build
```

### Localmente (Desenvolvimento)
1. Subir apenas o MySQL: `docker compose up -d mysql`
2. Backend: `cd backend && mvn spring-boot:run`
3. Frontend: `cd frontend && npm install && npm start`
