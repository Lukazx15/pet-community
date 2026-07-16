# PetCommunity Backend API

NestJS + Prisma 7 + Supabase PostgreSQL & Storage backend for the PetCommunity app.

## Quick Start

### 1. Configure environment variables

Copy `.env.example` to `.env` and fill in your actual values:

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[DB-PASS]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[DB-PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_KEY="your-service-role-key"  # NOT the anon key!
JWT_SECRET="a-very-long-random-secret"
PORT=3001
FRONTEND_URL="http://localhost:5173"
RESEND_API_KEY="re_xxxxxxxx"
EMAIL_FROM="MINI HOUSE <onboarding@resend.dev>"
```

**Where to find these values:**
- `DATABASE_URL` / `DIRECT_URL`: Supabase Dashboard → Settings → Database → Connection string (use "Prisma" mode)
- `SUPABASE_SERVICE_KEY`: Supabase Dashboard → Settings → API → `service_role` key
- `RESEND_API_KEY`: [Resend](https://resend.com) dashboard → API Keys

### 2. Run Prisma migrations

Use `DIRECT_URL` (port 5432) for DDL. Before production deploy, inspect the live schema if migration history was previously missing.

```bash
npx prisma migrate deploy
# or during local development:
npx prisma migrate dev
```

### 3. Start the development server

```bash
npm run start:dev
```

API will be available at: **http://localhost:3001**

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | None | Register; sends verification email (no JWT) |
| `POST` | `/auth/login` | None | Login (blocked until email verified for new users) |
| `POST` | `/auth/verify-email` | None | Verify email with token from link |
| `POST` | `/auth/resend-verification` | None | Resend verification email |
| `PATCH` | `/auth/reset-password` | JWT + Admin | Reset any user's password |
| `GET` | `/pets` | None | Get paginated pets |
| `GET` | `/pets/:id` | None | Get single pet |
| `POST` | `/pets` | JWT (any user) | Create pet + upload image; emails owner |
| `PATCH` | `/pets/:id` | JWT + Admin | Edit pet |
| `DELETE` | `/pets/:id` | JWT + Admin | Delete pet |

### Query params for `GET /pets`:
- `page` (default: 1)
- `limit` (default: 10, max: 50)
- `type` — filter by pet type (e.g. `สุนัข`)
- `search` — search in petName, ownerName, zone

### Admin Role
- The **first user to register** automatically receives the `admin` role.
- Any user who registers with username `admin` also gets `admin`.
- All other users get the `user` role.

### Email verification
- New registrations require a unique email and must verify via Resend link before login.
- Legacy users with `email = null` can still log in without verification.
- After a verified user registers a pet, a confirmation email with pet details is sent.

---

## Database Schema

### `users` table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| username | String | Unique |
| email | String? | Unique, required for new registrations |
| password | String | bcrypt hashed |
| displayName | String | |
| role | Enum | `user` or `admin` |
| emailVerifiedAt | DateTime? | Set when email is verified |
| createdAt | DateTime | |
| updatedAt | DateTime | |

### `email_verification_tokens` table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| userId | String | FK to users.id (cascade delete) |
| tokenHash | String | SHA-256 of raw token (unique) |
| expiresAt | DateTime | 24h TTL |
| createdAt | DateTime | |

### `pets` table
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
| locationUrl | String? | Google Maps link |
| userId | String? | FK to users.id |
| createdAt | DateTime | |

---

## Running Migrations

```bash
# Deploy existing migrations (production / CI)
npx prisma migrate deploy

# Create a new migration locally
npx prisma migrate dev --name describe-change
```
