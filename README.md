# Proyecto Orquestado con Docker — TechStore (React + Django + MySQL)

Aplicación Full Stack (**React + Vite** en el frontend, **Django REST Framework + JWT + Swagger** en el backend y **MySQL 8** como base de datos) completamente empaquetada y orquestada con **Docker Compose**.

## Arquitectura de Contenedores

- **`db` (`mysql:8`)**: Base de datos MySQL con persistencia mediante el volumen nombrado `mysql_data`.
- **`backend` (`./backend/Dockerfile`)**: API REST en Django + Swagger conectada a MySQL por la red interna `app-network`. Ejecuta automáticamente las migraciones y carga datos iniciales al arrancar.
- **`frontend` (`./frontend/Dockerfile`)**: Interfaz web en React + Vite escuchando en `0.0.0.0:5173`.

## Requisitos Previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y en ejecución.

## Instrucciones de Instalación y Ejecución

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/LovableRelic000/RA4.git
   cd RA4
   ```

2. **Configurar las variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. **Construir y levantar todos los contenedores:**
   ```bash
   docker compose up --build -d
   ```

4. **Verificar que los 3 contenedores estén en ejecución:**
   ```bash
   docker ps
   ```

5. **Acceder a los servicios en el navegador:**
   - **Frontend (React):** http://localhost:5173
   - **Backend (Django Swagger API):** http://localhost:8000 (también disponible en http://localhost:8000/swagger/)

## Prueba de Persistencia de Datos

1. Registra un nuevo usuario desde el Frontend en http://localhost:5173.
2. Apaga y elimina los contenedores (sin borrar volúmenes):
   ```bash
   docker compose down
   ```
3. Vuelve a encender el stack:
   ```bash
   docker compose up -d
   ```
4. Verifica que el usuario registrado sigue existiendo y puede iniciar sesión normalmente gracias al volumen `mysql_data`.
