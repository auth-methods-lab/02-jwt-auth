# 02 · JWT Auth (autenticación stateless con JSON Web Tokens)

Implementación de autenticación basada en **JWT (JSON Web Tokens)**: el servidor no guarda estado de sesión — toda la información necesaria viaja firmada en el propio token.

Los datos de usuario se almacenan en **PostgreSQL**. No se necesita Redis ni ningún almacenamiento de sesiones.

Este proyecto forma parte de [`auth-methods-lab`](../README.md), un laboratorio para aprender todos los métodos de autenticación implementando cada uno por separado.

---

## 🧠 ¿Cómo funciona este método?

1. El usuario se registra con email y contraseña. La contraseña se guarda hasheada con bcrypt (con prehash SHA-256).
2. En el login, el servidor valida las credenciales y genera un **JWT firmado** con una clave secreta (`ACCESS_TOKEN_SECRET`).
3. El servidor devuelve el token en el body de la respuesta. El cliente lo almacena (memoria, localStorage, etc.) y lo envía en cada request en el header `Authorization: Bearer <token>`.
4. En cada request protegida, el middleware `requireAuth` verifica la firma del token y su expiración **sin consultar ninguna base de datos** — solo criptografía.
5. En el logout, el cliente simplemente descarta el token. El servidor no hace nada.

A diferencia de session-based auth, **el servidor no mantiene estado** — la validación es puramente criptográfica y no requiere ninguna consulta a DB ni a Redis.

---

## ⚠️ Limitación fundamental de JWT stateless

Al no haber estado en el servidor, **no es posible invalidar un token antes de que expire**. Si un token es robado o un usuario es baneado, el token sigue siendo válido hasta su expiración.

Esta es la razón por la que en producción se suelen usar **access tokens de corta duración** (15 minutos) combinados con **refresh tokens** — que es exactamente lo que implementaremos en `03-jwt-refresh-tokens`.

---

## 🗄️ Modelo de datos

### PostgreSQL — `users`

| Campo | Tipo | Notas |
|---|---|---|
| `id` | UUID PK | Generado con `uuid_generate_v4()` |
| `email` | VARCHAR(255) UNIQUE NOT NULL | |
| `password_hash` | VARCHAR(255) NOT NULL | bcrypt con prehash SHA-256 |
| `created_at` | TIMESTAMP DEFAULT now() | |
| `updated_at` | TIMESTAMP DEFAULT now() | Auto-actualizado por trigger |

No hay tabla de sesiones. El JWT lleva embebido el `userId` y cualquier dato necesario para identificar al usuario:

```json
// JWT payload (decodificado)
{
  "sub": "161c0b73-9898-408a-89a2-94069eeed8f7",
  "email": "user@example.com",
  "iat": 1751234567,
  "exp": 1751238167
}
```

---

## 🔌 Endpoints

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| `POST` | `/auth/register` | Crea un usuario nuevo | No |
| `POST` | `/auth/login` | Verifica credenciales y devuelve JWT | No |
| `POST` | `/auth/logout` | Logout en cliente (el servidor no hace nada) | Sí |
| `GET` | `/users/me` | Devuelve el usuario autenticado | Sí |
| `GET` | `/health` | Health check de Postgres | No |

### `POST /auth/register`

```json
// Request
{
  "username": "user@example.com",
  "password": "Password123!"
}

// Response 201
{
  "message": "User registered successfully",
  "user": {
    "id": "161c0b73-9898-408a-89a2-94069eeed8f7",
    "email": "user@example.com"
  }
}
```

### `POST /auth/login`

```json
// Request
{
  "username": "user@example.com",
  "password": "Password123!"
}

// Response 200
{
  "message": "Login successful",
  "user": {
    "id": "161c0b73-9898-408a-89a2-94069eeed8f7",
    "email": "user@example.com"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### `GET /users/me`

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```json
// Response 200
{
  "user": {
    "id": "161c0b73-9898-408a-89a2-94069eeed8f7",
    "email": "user@example.com"
  }
}
```

### `POST /auth/logout`

```json
// Response 200
// El servidor no invalida nada — el cliente debe descartar el token
{
  "message": "Logout successful"
}
```

---

## 🛠️ Stack

- **Node.js + Express**
- **PostgreSQL** — datos de usuarios (persistente)
- **`jsonwebtoken`** — generación y verificación de JWT
- **`bcrypt`** — hash de contraseñas
- **`crypto` (Node nativo)** — prehash SHA-256
- **`postgres.js`** — cliente PostgreSQL
- **`zod`** — validación de inputs
- **`cors`** — configuración de CORS

---

## 📂 Estructura del proyecto

```
02-jwt-auth/
├── src/
│   ├── database/
│   │   └── database.manager.js   # Singleton Postgres
│   ├── auth/
│   │   ├── auth.controller.js
│   │   ├── auth.middleware.js    # requireAuth (verifica JWT)
│   │   ├── auth.repository.js   # Queries Postgres
│   │   ├── auth.routes.js
│   │   ├── auth.schema.js       # Validación Zod
│   │   └── auth.service.js
│   ├── health/
│   │   ├── health.controller.js
│   │   ├── health.repository.js
│   │   ├── health.routes.js
│   │   └── health.service.js
│   └── index.js
├── .env.example
├── .gitignore
├── .npmrc
├── package.json
└── README.md
```

---

## 🚀 Cómo ejecutar

### 1. Levanta PostgreSQL

```bash
# Iniciación externa en el servidor
```

### 2. Instala dependencias

```bash
cd 02-jwt-auth
pnpm install
```

### 3. Configura las variables de entorno

```bash
cp .env.example .env
```

```env
HOST=localhost
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_NAME=jwt_auth
DB_USER=postgres
DB_PASSWORD=
DB_POOL_MAX=10
DB_IDLE_TIMEOUT=30
DB_CONNECT_TIMEOUT=10

