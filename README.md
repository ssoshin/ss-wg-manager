# WireGuard Manager

Centralized WireGuard VPN access and project management system.

## Features

- **User Management**: Create and manage VPN users
- **Project Access Control**: RBAC for granting project access
- **WireGuard Configuration**: Auto-generate client configs
- **Status Monitoring**: View VPN peer status and statistics
- **Admin Dashboard**: Manage users, projects, and permissions

## Tech Stack

- **Frontend**: React 19 + TypeScript + Zustand + Vite
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL 16
- **Authentication**: JWT
- **Security**: Helmet, bcrypt password hashing

## Getting Started

### Prerequisites

- Node.js 22+
- PostgreSQL 16+
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/your-org/wg-manager.git
cd wg-manager

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Run migrations (if using Docker Compose)
docker-compose up -d postgres
npm run migrate

# Start development servers
npm run dev
```

### Docker

```bash
# Build image
docker build -t wg-manager .

# Run with Docker Compose
docker-compose up -d

# Access at http://localhost:3000
```

## API Documentation

### Authentication

All endpoints require JWT token in `Authorization: Bearer <token>` header.

### Endpoints

#### Auth
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/verify` - Verify token validity

#### Users
- `GET /api/users/me` - Get current user
- `GET /api/users` - List all users (admin only)
- `GET /api/users/:id` - Get user details (admin only)
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/disable` - Disable user (admin only)

#### Projects
- `GET /api/projects` - List accessible projects
- `POST /api/projects` - Create project (admin only)
- `POST /api/projects/:projectId/users/:userId` - Grant access (admin only)
- `DELETE /api/projects/:projectId/users/:userId` - Revoke access (admin only)

#### WireGuard
- `GET /api/wg-config/config` - Get user's WireGuard config
- `GET /api/wg-config/status` - Get VPN status

## Project Structure

```
wg-manager/
├── server/
│   ├── app.js              (Express app, entry point)
│   ├── db.js               (Database initialization)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── projects.js
│   │   └── wg-config.js
│   ├── middleware/
│   │   └── auth.js         (JWT authentication)
│   └── models/             (Database models)
├── src/
│   ├── pages/
│   ├── components/
│   ├── store/              (Zustand stores)
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
├── Dockerfile
└── docker-compose.yml
```

## Development

### Start Development Servers

```bash
npm run dev
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

### Run Tests

```bash
# All tests
npm run test:all

# Frontend only
npm run test:client

# Backend only
npm run test:server

# Watch mode
npm run test
```

### Type Checking

```bash
npm run type-check
```

### Build for Production

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Environment Variables

See `.env.example` for full documentation.

Key variables:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Secret for JWT signing
- `WG_SERVER_ADDRESS` — WireGuard server public address
- `WG_SERVER_PORT` — WireGuard server UDP port

## Database Schema

### Users
```sql
users (id, username, email, password_hash, is_admin, is_active, wg_*, created_at)
```

### Projects
```sql
projects (id, name, slug, description, is_active, created_at)
```

### Access Control
```sql
user_projects (id, user_id, project_id, role, granted_at)
```

### Audit
```sql
audit_logs (id, user_id, action, resource_type, resource_id, details, ip_address, created_at)
wg_peers (id, user_id, public_key, endpoint, last_handshake, data_*, created_at)
```

## Security

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with configurable expiration
- Rate limiting on authentication endpoints
- HTTPS enforced in production
- Non-root Docker user
- Helmet security headers

## Monitoring

The app exposes metrics endpoint: `GET /api/metrics` (Prometheus format)

And logs to stdout in JSON format for centralized collection via Loki.

## Deployment

See `infrastructure` repo for Docker Compose orchestration and GitHub Actions CI/CD.

## Contributing

1. Create feature branch from `develop`
2. Make changes and test
3. Submit PR to `develop`
4. Merge to `main` triggers production build

## License

Proprietary
