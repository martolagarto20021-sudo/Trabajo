# Herramientas Master — ERP de taller

Sistema completo (frontend + backend + base de datos) para gestionar inventario,
categorías, clientes, ventas y reportes de un taller de herramientas.

Diseño con identidad propia estilo **"plano técnico / ficha de ingeniería"**:
paleta azul plano + cian + ámbar, líneas de cota punteadas como elemento de firma,
marcas de registro en las esquinas, y una tipografía técnica (Sora + IBM Plex Mono).

## Stack

- **Backend:** Node.js + Express + `node:sqlite` (motor SQLite nativo de Node, sin
  dependencias de compilación) + JWT para autenticación + bcrypt para contraseñas.
- **Frontend:** React + Vite + React Router + Tailwind CSS v4 + Recharts (gráficos)
  + jsPDF (exportar reportes en PDF).
- **Base de datos:** SQLite (archivo `backend/herramientas_master.db`, se crea y
  se llena con datos de ejemplo automáticamente la primera vez que arranca el servidor).

> Se usó `node:sqlite` en vez de PostgreSQL/Docker para que el proyecto corra de
> inmediato sin instalar nada más. Si necesitas la versión con PostgreSQL + Docker
> Compose (para mantener el mismo stack que UDIPSAI), dile a Claude y se genera esa
> variante.

## Requisitos

- **Node.js 22.5 o superior** (por el módulo nativo `node:sqlite`). Verifica con `node -v`.
  Si tienes una versión menor, instala una reciente con [nvm](https://github.com/nvm-sh/nvm):
  ```
  nvm install 22
  nvm use 22
  ```

## Instalación y ejecución

Desde la carpeta raíz del proyecto:

```bash
npm run install:all   # instala backend y frontend
npm run dev           # levanta API (puerto 4000) y frontend (puerto 5173) juntos
```

Abre **http://localhost:5173** en el navegador.

Si prefieres correr cada parte por separado (dos terminales):

```bash
# Terminal 1
cd backend
npm install
npm run dev

# Terminal 2
cd frontend
npm install
npm run dev
```

## Credenciales de acceso

```
Correo:      admin@herramientasmaster.com
Contraseña:  Taller2026*
```

Puedes cambiar esta contraseña editando el seed en `backend/db.js` (función `seed()`)
o agregando un endpoint de administración de usuarios más adelante.

## Estructura del proyecto

```
hm-erp/
├── backend/
│   ├── server.js            # punto de entrada Express
│   ├── db.js                 # esquema SQLite + datos de ejemplo (seed)
│   ├── middleware/auth.js    # verificación de JWT
│   ├── utils.js               # helpers de validación
│   └── routes/
│       ├── auth.js
│       ├── productos.js
│       ├── categorias.js
│       ├── clientes.js
│       ├── ventas.js
│       └── reportes.js       # incluye exportación CSV
└── frontend/
    └── src/
        ├── api/client.js      # cliente fetch con JWT
        ├── context/AuthContext.jsx
        ├── components/        # UI compartida (botones, modales, sidebar…)
        └── pages/              # Login, Dashboard, Productos, Categorías, Clientes, Ventas, Reportes
```

## Funcionalidades

- **Login con JWT**, sesión persistida en el navegador (`localStorage`), rutas
  protegidas que redirigen a `/login` si no hay sesión.
- **Validaciones** en cliente (mensajes inmediatos) y en servidor (nunca confía
  solo en el frontend): nombre obligatorio, precio y stock numéricos ≥ 0, email
  con formato válido, identificación de cliente única, stock suficiente antes
  de confirmar una venta, etc.
- **Productos, Categorías, Clientes:** CRUD completo con confirmación antes de eliminar.
- **Ventas:** carrito con validación de stock disponible en tiempo real; al confirmar,
  descuenta el stock automáticamente y registra la venta.
- **Reportes:** filtro por rango de fechas, gráfico de ingresos por día, top de
  productos vendidos, y **descarga en CSV y PDF**.
- **Base de datos real:** todo se guarda en SQLite; los datos sobreviven a reinicios
  del servidor.

## Notas para la entrega académica

- Si tu curso pide específicamente PostgreSQL + Docker Compose (como en UDIPSAI),
  este backend se puede migrar cambiando `db.js` por un cliente `pg` y agregando
  un `docker-compose.yml` — la estructura de rutas y validaciones se mantiene igual.
- Si necesitas TypeScript en el frontend, la migración es directa ya que los
  componentes están organizados por responsabilidad única.
