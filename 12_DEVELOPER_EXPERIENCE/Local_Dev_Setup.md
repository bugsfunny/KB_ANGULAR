# 🛠 Local Dev Setup — One-Liner

> Script init environnement local complet (Docker Compose + seed + proxy) < 15 min.

---

## Script `dev-setup.sh`

```bash
#!/bin/bash
set -e

echo "🚀 Setting up local development environment..."

# 1. Vérifier prérequis
command -v docker >/dev/null 2>&1 || { echo "❌ Docker required"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js required"; exit 1; }

# 2. Cloner repo (si pas déjà fait)
if [ ! -d ".git" ]; then
  echo "📦 Cloning repository..."
  git clone https://github.com/yourorg/yourapp.git .
fi

# 3. Install dependencies
echo "📚 Installing dependencies..."
npm ci

# 4. Docker Compose (DB + Redis + APIs mock)
echo "🐳 Starting Docker services..."
docker-compose up -d

# Attendre DB ready
echo "⏳ Waiting for database..."
until docker-compose exec -T db pg_isready -U postgres; do
  sleep 1
done

# 5. Seed database
echo "🌱 Seeding database..."
npm run db:seed

# 6. Proxy config (CORS bypass local)
echo "🔧 Configuring proxy..."
cat > proxy.conf.json <<EOF
{
  "/api": {
    "target": "http://localhost:5000",
    "secure": false,
    "changeOrigin": true
  }
}
EOF

# 7. Démarrer app
echo "🎉 Starting application..."
npm run start &

# 8. Ouvrir browser
sleep 5
open http://localhost:4200

echo "✅ Setup complete! App running on http://localhost:4200"
```

---

## Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev
      POSTGRES_DB: myapp_dev
    volumes:
      - db_data:/var/lib/postgresql/data
      - ./scripts/init.sql:/docker-entrypoint-initdb.d/init.sql
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  api-mock:
    image: mockserver/mockserver:latest
    ports:
      - "5000:1080"
    environment:
      MOCKSERVER_INITIALIZATION_JSON_PATH: /config/mocks.json
    volumes:
      - ./scripts/mocks.json:/config/mocks.json

volumes:
  db_data:
```

---

## Seed Script

```typescript
// scripts/seed.ts
import { Client } from 'pg';
import * as fs from 'fs';

async function seed() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'dev',
    password: 'dev',
    database: 'myapp_dev'
  });

  await client.connect();

  const sql = fs.readFileSync('./scripts/seed.sql', 'utf8');
  await client.query(sql);

  console.log('✅ Database seeded');
  await client.end();
}

seed().catch(console.error);
```

```sql
-- scripts/seed.sql
INSERT INTO users (id, name, email) VALUES
(1, 'Alice', 'alice@example.com'),
(2, 'Bob', 'bob@example.com');

INSERT INTO products (id, name, price) VALUES
(1, 'Product A', 29.99),
(2, 'Product B', 49.99);
```

---

## Package.json scripts

```json
{
  "scripts": {
    "dev:setup": "bash scripts/dev-setup.sh",
    "db:seed": "ts-node scripts/seed.ts",
    "start": "ng serve --proxy-config proxy.conf.json",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down"
  }
}
```

---

## Usage

```bash
# One-liner
npm run dev:setup

# Ou manuel
bash scripts/dev-setup.sh
```

---

## Checklist

- [ ] Docker + Node.js installés
- [ ] Docker Compose configuré
- [ ] Seed data représentatif (legacy + recent)
- [ ] Proxy config CORS
- [ ] Script < 15 min exécution
- [ ] Documentation README

---

**Réf KB:** `06_PRODUCTION/Backend_DotNet.md`.
