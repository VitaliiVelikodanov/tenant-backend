# Docker Setup Guide

## Prerequisites

- Docker and Docker Compose installed and running

## Quick Start

### 1. Start PostgreSQL Database

```bash
docker-compose up -d
```

This will:

- Start PostgreSQL 16 Alpine on port 3005
- Create the `tenant_backend` database
- Initialize the database with credentials: `user:password`

### 2. Verify Database is Running

```bash
docker-compose ps
```

Expected output:

```
NAME                   IMAGE              STATUS
tenant_backend_db      postgres:16-alpine Up (healthy)
```

### 3. Connect to Database (if needed)

```bash
docker-compose exec postgres psql -U user -d tenant_backend
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Generate Prisma Client

```bash
npm run db:generate
```

### 6. Run Database Migrations

```bash
npm run db:migrate
```

This will create all tables based on the Prisma schema.

## Troubleshooting

### Port 3005 Already in Use

If port 3005 is already in use, update `docker-compose.yml`:

```yaml
ports:
  - '3006:5432' # Change 3005 to your preferred port
```

Then update `.env` to match the new port.

### Database Connection Failed

Verify the database is healthy:

```bash
docker-compose logs postgres
```

### Reset Database

To completely reset the database:

```bash
docker-compose down -v
docker-compose up -d
npm run db:migrate
```

## Stopping Services

```bash
docker-compose down
```

To stop and remove all volumes (WARNING: deletes data):

```bash
docker-compose down -v
```

## Development Workflow

### Watch Mode

```bash
npm run start:dev
```

### Run Tests

```bash
npm test
```

### Run Tests with Coverage

```bash
npm run test:cov
```
