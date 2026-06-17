#!/bin/bash
set -e

METHOD="${1:-declarative}"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== NeighborBuy Setup | Metodo: $METHOD ==="

# ── Docker ───────────────────────────────────────
if ! command -v docker &>/dev/null; then
    echo ">> Instalando Docker..."
    sudo apt-get update -qq
    sudo apt-get install -y -qq ca-certificates curl
    sudo install -m 0755 -d /etc/apt/keyrings
    sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" \
    | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update -qq
    sudo apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    sudo usermod -aG docker "$USER"
    echo ">> Docker instalado. Reinicia sesion y vuelve a correr el script."
    exit 0
fi

# ── .env ─────────────────────────────────────────
cd "$PROJECT_DIR"

# DB_URL debe apuntar al servicio 'mongodb', no localhost
sed -i 's|DB_URL=mongodb://localhost[^"]*|DB_URL=mongodb://admin:password@mongodb:27017/neighborDB?authSource=admin|' backend/.env

if [ ! -f "frontend/.env" ]; then
    printf "VITE_API_URL=http://localhost:3000\nFRONTEND_PORT=8081\n" > frontend/.env
fi

# ── Limpiar contenedores previos ─────────────────
docker rm -f neighborbuy-mongo neighborbuy-backend neighborbuy-frontend 2>/dev/null || true

# ── Metodo imperativo ────────────────────────────
imperative() {
    docker network create neighborbuy-network 2>/dev/null || true
    echo ">> Construyendo imagenes..."
    docker build -t neighborbuy-backend ./backend
    docker build -t neighborbuy-frontend --build-arg VITE_API_URL=http://localhost:3000 ./frontend

    echo ">> Levantando contenedores..."
    docker run -d --name neighborbuy-mongo --network neighborbuy-network \
        -e MONGO_INITDB_ROOT_USERNAME=admin \
        -e MONGO_INITDB_ROOT_PASSWORD=password \
        -e MONGO_INITDB_DATABASE=neighborDB \
        -v mongo-data:/data/db \
        mongo:8.0.8

    sleep 8

    docker run -d --name neighborbuy-backend --network neighborbuy-network \
        -p 3000:3000 --env-file ./backend/.env neighborbuy-backend

    docker run -d --name neighborbuy-frontend --network neighborbuy-network \
        -p 8081:80 neighborbuy-frontend
}

# ── Metodo declarativo ───────────────────────────
declarative() {
    echo ">> Levantando con docker compose..."
    docker compose up -d --build
}

# ── Ejecutar ─────────────────────────────────────
[ "$METHOD" = "imperative" ] && imperative || declarative

echo ""
echo "=== Estado ==="
sleep 5
[ "$METHOD" = "imperative" ] && docker ps --filter "name=neighborbuy" || docker compose ps

echo ""
echo "Frontend : http://localhost:8081"
echo "Backend  : http://localhost:3000"
echo "API Docs : http://localhost:3000/api-docs"
