# Inbox unificado de pendientes

Inbox local para reuniones, tickets y actividades. Incluye un apartado de cuentas para vincular Notion desde el navegador y elegir el proyecto cuyas actividades se muestran.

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
2. Crea una conexión OAuth en [el portal de Notion](https://app.notion.com/developers/connections).
3. Añade esta URI de redirección: `http://localhost:3000/api/auth/notion/callback`.
4. Guarda el Client ID y el Client Secret en Cuentas, o en `.env.local` con `NOTION_CLIENT_ID` y `NOTION_CLIENT_SECRET`.
5. Pulsa **Vincular cuenta de Notion** y autoriza el acceso en el navegador.
6. Comparte con la conexión las bases de datos que quieras usar.
7. Elige el proyecto cuyas actividades deben aparecer en el inbox.

Los tokens se guardan en `data/connections.json`. Ese archivo no se versiona.

## Qué incluye

- Lista unificada con reuniones y tickets de ejemplo
- Actividades reales de Notion cuando hay un proyecto seleccionado
- Filtros: Todo, Hoy, Urgente, Reuniones, Jira, Notion
- Apartado de cuentas para vincular Notion
- Panel de detalle al pulsar un ítem

## Pendiente

- Google Calendar y Jira siguen con datos de ejemplo; sus cuentas aparecerán en el mismo apartado.
