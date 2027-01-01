# Inbox unificado de pendientes

Inbox local para reuniones, tickets y actividades. Incluye un apartado de cuentas para vincular Google Calendar, Notion y Jira desde el navegador y elegir el origen cuyas actividades se muestran.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS

## Cómo ejecutar

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Vincular Notion

1. Entra en [Cuentas](http://localhost:3000/cuentas).
2. Si tu conexión es interna, pega el token de la API y pulsa **Vincular con token**.
3. Si tu conexión es OAuth pública, guarda el OAuth Client ID y el OAuth Client Secret, con redirect URI `http://localhost:3000/api/auth/notion/callback`, y pulsa **Vincular cuenta de Notion**.
4. Comparte con la conexión las bases de datos que quieras usar.
5. Elige el proyecto cuyas actividades deben aparecer en el inbox.

## Vincular Google Calendar

1. Entra en [Cuentas](http://localhost:3000/cuentas).
2. Crea un cliente OAuth de aplicación web en [Google Cloud](https://console.cloud.google.com/apis/credentials), activa la API de Google Calendar y añade tu correo como usuario de prueba.
3. Guarda el Client ID y el Client Secret, con redirect URI `http://localhost:3000/api/auth/google/callback`.
4. Pulsa **Vincular cuenta de Google Calendar** y autoriza el acceso.
5. Elige el calendario cuyas reuniones deben aparecer en el inbox.

## Vincular Jira

1. Entra en [Cuentas](http://localhost:3000/cuentas).
2. Pega la URL de tu sitio (`https://tu-sitio.atlassian.net`), el correo de Atlassian y un [token de API](https://id.atlassian.com/manage-profile/security/api-tokens). Pulsa **Vincular con token**.
3. Si tienes una integración OAuth 2.0, guarda el Client ID y el Client Secret, con redirect URI `http://localhost:3000/api/auth/jira/callback`, y pulsa **Vincular cuenta de Jira**.
4. Elige el espacio cuyas actividades deben aparecer en el inbox.

Los tokens se guardan en `data/connections.json`. Ese archivo no se versiona.

## Qué incluye

- Lista unificada de reuniones, tickets y actividades
- Reuniones reales de Google Calendar cuando hay un calendario seleccionado
- Actividades reales de Notion cuando hay un proyecto seleccionado
- Tickets reales de Jira cuando hay un espacio seleccionado
- Filtros: Todo, Hoy, Urgente, Reuniones, Jira, Notion
- Apartado de cuentas para vincular Google Calendar, Notion y Jira
- Panel de detalle al pulsar un ítem
