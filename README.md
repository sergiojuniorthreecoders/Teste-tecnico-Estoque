# Gerenciador de Produtos

Aplicação fullstack com Java Spring Boot (API REST) e Next.js (frontend).

## Stack

- **Backend**: Java 17 + Spring Boot 3.2 + Spring Security + JWT + PostgreSQL + Swagger
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + React Hook Form + Zod
- **Infra**: Docker + Docker Compose + GitHub Actions CI/CD

---

## Arquitetura Backend – Maven Multi-módulo

```
backend/
├── pom.xml    ← pai (packaging: pom), gerencia versões e lista de módulos
│
├── dto/       ← dto/ (request + response)  
│
├── service/   ← entity/ (Product, User)  +  repository/ (interfaces Spring Data)
│                 +  service/ (interfaces + impl/)
│                 +  exception/  +  JwtService
│                 artifactId: products-service
│                
│
└── ws/        ← controllers REST  +  security/  +  config/
                  +  ProductsApplication.java  +  application.yml
                  artifactId: products-ws  ← fat JAR (spring-boot-maven-plugin)
                  
```

Cada módulo tem responsabilidade única e não conhece as camadas acima dele.

---

## Executando com Docker (recomendado)

```bash
# 1. Clone e entre no projeto
git clone <repo-url>
cd <projeto>

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env se necessário (JWT_SECRET e COOKIE_SECRET devem ser alterados em produção)

# 3. Suba tudo (postgres → backend → frontend, em ordem)
docker compose up --build
```

Serviços disponíveis:

| Serviço  | URL                                   |
|----------|---------------------------------------|
| Frontend | http://localhost:3000                 |
| Backend  | http://localhost:8080                 |
| Swagger  | http://localhost:8080/swagger-ui.html |

**Conta admin padrão** (criada automaticamente na primeira inicialização):

| Campo  | Valor      |
|--------|------------|
| Usuário | `admin`   |
| Senha   | `admin123` |

> Altere a senha após o primeiro login em produção.

---

## Executando localmente (sem Docker)

### Backend

```bash
cd backend

# Suba o PostgreSQL localmente ou ajuste application.yml para apontar para seu banco
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Variáveis de Ambiente

| Variável              | Padrão                  | Descrição                                        |
|-----------------------|-------------------------|--------------------------------------------------|
| `DB_NAME`             | `products`              | Nome do banco de dados PostgreSQL                |
| `DB_USER`             | `postgres`              | Usuário do banco                                 |
| `DB_PASS`             | `postgres`              | Senha do banco                                   |
| `JWT_SECRET`          | *(altere isto)*         | Chave de assinatura HS256 (mínimo 32 caracteres) |
| `JWT_EXPIRATION_MS`   | `86400000` (24h)        | Tempo de vida do token em milissegundos          |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL base da API usada pelo frontend              |
| `COOKIE_SECRET`       | *(altere isto)*         | Chave de criptografia do cookie de sessão        |

---

## Autenticação

### 1. Registrar usuário

```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "usuario", "password": "senha123"}'
```

Resposta:
```json
{
  "token": "eyJhbGci...",
  "username": "usuario",
  "role": "USER",
  "expiresIn": 86400000
}
```

### 2. Login

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "usuario", "password": "senha123"}'
```

### 3. Usar o token

```bash
export TOKEN="eyJhbGci..."

curl http://localhost:8080/products \
  -H "Authorization: Bearer $TOKEN"
```

---

## Exemplos de API

### Criar produto

```bash
curl -X POST http://localhost:8080/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Luva Cirúrgica",
    "sku": "LUV-001",
    "stock": 100,
    "active": true
  }'
```

### Listar produtos (paginado)

```bash
curl "http://localhost:8080/products?page=1&pageSize=10" \
  -H "Authorization: Bearer $TOKEN"
```

Resposta:
```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "pageSize": 10
}
```

### Atualizar produto

```bash
curl -X PUT "http://localhost:8080/products/{uuid}" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Luva Cirúrgica P", "sku": "LUV-002", "stock": 50, "active": true}'
```

### Excluir produto (soft delete)

```bash
curl -X DELETE "http://localhost:8080/products/{uuid}" \
  -H "Authorization: Bearer $TOKEN"
```

---

## CI/CD (GitHub Actions)

O pipeline em `.github/workflows/ci.yml` executa em todo push/PR para `main`, `master` ou `develop`:

| Job       | O que faz                                                                              |
|-----------|----------------------------------------------------------------------------------------|
| `backend` | Compila o JAR com `mvn package -DskipTests`                                            |
| `frontend` | Executa `tsc --noEmit` (verificação de tipos) e `eslint`                              |
| `docker`  | Constrói as imagens Docker (apenas em `main`/`master`) com cache de camadas do GitHub |

---

## Decisões de Design

### Roteamento — Next.js App Router em vez de react-router-dom

O requisito pede `react-router-dom` "ou equivalente justificado". O projeto usa o **App Router do Next.js 14**, que cobre todas as funcionalidades exigidas e vai além:

| Funcionalidade exigida | Como o App Router atende |
|---|---|
| Rota de login | `app/(auth)/login/page.tsx` |
| Listagem paginada | `app/(app)/products/page.tsx` |
| Criar produto | Modal em `app/(app)/products/page.tsx` |
| Editar produto | Modal em `app/(app)/products/page.tsx` (abre com dados preenchidos) |
| Exclusão com confirmação | Modal de confirmação em `components/ui/ProductTable.tsx` e `admin/users/page.tsx` |
| Rotas protegidas | `middleware.ts` — intercepta toda rota não-pública e redireciona para `/login` se não houver sessão válida |

**Por que Next.js em vez de react-router-dom?**
- O App Router provê proteção de rotas via `middleware.ts` no servidor, antes mesmo do bundle chegar ao cliente — mais seguro que um `<PrivateRoute>` client-side.
- Layouts aninhados (`(auth)/layout.tsx` vs `(app)/layout.tsx`) eliminam a necessidade de wrappers manuais de rota protegida.
- O proxy de API em `app/api/proxy/[...path]/route.ts` resolve CORS sem configuração adicional no backend.
- `react-router-dom` seria adicionado como camada extra dentro do Next.js, o que criaria conflito de roteamento — não faz sentido combiná-los.

### IDs como UUID

Todas as entidades (`Product`, `User`) usam `UUID` como chave primária em vez de `Long` sequencial. Vantagens:
- IDs não são previsíveis, reduzindo exposição por enumeração
- Geração distribuída sem dependência do banco
- Compatível com futuras integrações e sincronização entre serviços

### SKU case-insensitive

SKUs são armazenados em maiúsculas e todas as comparações usam `LOWER()` em nível de banco via queries nativas com `deleted_at IS NULL`. Isso garante que `LUV-001`, `luv-001` e `Luv-001` são tratados como o mesmo SKU, prevenindo duplicatas independentemente da capitalização.

### Soft delete

Produtos e usuários nunca são removidos fisicamente do banco de dados. `DELETE /products/{id}` e `DELETE /admin/users/{id}` definem `deleted_at = now()` no registro. Todas as queries são automaticamente filtradas por `@SQLRestriction("deleted_at IS NULL")` na entidade, tornando registros excluídos invisíveis para todos os endpoints sem necessidade de alterar os métodos de repositório individualmente.

Consequências:
- **SKU liberado para reutilização** — verificações de unicidade usam as mesmas queries filtradas, então o SKU de um produto excluído pode ser reatribuído.
- **Histórico preservado** — o registro permanece no banco para auditoria ou recuperação.
- **GET /{id} retorna 404** para registros com soft delete, consistente com a expectativa do cliente.
- **Login bloqueado** para usuários com soft delete — `findByUsername` não encontra registros excluídos.

### useMemo

`useMemo` é usado para evitar recálculos custosos quando state não relacionado muda e provoca re-render.

| Localização | O que memoriza | Por que evita trabalho desnecessário |
|---|---|---|
| `hooks/useProducts.ts:74` | `totalPages = ceil(data.total / data.pageSize)` | `data` só muda após resposta da API. Sem memo, o cálculo rodaria também quando `loading` ou `error` mudam — estados que alteram o componente mas não afetam a paginação. |
| `app/(app)/admin/users/page.tsx` | Objeto `stats` com contagens de total/admins/usuários | Derivado da lista `users`. Sem memo, seria recalculado a cada mudança de `updatingId`, `deletingId` ou `toast` — que acontecem com frequência durante operações por linha. |
| `app/(app)/admin/users/page.tsx` | `filteredUsers` — lista filtrada pelo campo de busca | Sem memo, a filtragem linear sobre toda a lista rodaria novamente a cada spinner de loading por linha, mesmo com o filtro intacto. |

### useCallback

`useCallback` é usado para estabilizar referências de função passadas como prop ou usadas como dependência de `useEffect`.

| Localização | Função | Por que estabilizar a referência |
|---|---|---|
| `hooks/useProducts.ts` | `fetchProducts` | É dependência do `useEffect`. Sem `useCallback`, o effect re-executaria a cada render em vez de apenas quando `page`, `debouncedSearch` ou `activeFilter` mudam — causando loop de requisições. |
| `hooks/useProducts.ts` | `deleteProduct` | Depende de `fetchProducts` e é exportado para o componente pai. Referência estável evita que `ProductTable` receba uma nova função a cada render. |
| `context/AuthContext.tsx` | `login`, `register`, `logout`, `hydrate` | Injetados no `AuthContext.Provider`. Sem memo, todos os consumidores do contexto receberiam um objeto novo a cada render do Provider — causando re-render em cascata em qualquer componente que use `useAuth()`. |
| `app/(app)/admin/users/page.tsx` | `handleRoleChange`, `handleDeleteRequest`, `handleDeleteConfirm` | Passados como prop para cada linha da tabela. Referência estável garante que apenas a linha afetada re-renderiza após uma operação; sem isso, todas as linhas re-renderizariam juntas. |

### Arquitetura em Camadas

O backend segue arquitetura em camadas estrita:
- `ws` → apenas fronteira HTTP (sem regras de negócio)
- `service` → todas as regras de negócio (unicidade de SKU, validação de estoque, proteção do último admin)
- `dto` → desacopla o contrato da API do modelo interno
- `entity` → modelo de persistência JPA
- `repository` → apenas acesso a dados

Essa separação garante que as regras de negócio sejam testáveis independentemente das camadas HTTP e banco de dados.