ACCESS_TOKEN_SECRET=change-me-in-production
ACCESS_TOKEN_EXPIRES_IN=1h

NODE_ENV=development
```

### 4. Levanta el servidor

```bash
pnpm run dev
```

Disponible en `http://localhost:3001`.

---

## 🔍 Inspeccionar un JWT

Puedes decodificar cualquier token en [jwt.io](https://jwt.io) para ver su payload. Recuerda que el payload es **solo Base64** — no está cifrado, cualquiera puede leerlo. Por eso nunca metas información sensible en el JWT (passwords, datos bancarios, etc.).

```bash
# Decodificar un JWT manualmente en terminal (sin verificar firma)
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sss" \
  | cut -d. -f2 \
  | base64 -d 2>/dev/null
```

---

## 🔒 Consideraciones de seguridad

- Las contraseñas se hashean con **bcrypt** precedido de un **prehash SHA-256** para evitar la truncación silenciosa a 72 bytes.
- El JWT se firma con **HS256** (HMAC-SHA256) usando `ACCESS_TOKEN_SECRET`. En producción usa un secret de al menos 256 bits generado aleatoriamente.
- El token viaja en el header `Authorization: Bearer`, nunca en la URL (quedaría en logs del servidor).
- El payload del JWT **no está cifrado** — solo firmado. No incluyas datos sensibles en él.
- El logout es responsabilidad del cliente — el servidor no puede invalidar tokens emitidos. Para invalidación real, usa `03-jwt-refresh-tokens` con una blacklist o rotación.
- Los inputs se validan con Zod antes de cualquier operación de negocio.

---

## 🏗️ Casos de uso reales

**APIs públicas consumidas por terceros**
El cliente puede ser cualquier cosa (app móvil, SPA, servicio externo) en cualquier dominio. JWT no depende de cookies ni del mismo origen, lo que lo hace ideal para APIs abiertas.

**Arquitecturas de microservicios**
Cada microservicio puede verificar el JWT de forma independiente sin consultar una DB centralizada de sesiones. El token viaja entre servicios y cualquiera de ellos puede validarlo con la clave pública (si usas RS256).

**SPAs (Single Page Applications)**
El frontend gestiona el token en memoria y lo adjunta en cada request. No hay dependencia del servidor para saber si el usuario está autenticado.

**Mobile apps**
Las apps móviles no tienen gestión de cookies nativa como el navegador. JWT en el header `Authorization` es el estándar para autenticación en apps iOS y Android.

**Autenticación temporal y enlaces de un solo uso**
JWT es útil para generar tokens de corta duración con un propósito específico: restablecer contraseña, verificar email, invitaciones, etc.

---

## ⚖️ Comparativa con Session Auth

| | Session Auth (`01`) | JWT Auth (`02`) |
|---|---|---|
| Estado en servidor | ✅ Redis/DB | ❌ Stateless |
| Invalidación inmediata | ✅ | ❌ |
| Escalabilidad horizontal | Requiere Redis compartido | ✅ Sin infraestructura extra |
| Múltiples dominios | ❌ Cookies same-origin | ✅ Header Authorization |
| Consulta a DB por request | ✅ (Redis) | ❌ Solo criptografía |
| Tamaño por request | Cookie pequeña | Token ~200-500 bytes |
| Ideal para | Monolitos, ecommerces | APIs, microservicios, móvil |

---

## ✅ Cuándo usar este método (y cuándo no)

**Úsalo cuando:**
- Tienes una API consumida por clientes en distintos dominios o plataformas.
- Tu arquitectura es stateless por diseño (microservicios, serverless).
- Necesitas autenticación entre servicios sin estado compartido.
- Desarrollas una app móvil o una SPA desacoplada del backend.

**Evítalo cuando:**
- Necesitas invalidar sesiones de forma inmediata (usa `03-jwt-refresh-tokens` con blacklist o session-based auth).
- El token puede crecer mucho por el payload y penalizar cada request.
- No puedes garantizar que el cliente almacena el token de forma segura.

---

## 📄 Licencia
© 2026 Israel Luque. Todos los derechos reservados.
