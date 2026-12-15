# LoLStats

[English](README.md) · **Español**

[![CI](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml/badge.svg)](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-6%20%7C%207-3178c6)
![Node.js](https://img.shields.io/badge/Node.js-24-5fa04e)
![MySQL](https://img.shields.io/badge/MySQL-8.4-00758f)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-8b5cf6)](LICENSE)

Un panel full-stack de estadísticas de League of Legends para mi propia cuenta (**M0n0kuum44#SSJ**, EUW), hecho con React, TypeScript, Node.js y la API oficial de Riot Games.

**Demo:** https://lolstats-mk.duckdns.org

<p align="center">
  <img src="docs/screenshots/overview.webp" alt="Resumen del perfil con los dos rangos, la maestría, la forma reciente y el historial agrupado en sesiones de juego" width="100%">
</p>

Un worker en segundo plano descarga todas las partidas clasificatorias de la temporada, además de mis rangos, la maestría de campeones y las líneas de tiempo de las partidas, y lo guarda todo en MySQL. Una API REST convierte esos datos en estadísticas, una puntuación de rendimiento, enfrentamientos, consejos y builds de campeones, y una aplicación React lo muestra en un panel inspirado en OP.GG, u.gg y DeepLoL. El navegador nunca habla con la API de Riot: la clave solo está en el servidor.

**Contenido:** [Lo más destacado](#lo-más-destacado) · [Funciones](#funciones) · [Arquitectura](#arquitectura) · [API](#api) · [Tecnologías](#tecnologías) · [Puesta en marcha](#puesta-en-marcha) · [Desarrollo y tests](#desarrollo-y-tests) · [Decisiones de diseño](#decisiones-de-diseño)

## Lo más destacado

- **Proyecto completo de principio a fin:** ingesta de datos de una API externa, base de datos relacional, API REST por capas, SPA en React, tests, CI/CD y despliegue en producción.
- **Worker que respeta los límites de la API:** cuatro tareas programadas detrás de un limitador de ventana deslizante (18 peticiones por segundo y 95 cada 2 minutos). Solo piden lo que aún no está guardado, y un script aparte descarga la temporada entera.
- **Métricas explicables:** la puntuación de rendimiento de 0 a 10 y los consejos del coach son reglas transparentes, con tests y con su desglose a la vista, no una caja negra.
- **IA solo donde aporta:** un resumen opcional escrito en segundo plano a partir de estadísticas ya calculadas. La aplicación funciona sin ella.
- **Privacidad desde el diseño:** las skins y el historial de la cuenta salen de la exportación de datos personales de Riot, reducida a identificadores y fechas antes de que nada llegue a la base de datos.
- **Accesible y responsive:** navegación con teclado, etiquetas para lectores de pantalla, vista de tabla para las gráficas y animaciones que respetan la opción de reducir movimiento.
- **Entrega automatizada:** cada push a `main` pasa el lint, los tests y los builds, construye las imágenes de Docker y despliega en una máquina virtual de Oracle Cloud por SSH.

## Funciones

Un filtro de cola (SoloQ+Flex, SoloQ o Flex) se aplica al resumen, los campeones, las gráficas de rendimiento y el coach, y la elección se recuerda.

### Resumen

- **Rangos:** rango actual en cada cola con su emblema, LP que faltan para la siguiente división y el rango más alto alcanzado.
- **Forma reciente:** porcentaje de victorias, KDA medio, puntuación y posiciones de las últimas 20 partidas, además de mis 3 campeones con más maestría.
- **Historial:** las últimas 100 partidas, filtrables por resultado y posición y agrupadas en **sesiones de juego** (partidas con menos de una hora entre ellas), cada una con su balance y su duración.
- **Puntuación de rendimiento (0-10):** pondera KDA, muertes, visión, CS o asistencias según la posición, además del resultado.

Al abrir una partida se ve:

- **Marcador:** los 10 jugadores con su rango actual, hechizos, runas, objetos finales, daño, oro, CS y visión, además del MVP.
- **Reparto por equipos:** comparación de los dos equipos en asesinatos, oro, daño y visión, y la parte de cada jugador en su equipo.
- **Gráfica de diferencia de oro:** la ventaja minuto a minuto, con los objetivos de cada equipo.
- **Desglose de la puntuación:** los puntos que suma cada parte y el objetivo con el que se compara.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/scoreboard.webp" alt="Partida desplegada con el marcador de los 10 jugadores, el reparto de daño, la gráfica de diferencia de oro con los objetivos y el desglose de la puntuación" width="520"></td>
    <td align="center"><img src="docs/screenshots/mobile.webp" alt="Resumen del perfil en una pantalla de móvil" width="320"></td>
  </tr>
  <tr>
    <td align="center"><sub>Detalle de una partida</sub></td>
    <td align="center"><sub>Versión móvil</sub></td>
  </tr>
</table>

### Campeones y builds

La pestaña **Campeones** muestra todos los que he jugado esta temporada, con buscador y orden por partidas, porcentaje de victorias o KDA.

Al pulsar el icono de un campeón se abre `/campeon/:champion` con la build recomendada para cada posición: runas, hechizos, objetos iniciales, build principal, botas, objetos finales y orden de habilidades, cada opción con su porcentaje de victorias y su número de partidas. Las builds se calculan con los 10 jugadores de cada partida guardada: las mías y una muestra de partidas de Master+ de EUW que el worker recoge cada hora y conserva 14 días.

Debajo de la build, **mis enfrentamientos** con ese campeón muestran mi balance contra cada rival de línea, ordenados por los más jugados o los más difíciles.

<p align="center">
  <img src="docs/screenshots/build.webp" alt="Página de la build de Nami con runas, hechizos, objetos, orden de habilidades y mis enfrentamientos" width="100%">
</p>

### Rendimiento

- **Evolución del rango** en 7, 30 o 90 días, y tendencias de KDA, CS por minuto y visión.
- **Mi estilo de juego:** las últimas 20 partidas frente a toda la temporada en 8 métricas, además del porcentaje de victorias en el lado azul y en el rojo.
- **Victorias por hora del día**, con las horas de menos de 10 partidas atenuadas.
- **Calendario de actividad:** los días que jugué cada año, con la racha más larga y el mes con más días.

<p align="center">
  <img src="docs/screenshots/performance.webp" alt="Pestaña Rendimiento con la evolución del rango, la tendencia del KDA, la tabla de estilo de juego, las victorias por hora y el calendario de actividad" width="100%">
</p>

### Colección

Todas mis skins con su ilustración y la fecha en que las conseguí, filtrables por campeón y con sus cromas en un desplegable. También muestra las skins por año, los campeones con más skins y mi primer campeón, y la cabecera indica desde cuándo juego.

La API de Riot no ofrece estos datos, así que salen de la [exportación de datos personales de Riot](#opcional-importar-tu-exportación-de-datos-de-riot).

<p align="center">
  <img src="docs/screenshots/collection.webp" alt="Pestaña Colección con los totales de skins, cromas y campeones, las skins por año y la galería" width="100%">
</p>

### Coach

Compara mis estadísticas con las de mi rival de línea (diferencia de oro, muertes, CS, visión y participación en kills) y elige hasta 3 cosas que mejorar, mis puntos fuertes y un objetivo semanal.

Un resumen opcional con IA relaciona esos números con mis mejores campeones, mi tendencia reciente y los rivales que más me cuestan. El worker lo escribe en segundo plano una vez al día para cada cola, así que la pestaña se abre al instante incluso con modelos gratuitos lentos.

<p align="center">
  <img src="docs/screenshots/coach.webp" alt="Pestaña Coach con el resumen de la IA, el objetivo semanal, los puntos fuertes y los consejos" width="100%">
</p>

## Arquitectura

```mermaid
flowchart LR
    riot[API de Riot] -->|tareas programadas| worker
    ddragon[Data Dragon] -->|campeones| worker
    worker -->|Prisma| db[(MySQL)]
    worker <-->|resumen opcional| ai[Modelo de IA]
    export[Exportación de Riot] -->|script de importación| db
    api["API REST<br>Express"] -->|Prisma| db
    ddragon -->|objetos y runas| api
    web["SPA de React<br>servida por nginx"] -->|/api| api
    user((Navegador)) --> web
```

Cuatro servicios en Docker Compose:

| Servicio | Qué hace | Puerto local |
| --- | --- | --- |
| `db` | MySQL 8.4 con un volumen para los datos | 3308 |
| `worker` | Tareas programadas con node-cron | — |
| `api` | API REST con Express, limitada a 60 peticiones por minuto y cliente | 3000 |
| `web` | nginx sirve el build de React y redirige `/api` al contenedor `api` | 8080 |

Las tareas del worker:

| Tarea | Cuándo |
| --- | --- |
| Mis rangos, partidas, marcadores, líneas de tiempo, builds y los rangos de los demás jugadores | Cada 30 minutos |
| Partidas de alto elo para las builds | Cada hora |
| Resúmenes del coach con IA, solo si faltan los de hoy | Dos veces por hora |
| Datos de los campeones | Cada noche |

El servidor se divide en capas: `routes` → `controllers` (validación con Zod) → `services` (cálculos) → `repositories` (consultas con Prisma). `api` y `worker` comparten el mismo código.

```text
lol-stats/
├── server/
│   ├── prisma/          # esquema y migraciones
│   └── src/             # API, worker, cliente de Riot, sincronización y scripts
├── web/
│   └── src/             # aplicación React: páginas, componentes, hooks y utilidades
├── docs/screenshots/
└── compose.yaml
```

## API

| Endpoint | Devuelve |
| --- | --- |
| `GET /api/health` | Estado de la API, que se muestra en el pie de página |
| `GET /api/meta` | Región, parche y hora de la última sincronización |
| `GET /api/summary` | Jugador, rangos, rango más alto y forma reciente |
| `GET /api/matches` | Historial paginado con mis hechizos, runas y objetos |
| `GET /api/matches/:matchId/scoreboard` | Los 10 jugadores de una partida con su rango en caché, hechizos, runas y objetos |
| `GET /api/matches/:matchId/timeline` | Ventaja de oro por minuto y objetivos, desde el punto de vista de mi equipo |
| `GET /api/champions` | Estadísticas por campeón |
| `GET /api/champions/:championKey/build?position=` | Build recomendada para un campeón |
| `GET /api/champions/:championKey/matchups?position=` | Mi balance contra cada rival de línea con ese campeón |
| `GET /api/champion-list` | Nombres e iconos de los campeones para el buscador |
| `GET /api/masteries` | Campeones con más maestría |
| `GET /api/rank-history` | Registro diario de LP |
| `GET /api/trends` | KDA, CS por minuto y visión por partida |
| `GET /api/playstyle` | Últimas 20 partidas frente a la temporada, por lado del mapa y por hora |
| `GET /api/coach` | Informe del coach |
| `GET /api/coach/summary` | Resumen del informe con IA, escrito por el worker una vez al día |
| `GET /api/account` | Fecha de creación de la cuenta y primer campeón |
| `GET /api/collection` | Skins con sus cromas y fechas, y los totales |
| `GET /api/activity` | Días jugados, según las partidas guardadas y la exportación de datos |

Los endpoints de estadísticas clasificatorias aceptan `?queue=`.

## Tecnologías

- **Frontend:** React 19, TypeScript, Vite, React Router, Tailwind CSS 4, TanStack Query y Recharts.
- **Backend:** Node.js 24, Express 5, TypeScript, Zod, Prisma 7 y node-cron.
- **Base de datos:** MySQL 8.4.
- **Tests:** Vitest, Supertest y Testing Library.
- **DevOps:** Docker Compose, nginx, GitHub Actions y una máquina virtual ARM de Oracle Cloud con Caddy para HTTPS.

## Puesta en marcha

Requisitos: Docker con Docker Compose, Node.js 24 y una clave de la API de Riot ([developer.riotgames.com](https://developer.riotgames.com)).

1. Clona el repositorio y crea el archivo de variables de entorno:

   ```bash
   git clone https://github.com/MK-1379/lol-stats.git
   cd lol-stats
   cp .env.example .env
   ```

2. Rellena el `.env`:

   | Variable | Valor |
   | --- | --- |
   | `RIOT_API_KEY` | Tu clave de la API de Riot |
   | `RIOT_GAME_NAME`, `RIOT_TAG_LINE` | Tu Riot ID, sin la `#` |
   | `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` | Las contraseñas que quieras |
   | `DATABASE_URL` | La conexión desde tu equipo: `mysql://lolstats:<MYSQL_PASSWORD>@localhost:3308/lolstats` |
   | `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | Opcionales. Cualquier proveedor con una API compatible con la de OpenAI; sin clave, la aplicación funciona sin el resumen de IA |
   | `HIGH_ELO_MATCHES_PER_RUN`, `RANK_REFRESH_PER_RUN` | Opcionales. Límites de partidas de alto elo y de consultas de rango en cada ejecución; `0` las desactiva |

3. Arranca la base de datos y aplica las migraciones:

   ```bash
   docker compose up -d db
   cd server
   npm ci
   npx prisma migrate deploy
   cd ..
   ```

4. Arranca el resto de servicios y abre http://localhost:8080:

   ```bash
   docker compose up -d --build
   ```

La primera sincronización empieza al arrancar el worker. Puedes seguirla con `docker compose logs -f worker`.

### Opcional: descargar toda la temporada

Para el worker y ejecuta el script. Respeta los límites de la API, así que puede tardar un buen rato:

```bash
docker compose stop worker
docker compose run --rm worker node dist/scripts/sync-season.js
docker compose start worker
```

### Opcional: importar tu exportación de datos de Riot

La colección, la antigüedad de la cuenta y los días más antiguos del calendario necesitan la exportación de datos personales que Riot envía si la pides. Descomprímela fuera del repositorio y ejecuta:

```bash
cd server
npx prisma generate
npx tsx src/scripts/extract-riot-export.ts <carpeta-descomprimida>
npx tsx src/scripts/import-riot-export.ts
```

El primer script lee solo tres archivos de la exportación y genera `riot-export.json` (ignorado por Git) con identificadores y fechas. El segundo añade los nombres desde Data Dragon y sustituye la importación anterior.

## Desarrollo y tests

Arranca solo la base de datos con Docker y después cada parte en su propia terminal:

```bash
docker compose up -d db
cd server && npm ci && npx prisma generate && npm run dev
cd web && npm ci && npm run dev
```

El frontend se abre en http://localhost:5173 y Vite redirige `/api` a la API.

```bash
cd server && npm test
cd web && npm test
```

- **Servidor (189 tests):** rutas de la API con Supertest y repositorios simulados, el limitador de peticiones, las tareas de sincronización, la descarga de la temporada, las reglas del coach, las builds, los enfrentamientos, la gráfica de oro, el estilo de juego, la importación de datos y los clientes de Riot, Data Dragon y la IA con `fetch` simulado.
- **Web (158 tests):** la fórmula de la puntuación, las sesiones de juego, el reparto por equipos, las utilidades del calendario y de la colección, y los componentes con Testing Library.

Los tests no necesitan una clave real de Riot. En cada pull request y en cada push a `main`, GitHub Actions ejecuta los tests y los builds de las dos partes, pasa el lint del frontend y construye las imágenes de Docker; en `main`, además, despliega.

## Decisiones de diseño

- **Una sola cuenta.** La clave personal de Riot está pensada para mostrar tus propias estadísticas y tiene límites bajos (100 peticiones cada 2 minutos). Buscar a cualquier jugador, como hace OP.GG, necesita una clave de producción, que ya he solicitado.
- **Un limitador compartido.** Todas las llamadas del worker a Riot pasan por un mismo limitador de ventana deslizante, así que las líneas de tiempo, los rangos y las partidas de alto elo no pueden superar juntos los límites de la clave. Por eso mismo, la temporada se descarga con el worker parado.
- **Las líneas de tiempo se guardan, no se vuelven a descargar.** Son archivos grandes, así que el worker conserva solo la ventaja de oro por minuto y los objetivos, 20 partidas por ejecución.
- **Registros de rango.** Riot no ofrece el historial de LP, así que el worker guarda el rango en cada sincronización. La gráfica de LP y el rango más alto empiezan cuando arrancó el worker.
- **Builds a partir de partidas guardadas, sin scraping.** Se calculan con datos que la aplicación ya tiene y una muestra limitada de alto elo, para no superar los límites de la API.
- **Los rangos de los jugadores salen de una caché, nunca de la petición.** Mostrar el rango de 10 jugadores costaría 10 llamadas a Riot por cada partida abierta. El worker actualiza una caché con los jugadores de mis partidas recientes (entradas de más de 12 horas y 40 llamadas como máximo por ejecución) y la API solo lee MySQL. El rango que se ve es el actual, porque Riot no tiene historial.
- **La puntuación y los consejos del coach no son IA.** Son reglas que se pueden comprobar en cada partida. El modelo solo escribe el resumen, que se guarda en MySQL: si una llamada falla, se queda el texto anterior y el worker lo reintenta más tarde.
- **La exportación de datos se reduce antes de importarla.** Contiene mucho más que skins, así que un primer script extrae solo lo que muestra la aplicación. Los reembolsos se descuentan, y el calendario combina los días de conexión de la exportación con las partidas guardadas, así que se mantiene al día sin pedir otra.
- **Diseño visual.** Un tema morado oscuro con una luz ambiental lenta y otra que sigue al cursor dentro de cada panel. El efecto usa un único listener de `pointermove` y variables CSS, así que nunca vuelve a renderizar React, y se desactiva en pantallas táctiles.
- Las partidas de menos de 5 minutos (remakes) no se guardan.

## Próximos pasos

- Buscar jugadores por Riot ID, cuando Riot apruebe la clave de producción.

## Aviso legal

LoLStats no está respaldado por Riot Games y no refleja las opiniones de Riot Games ni de nadie oficialmente involucrado en la producción o gestión de las propiedades de Riot Games. Riot Games y todas las propiedades asociadas son marcas comerciales o marcas registradas de Riot Games, Inc.

## Licencia

El código fuente se publica bajo la [licencia MIT](LICENSE).
