# Neighbor Client - Frontend

Frontend Single-Page Application (SPA) for the NeighborBuy marketplace, built with Vanilla JS and MVVM architecture.

## Software Requirements

For the Front End to work correctly, you need to have the following installed:

### Main Requirements

1. **Node.js** (version 20.19+ or 22.12+)
    - Vite 7.1.10 requires Node.js 20.19+ or 22.12+
    - You can check your version with: `node --version`
    - Use `nvm` to manage Node.js versions if needed

2. **npm** (version 7 or higher, included with Node.js)
    - You can check your version with: `npm --version`
    - Usually comes included with Node.js

### Development Tools

The following tools are automatically installed as project dependencies:

- **Vite** (version 7.1.10) - Build tool and development server
- **ESLint** (version 9.28.0) - Linter for JavaScript
- **Prettier** (version 3.5.3) - Code formatter

## Installation

1. **Clone the repository** (if you haven't already):

    ```bash
    git clone <repository-url>
    cd neighbor-client
    ```

2. **Install dependencies**:

    ```bash
    npm install
    ```

    This command will install all necessary dependencies specified in `package.json`.

## Available Commands

### Development

To start the development server and run the Front End:

```bash
npm run dev
```

This command:

- Starts the Vite development server
- Automatically opens the browser at `http://localhost:8080`
- Configures a proxy for `/api` requests to `http://localhost:3000`
- Enables hot module replacement (HMR) for automatic reloading during development

### Production Build

To create an optimized production version:

```bash
npm run build
```

This generates static files in the `dist/` folder with sourcemaps enabled.

### Production Preview

To preview the production version locally:

```bash
npm run preview
```

This command serves the built files from the `dist/` folder.

### Linting and Formatting

**Check for linting errors:**

```bash
npm run lint
```

**Automatically fix linting errors and format code:**

```bash
npm run lint:fix
```

**Check code format (without applying changes):**

```bash
npm run prettier:check
```

## Server Configuration

The development server is configured in `vite.config.js` with the following options:

- **Port**: 8080 (you can change it if necessary)
- **API**: Requests to `/api` are redirected to `http://localhost:3000`
- **Auto-open**: The browser opens automatically on startup

## Frontend Docker Setup

This section explains how to build and run the **Neighbor Client** frontend using Docker Compose.
The setup uses a **multi-stage Dockerfile** that builds the application with Node.js and serves it via **Nginx**, with a separate load balancer service for SSL termination.

---

### **Architecture Overview**

The Docker setup consists of two services:

1. **frontend** - Serves the static files via Nginx (internal port 80)
2. **lb** - Load balancer with SSL termination (external port 8443)

Both services are connected via the `front-end` Docker network.

---

### **Dockerfile Overview**

The Dockerfile is divided into two stages:

1. **Build stage (Node.js)**
    - Uses `node:20-alpine`
    - Installs dependencies and builds the project
    - Generates ready-to-use files in `/app/dist`

2. **Runtime stage (Nginx)**
    - Uses `nginx:alpine`
    - Copies the build output to the default Nginx directory
    - Nginx configuration and SSL certificates are mounted as volumes (not copied into the image)

---

### **Generating Local SSL Certificates**

To enable HTTPS locally, create self-signed certificates in the `nginx/certs` directory:

```bash
mkdir -p nginx/certs
cd nginx/certs
openssl req -x509 -nodes -days 825 -newkey rsa:2048 \
  -keyout server.key \
  -out server.crt \
  -subj "/C=MX/ST=Ciudad de México/L=CDMX/O=Desarrollo Local/OU=IT Department/CN=localhost"
```

This generates:

- `nginx/certs/server.key` → Private key
- `nginx/certs/server.crt` → Certificate

---

### **Building the Image**

Build the Docker image with the desired tag:

```bash
docker build -t registry.gitlab.com/jala-university1/cohort-3/es.cssd-245.ga.t2.25.m2/sa/capstone/grupo-c/client/neighbor-client:v2 \
  --build-arg VITE_API_URL="http://localhost:3000/api" .
```

Or using podman:

```bash
podman build -t registry.gitlab.com/jala-university1/cohort-3/es.cssd-245.ga.t2.25.m2/sa/capstone/grupo-c/client/neighbor-client:v2 \
  --build-arg VITE_API_URL="http://localhost:3000/api" .
```

---

### **Running with Docker Compose**

Start all services:

```bash
docker-compose up -d
```

Or using podman-compose:

```bash
podman-compose up -d
```

View logs:

```bash
podman-compose logs -f
```

Stop services:

```bash
podman-compose down
```

Restart services:

```bash
podman-compose restart
```

Access the application at:

> **[https://localhost:8443/](https://localhost:8443/)**

Or using your server IP:

> **[https://192.168.0.9:8443/](https://192.168.0.9:8443/)**

---

### **Changing API URL Without Rebuilding**

The API URL can be changed at runtime without rebuilding the Docker image by editing `public/config.js`:

1. Edit `public/config.js`:

    ```javascript
    window.__API_URL__ = 'https://192.168.0.9:8444/api';
    ```

2. Restart the services:
    ```bash
    podman-compose down && podman-compose up -d
    ```

The `config.js` file is mounted as a volume, so changes take effect immediately after restarting.

---

### **Pushing the Image**

After building, push the image to the registry:

```bash
docker login registry.gitlab.com
docker push registry.gitlab.com/jala-university1/cohort-3/es.cssd-245.ga.t2.25.m2/sa/capstone/grupo-c/client/neighbor-client:v2
```

Or using podman:

```bash
podman login registry.gitlab.com
podman push registry.gitlab.com/jala-university1/cohort-3/es.cssd-245.ga.t2.25.m2/sa/capstone/grupo-c/client/neighbor-client:v2
```

---

### **Nginx Configuration Files**

- **`nginx/nginx-static.conf`** - Used by the `frontend` service to serve static files
- **`nginx/frontend.conf`** - Used by the `lb` service for SSL termination and proxying to the frontend service
- **`nginx/certs/`** - Directory containing SSL certificates (mounted as volume)
