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

## Como Executar (VS Code)

**Pré-requisitos:** Docker Desktop, Java 17 + Maven e Node.js 20+.

Abra a pasta `AMXcaseShop` no VS Code e use três terminais (`Terminal › New Terminal`):

1. **Banco de dados (MySQL 8)**
   ```bash
   docker compose up -d mysql
   ```
2. **Backend (Spring Boot)**. Na primeira execução, o Flyway cria as tabelas (V1–V4) e carrega os dados da loja (V5).
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. **Frontend (Angular)**. O `npm start` usa o `proxy.conf.json`, que encaminha `/api` para o backend.
   ```bash
   cd frontend
   npm install && npm start
   ```

### URLs

| O quê | Endereço |
|---|---|
| Loja (frontend) | http://localhost:4200 |
| Painel de estoque (lojista) | http://localhost:4200/admin/estoque |
| API REST | http://localhost:8080/api |
| Swagger | http://localhost:8080/swagger-ui.html |
| MySQL | `localhost:3306`, banco `amxcase_db`, usuário `amxcase` / `amxcase123` |

### Acesso do administrador (lojista)

| Campo | Valor |
|---|---|
| E-mail | `amxcase@email.com` |
| Senha | `Amxcase0102` |
| Perfil | `ADMIN` |

Como entrar:
1. Clique em **Entrar**, no topo do site (ou em **Área do lojista**, no rodapé), ou abra http://localhost:4200/login.
2. Informe o e-mail e a senha acima. O administrador vai direto para o **Painel de estoque** (`/admin/estoque`).
3. Depois de entrar, o topo mostra **Painel** (volta ao estoque) e **Sair**.

Pela API: `POST /api/auth/login` com `{"email":"amxcase@email.com","senha":"Amxcase0102"}` devolve o token JWT. No Swagger, use-o em **Authorize** para chamar as rotas `/api/admin/**` e `/api/estoque/**`.

Esse acesso é criado pela migration `V6__acesso_admin.sql`. O e-mail antigo `admin@amxcase.com.br` (da V5) deixa de funcionar quando a V6 é aplicada.

### Dados para teste

- **Clientes:** a conta é criada na etapa "Dados" do checkout. Depois, o cliente entra pelo botão **Entrar** do topo e volta para a loja já conectado.
- **Cupom:** `AMX10` (10% de desconto).
- **Área de entrega:** só Salvador/BA e Região Metropolitana (Lauro de Freitas, Camaçari, Simões Filho, Candeias, Dias d'Ávila, Madre de Deus, São Francisco do Conde, Itaparica, Vera Cruz, Pojuca e Mata de São João). Para CEPs de fora, só aparece "Retirar na loja". As faixas de CEP ficam em `frontend/src/app/core/utils/area-entrega.ts`.
- **Frete:** Retirada R$ 0, PAC R$ 19,90 e Sedex R$ 35,00. Exemplo de CEP atendido: `40015-000` (Salvador).
- **Pagamento:** Pix (QR Code de teste) ou cartão de crédito.
- **Assistência técnica:** ao enviar o orçamento, a solicitação é registrada e o WhatsApp da loja abre com a mensagem pronta.

### Banco de dados

A migration `V5__dados_prototipo.sql` só insere dados. Ela carrega:
- 8 categorias e 30 produtos, com preço, preço promocional e as flags de promoção e destaque;
- 31 variações de estoque, algumas abaixo do mínimo para gerar alertas;
- o cupom `AMX10`, os 5 serviços de assistência e o administrador de teste.

A `V6__acesso_admin.sql` define o acesso atual do administrador (veja "Acesso do administrador").

O arquivo antigo `database/seed/produtos-ficticios.sql` **não precisa ser executado**. Se for executado depois da V5, ele falha, porque repete os slugs das categorias.

### Docker Compose completo

`docker compose up --build` sobe MySQL, backend e frontend. Porém o container do frontend (nginx) não encaminha `/api` para o backend. Por isso, para usar a loja, rode o frontend localmente com `npm start`, como no passo 3.

## Deploy na Vercel

A Vercel hospeda apenas o **frontend Angular** (site estático). O backend Spring Boot e o MySQL não rodam na Vercel e precisam de outro serviço (ex.: Render, Railway ou Fly.io, usando o `backend/Dockerfile`, e um MySQL gerenciado como Railway, Aiven ou TiDB Cloud).

### 1. Backend (fora da Vercel)

Variáveis de ambiente do backend:

| Variável | Exemplo |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DB_URL` | `jdbc:mysql://HOST:3306/amxcase_db?useSSL=true&serverTimezone=America/Sao_Paulo` |
| `DB_USERNAME` / `DB_PASSWORD` | credenciais do MySQL |
| `JWT_SECRET` | texto aleatório com 32+ caracteres |
| `CORS_ALLOWED_ORIGINS` | `https://seu-projeto.vercel.app,https://*.vercel.app` |
| `PORT` | definido automaticamente pela maioria dos serviços (padrão `8080`) |

O Flyway cria as tabelas e os dados de exemplo na primeira inicialização.

### 2. Frontend (Vercel)

1. Em vercel.com, **Add New › Project** e importe este repositório (deixe o *Root Directory* na raiz; o `vercel.json` já define instalação, build e pasta de saída).
2. Em **Environment Variables**, crie `API_URL` com a URL pública da API, ex.: `https://amxcase-api.onrender.com/api`.
3. Clique em **Deploy**. As rotas do Angular (`/categorias`, `/admin/estoque`, ...) já são redirecionadas para o `index.html`.

Ao mudar `API_URL`, faça um novo deploy (o valor é gravado no build).

## Telas do Frontend

| Rota | Tela | Dados (API) |
|---|---|---|
| `/home` | Início: destaques, atalhos e banners | `GET /api/categorias`, `GET /api/produtos` |
| `/categorias` | Catálogo com filtro, busca e ordenação | `GET /api/produtos?categoria=&q=&ordem=` |
| `/promocoes` | Ofertas com carrossel e contagem regressiva | `GET /api/produtos/promocoes` |
| `/carrinho` | Carrinho, cálculo de frete e cupom | `GET /api/produtos/{id}`, `POST /api/frete/calcular` |
| `/checkout` | Dados → Entrega → Pagamento → Pedido | auth, `/api/carrinho`, `/api/clientes/me/enderecos`, `POST /api/pedidos` |
| `/assistencia` | Serviços e pedido de orçamento | `GET /api/servicos`, `POST /api/assistencia/solicitacoes` |
| `/login` | Entrar (cliente ou administrador) | `POST /api/auth/login` |
| `/admin/estoque` | Estoque por SKU, alertas e movimentações (ADMIN) | `/api/estoque`, `/api/estoque/alertas`, `/api/estoque/movimentacoes` |

---
Desenvolvido por Robert Cefas e Nilton Sacramento.
