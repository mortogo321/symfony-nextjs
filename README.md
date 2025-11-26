# Symfony + Next.js POC

A proof of concept demonstrating Symfony API Platform with Next.js frontend, Mercure for realtime updates, and Varnish for HTTP caching.

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          Docker Compose                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────┐   ┌─────────┐   ┌───────┐   ┌──────────────────────┐  │
│  │ Next.js  │──►│ Varnish │──►│ Nginx │──►│   Symfony API        │  │
│  │  :3000   │   │  :8000  │   │       │   │   (PHP-FPM)          │  │
│  └──────────┘   └─────────┘   └───────┘   └──────────────────────┘  │
│       │              │                              │                │
│       │              │ (HTTP Cache)                 │                │
│       ▼              │                              ▼                │
│  ┌──────────┐        │                    ┌──────────────────────┐  │
│  │ Mercure  │◄───────┘                    │     PostgreSQL       │  │
│  │  :9090   │                             │       :5432          │  │
│  └──────────┘                             └──────────────────────┘  │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Features

- **Symfony API Platform** - RESTful API with JSON-LD/Hydra format
- **CRUD Operations** - Full Create, Read, Update, Delete for Products
- **Mercure Realtime** - Server-Sent Events for live updates
- **Varnish HTTP Cache** - Fast API response caching with cache headers
- **Next.js App Router** - Server Components + Client Components
- **Docker** - Full containerized development environment
- **Hot Reload** - Both API and Web support hot reload in dev mode
- **PostgreSQL** - Production-ready database

## Ports

| Service    | Port  | Description                    |
|------------|-------|--------------------------------|
| Frontend   | 3000  | Next.js application            |
| Backend    | 8000  | Symfony API (via Varnish)      |
| Mercure    | 9090  | Realtime hub                   |
| PostgreSQL | 5432  | Database                       |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- PHP 8.3+ and Composer (for installing dependencies on host)
- Node.js 22+ and Yarn (for installing dependencies on host)

### Initial Setup

```bash
# 1. Install dependencies on host (will be synced to containers)
cd api && composer install && cd ..
cd web && yarn install && cd ..

# 2. Start Docker services
cd docker
docker compose up -d --build

# 3. Run database migrations
docker compose exec api php bin/console doctrine:migrations:migrate --no-interaction

# 4. Load sample data
docker compose exec api php bin/console doctrine:fixtures:load --no-interaction
```

### Access the Application

- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:8000/api
- **Mercure Hub**: http://localhost:9090/.well-known/mercure

## Environment Configuration

All configuration is managed via `.env` files:

| File | Description |
|------|-------------|
| `docker/.env` | Docker Compose variables (ports, DB credentials, etc.) |
| `api/.env` | Symfony environment variables |
| `web/.env.local` | Next.js environment variables |

### Customizing Ports

Edit `docker/.env`:
```bash
WEB_PORT=3000
API_PORT=8000
MERCURE_PORT=9090
POSTGRES_PORT=5432
```

## Development Workflow

### Hot Reload

Both API and Web support hot reload:
- **Symfony**: PHP files are instantly reflected (opcache disabled in dev)
- **Next.js**: Fast Refresh enabled with file watching

### Installing Dependencies

Install on host - changes sync to container automatically:

```bash
# Symfony packages
cd api
composer require some-package

# Next.js packages
cd web
yarn add some-package
```

### Running Commands

```bash
cd docker

# Symfony console commands
docker compose exec api php bin/console <command>

# Run migrations
docker compose exec api php bin/console doctrine:migrations:migrate

# Clear cache
docker compose exec api php bin/console cache:clear

# Next.js commands
docker compose exec web yarn <command>
```

## API Endpoints

| Method | Endpoint           | Description              |
|--------|-------------------|--------------------------|
| GET    | /api/products     | List all products        |
| POST   | /api/products     | Create a new product     |
| GET    | /api/products/{id}| Get a single product     |
| PUT    | /api/products/{id}| Replace a product        |
| PATCH  | /api/products/{id}| Update a product         |
| DELETE | /api/products/{id}| Delete a product         |

## HTTP Caching

API responses are cached by Varnish:
- `max-age: 60` - Browser cache for 60 seconds
- `s-maxage: 120` - Varnish cache for 120 seconds
- `ETag` support for conditional requests

Check cache status in response headers:
- `X-Cache: HIT` - Response served from cache
- `X-Cache: MISS` - Response fetched from origin

## Realtime Updates

Mercure provides Server-Sent Events for live updates:

1. Symfony publishes updates to Mercure hub on create/update/delete
2. Next.js subscribes to Mercure topics
3. UI updates automatically without page refresh

### Testing Realtime

1. Open the app in two browser windows
2. Create/update/delete a product in one window
3. Watch the other window update automatically

## Project Structure

```
symfony-nextjs/
├── api/                      # Symfony Backend
│   ├── Dockerfile            # Multi-stage (dev/prod)
│   ├── .dockerignore
│   ├── .env                  # Symfony config
│   ├── src/
│   │   ├── Entity/           # Doctrine entities
│   │   └── DataFixtures/     # Sample data
│   └── vendor/               # Composer packages (host-synced)
├── web/                      # Next.js Frontend
│   ├── Dockerfile            # Multi-stage (dev/prod)
│   ├── .dockerignore
│   ├── .env.local            # Next.js config
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks (Mercure)
│   │   ├── lib/              # API client
│   │   └── types/            # TypeScript types
│   └── node_modules/         # Yarn packages (host-synced)
├── docker/
│   ├── .env                  # Docker Compose variables
│   ├── docker-compose.yml
│   ├── nginx/
│   └── varnish/
└── README.md
```

## Docker Commands

```bash
cd docker

# Start services
docker compose up -d

# Rebuild and start
docker compose up -d --build

# View logs
docker compose logs -f
docker compose logs -f api
docker compose logs -f web

# Stop services
docker compose down

# Stop and remove volumes
docker compose down -v

# Shell access
docker compose exec api sh
docker compose exec web sh

# Varnish stats
docker compose exec varnish varnishstat
```

## Troubleshooting

### Database connection error
```bash
docker compose exec db pg_isready -U symfony
```

### Clear Symfony cache
```bash
docker compose exec api php bin/console cache:clear
```

### Clear Varnish cache
```bash
docker compose exec varnish varnishadm "ban req.url ~ ."
```

### Permissions issue on var/
```bash
docker compose exec api chown -R www-data:www-data var
```

### Next.js not detecting file changes
Ensure `WATCHPACK_POLLING=true` is set (already configured in docker-compose.yml)

## Technologies

- **Backend**: PHP 8.3, Symfony 7.x, API Platform 4.x, Doctrine ORM
- **Frontend**: Next.js 16.x, React 19.x, TypeScript, Tailwind CSS
- **Caching**: Varnish 7.x
- **Realtime**: Mercure Hub
- **Database**: PostgreSQL 16
- **Infrastructure**: Docker, Nginx
