# PetCommunity Backend API

NestJS + Prisma 7 + Supabase PostgreSQL & Storage backend for the PetCommunity app.

## 🚀 Quick Start

### 1. Configure environment variables

Edit `backend/.env` and fill in your actual values:

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[DB-PASS]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[DB-PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_KEY="your-service-role-key"  # NOT the anon key!
JWT_SECRET="a-very-long-random-secret"
PORT=3001
```

**Where to find these values:**
- `DATABASE_URL` / `DIRECT_URL`: Supabase Dashboard → Settings → Database → Connection string (use "Prisma" mode)
- `SUPABASE_SERVICE_KEY`: Supabase Dashboard → Settings → API → `service_role` key

### 2. Run Prisma migrations (first time setup)

```bash
# Create the users table (pets table already exists)
npx prisma migrate dev --name add-users-table
```

### 3. Start the development server

```bash
npm run start:dev
```

API will be available at: **http://localhost:3001**

---

## 📋 API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | None | Register new user |
| `POST` | `/auth/login` | None | Login, returns JWT |
| `GET` | `/pets` | None | Get paginated pets |
| `GET` | `/pets/:id` | None | Get single pet |
| `POST` | `/pets` | JWT (any user) | Create pet + upload image |
| `PATCH` | `/pets/:id` | JWT + Admin | Edit pet |
| `DELETE` | `/pets/:id` | JWT + Admin | Delete pet |

### Query params for `GET /pets`:
- `page` (default: 1)
- `limit` (default: 10, max: 50)
- `type` — filter by pet type (e.g. `สุนัข`)
- `search` — search in petName, ownerName, zone

### Admin Role
- The **first user to register** automatically receives the `admin` role.
- Any user who registers with `admin@petcommunity.com` also gets `admin`.
- All other users get the `user` role.

---

## 🗄️ Database Schema

### `users` table (NEW)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| email | String | Unique |
| password | String | bcrypt hashed |
| displayName | String | |
| role | Enum | `user` or `admin` |
| createdAt | DateTime | |

### `pets` table (existing, extended)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| petName | String | |
| petType | String | |
| ownerName | String | |
| zone | String | |
| phone | String | |
| description | String? | |
| imageUrl | String? | Supabase Storage URL |
| userId | String? | FK to users.id |
| createdAt | DateTime | |

---

## 🔧 Running Migrations

```bash
# After filling in .env:
npx prisma migrate dev --name add-users-table

# Or to push schema directly (no migration history):
npx prisma db push
```
