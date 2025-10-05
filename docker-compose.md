version: '3.8'

services:
  # PostgreSQL Database with PostGIS
  database:
    image: postgis/postgis:14-3.2
    container_name: nasa_db
    environment:
      POSTGRES_DB: nasa_explorer
      POSTGRES_USER: nasa_user
      POSTGRES_PASSWORD: nasa_pass
      POSTGRES_HOST_AUTH_METHOD: trust
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - nasa_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U nasa_user -d nasa_explorer"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: nasa_redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - nasa_network
    command: redis-server --appendonly yes

  # Backend API (FastAPI)
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: nasa_backend
    environment:
      - DATABASE_URL=postgresql://nasa_user:nasa_pass@database:5432/nasa_explorer
      - REDIS_URL=redis://redis:6379
      - NASA_API_KEY=${NASA_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
      - ENVIRONMENT=development
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
      - ./data:/app/data
      - ./tiles:/app/tiles
    depends_on:
      database:
        condition: service_healthy
      redis:
        condition: service_started
    networks:
      - nasa_network
    restart: unless-stopped

  # Image Processing Service
  image_processor:
    build:
      context: ./image-processor
      dockerfile: Dockerfile
    container_name: nasa_processor
    environment:
      - DATABASE_URL=postgresql://nasa_user:nasa_pass@database:5432/nasa_explorer
      - REDIS_URL=redis://redis:6379
      - PROCESSING_WORKERS=4
    volumes:
      - ./data:/app/data
      - ./tiles:/app/tiles
    depends_on:
      - database
      - redis
    networks:
      - nasa_network
    restart: unless-stopped

  # WebSocket Server (Node.js)
  websocket:
    build:
      context: ./realtime
      dockerfile: Dockerfile
    container_name: nasa_websocket
    environment:
      - DATABASE_URL=postgresql://nasa_user:nasa_pass@database:5432/nasa_explorer
      - REDIS_URL=redis://redis:6379
      - CORS_ORIGIN=http://localhost:3000
    ports:
      - "3001:3001"
    depends_on:
      - database
      - redis
    networks:
      - nasa_network
    restart: unless-stopped

  # Frontend (React)
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: nasa_frontend
    environment:
      - REACT_APP_API_URL=http://localhost:8000
      - REACT_APP_WS_URL=ws://localhost:3001
      - REACT_APP_NASA_API_KEY=${NASA_API_KEY}
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend
      - websocket
    networks:
      - nasa_network
    restart: unless-stopped

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: nasa_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deployment/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./deployment/nginx/ssl:/etc/nginx/ssl
      - ./tiles:/var/www/tiles
    depends_on:
      - frontend
      - backend
      - websocket
    networks:
      - nasa_network
    restart: unless-stopped

  # MinIO (S3-compatible storage)
  minio:
    image: minio/minio:latest
    container_name: nasa_minio
    command: server /data --console-address ":9001"
    environment:
      - MINIO_ROOT_USER=nasa_admin
      - MINIO_ROOT_PASSWORD=nasa_password
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data
    networks:
      - nasa_network
    restart: unless-stopped

  # Monitoring with Prometheus
  prometheus:
    image: prom/prometheus:latest
    container_name: nasa_prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    networks:
      - nasa_network
    restart: unless-stopped

  # Grafana for metrics visualization
  grafana:
    image: grafana/grafana:latest
    container_name: nasa_grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    ports:
      - "3030:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - nasa_network
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  minio_data:
  prometheus_data:
  grafana_data:

networks:
  nasa_network:
    driver: bridge