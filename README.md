# Products Manager

Fullstack application with Java Spring Boot (REST API) and Next.js (frontend).

## Stack

- **Backend**: Java 17 + Spring Boot 3.2 + Spring Security + JWT + PostgreSQL + Swagger
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + React Hook Form
- **Infra**: Docker + Docker Compose + GitHub Actions CI/CD

---

## Backend Architecture – Multi-module Maven

Module names mirror the spec's package names:

```
backend/
├── pom.xml    ← parent (packaging: pom), manages versions & module list
│
├── service/   ← entity/ (Product, User)  +  repository/ (Spring Data interfaces)
│                 artifactId: products-service
│
├── dto/       ← dto/ (request + response)  +  service/ (interfaces + impl/)
│                 +  exception/  +  JwtService
│                 artifactId: products-dto
│                 depends on: products-service
│
└── ws/        ← ws/ (REST controllers)  +  security/  +  config/
                  +  ProductsApplication.java  +  application.yml
                  artifactId: products-ws  ← fat JAR (spring-boot-maven-plugin)
                  depends on: products-dto (→ products-service transitively)
```

**Dependency flow:** `ws` → `dto` → `service`

Each module has a single responsibility and knows nothing about the layers above it.

---

## Running with Docker (recommended)

```bash
# 1. Clone and enter the project
git clone <repo-url>
cd <project>

# 2. Set up environment variables
cp .env.example .env
# Edit .env if needed (JWT_SECRET must be changed in production)

# 3. Start everything
docker compose up --build
```

Services:
| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3000        |
| Backend  | http://localhost:8080        |
| Swagger  | http://localhost:8080/swagger-ui.html |

---

## Running locally (without Docker)

### Backend

```bash
cd backend

# Start PostgreSQL locally or update dto.yml to point to your DB
# Then:
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

| Variable            | Default                       | Description                       |
|---------------------|-------------------------------|-----------------------------------|
| `DB_NAME`           | `productsdb`                  | PostgreSQL database name          |
| `DB_USER`           | `postgres`                    | Database user                     |
| `DB_PASS`           | `postgres`                    | Database password                 |
| `JWT_SECRET`        | *(change this)*               | HS256 signing key (min 32 chars)  |
| `JWT_EXPIRATION_MS` | `86400000` (24h)              | Token lifetime in milliseconds    |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080`     | API base URL used by the frontend |

---

## Authentication

### 1. Register a user

```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "secret123"}'
```

Response:
```json
{
  "token": "eyJhbGci...",
  "username": "admin",
  "expiresIn": 86400000
}
```

### 2. Login

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "secret123"}'
```

### 3. Use the token

```bash
export TOKEN="eyJhbGci..."

curl http://localhost:8080/products \
  -H "Authorization: Bearer $TOKEN"
```

---

## API Examples

### Create a product

```bash
curl -X POST http://localhost:8080/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Blue T-Shirt",
    "sku": "TSHIRT-BLUE-M",
    "stock": 50,
    "active": true
  }'
```

### List products (paginated)

```bash
curl "http://localhost:8080/products?page=1&pageSize=10" \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "pageSize": 10
}
```

### Update a product

```bash
curl -X PUT http://localhost:8080/products/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Blue T-Shirt XL", "sku": "TSHIRT-BLUE-XL", "stock": 30, "active": true}'
```

### Delete a product

```bash
curl -X DELETE http://localhost:8080/products/1 \
  -H "Authorization: Bearer $TOKEN"
```

---

## Running Tests

```bash
cd backend
./mvnw test
```

---

## CI/CD (GitHub Actions)

The pipeline at `.github/workflows/ci.yml` runs on every push/PR to `main`, `master`, or `develop`:

| Job | What it does |
|-----|-------------|
| `backend` | Runs `mvn verify` (unit tests) against a real PostgreSQL service container, then builds the JAR |
| `frontend` | Runs `tsc --noEmit` (type-check) and `eslint` |
| `docker` | Builds both Docker images (only on `main`/`master`) with GitHub Actions layer cache |

---

## Design Decisions

### Roteamento — Next.js App Router em vez de react-router-dom
O requisito pede `react-router-dom` "ou equivalente justificado". O projeto usa o **App Router do Next.js 14**, que cobre todas as funcionalidades exigidas e vai além:

| Funcionalidade exigida | Como o App Router atende |
|---|---|
| Rota de login | `app/(auth)/login/page.tsx` |
| Listagem paginada | `app/(app)/products/page.tsx` |
| Criar produto | `app/(app)/products/new/page.tsx` |
| Editar produto | `app/(app)/products/[id]/edit/page.tsx` (rota dinâmica com id) |
| Exclusão com confirmação | `components/ui/ProductTable.tsx` — `confirm()` antes de chamar a API |
| Rotas protegidas | `middleware.ts` — intercepta toda rota não-pública e redireciona para `/login` se não houver sessão válida |

**Por que Next.js em vez de react-router-dom?**
- O App Router provê proteção de rotas via `middleware.ts` no servidor, antes mesmo do bundle chegar ao cliente — mais seguro que um `<PrivateRoute>` client-side.
- Layouts aninhados (`(auth)/layout.tsx` vs `(app)/layout.tsx`) eliminam a necessidade de wrappers manuais de rota protegida.
- O proxy de API em `app/api/proxy/[...path]/route.ts` resolve CORS sem configuração adicional no backend.
- `react-router-dom` seria adicionado como camada extra dentro do Next.js, o que criaria conflito de roteamento — não faz sentido combiná-los.

### SKU case-insensitive
SKUs are stored in UPPERCASE and all comparisons use `LOWER()` at DB level via `existsBySkuIgnoreCase`. This means `TSHIRT-M`, `tshirt-m`, and `Tshirt-M` are all treated as the same SKU, preventing duplicates regardless of casing.

### Hard delete
Products are permanently deleted (`DELETE FROM products`). The SKU is freed upon deletion and can be reused. A soft delete approach was considered but not implemented since no audit/recovery requirement was specified — adding a `deletedAt` column would be a straightforward extension.

### useMemo
`useMemo` é usado para evitar recálculos caros quando state não relacionado muda e provoca re-render.

| Localização | O que memoriza | Por que evita trabalho desnecessário |
|---|---|---|
| `hooks/useProducts.ts:75` | `totalPages = ceil(data.total / data.pageSize)` | `data` só muda após resposta da API. Sem memo, o cálculo rodaria também quando `loading` ou `error` mudam — estados que alteram o componente mas não afetam a paginação. |
| `app/(app)/admin/users/page.tsx:40` | Objeto `stats` com contagens de total/admins/usuários | Derivado da lista `users`. Sem memo, seria recalculado a cada mudança de `updatingId`, `deletingId` ou `toast` — que acontecem com frequência durante operações de linha. |
| `app/(app)/admin/users/page.tsx:46` | `filteredUsers` — lista filtrada pelo campo de busca | Sem memo, a filtragem linear sobre toda a lista de usuários rodaria novamente a cada spinner de loading por linha, mesmo com o filtro intacto. |

### useCallback
`useCallback` é usado para estabilizar referências de função passadas como prop ou usadas como dependência de `useEffect`.

| Localização | Função | Por que estabilizar a referência |
|---|---|---|
| `hooks/useProducts.ts:55` | `fetchProducts` | É dependência do `useEffect` na linha 71. Sem `useCallback`, o effect re-executaria a cada render em vez de apenas quando `page`, `debouncedSearch` ou `activeFilter` mudam — causando loop de requisições. |
| `hooks/useProducts.ts:80` | `deleteProduct` | Depende de `fetchProducts` e é exportado para o componente pai. Referência estável evita que `ProductTable` receba uma nova função a cada render. |
| `context/AuthContext.tsx:43` | `login`, `register`, `logout`, `hydrate` | Injetados no `AuthContext.Provider`. Todos os consumidores do contexto receberiam um objeto novo a cada render do Provider sem memo — causando re-render em cascata em qualquer componente que use `useAuth()`. |
| `app/(app)/admin/users/page.tsx:53` | `handleRoleChange`, `handleDelete` | Passados como prop para cada linha da tabela. Referência estável garante que apenas a linha afetada re-renderiza após uma operação; sem isso, todas as linhas re-renderizariam juntas. |

### Architecture
Backend follows a strict layered architecture:
- `ws` → HTTP boundary only (no business logic)
- `service` → all business rules (SKU uniqueness, stock validation)
- `dto` → decouples API contract from internal model
- `entity` → JPA persistence model
- `repository` → data access only

This separation ensures business rules are tested independently of HTTP and DB layers.
