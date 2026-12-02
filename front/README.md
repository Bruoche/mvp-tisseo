# Front Tisseo

Front minimal de l'application horaires Tisseo. React rendu **côté serveur** (Node + `react-dom/server`, Bun pour le dev et le build) : le navigateur ne reçoit que du HTML, sans JavaScript, et ne contacte jamais le back. Seul le serveur front appelle le back.

- `/` : liste des arrêts
- `/stop/:id` : prochains passages (10 max, avec décompte), rafraîchissement automatique toutes les 30 s
- `/healthz` : health check pour l'ALB (`ok`)
- Badge en haut à droite : nom de l'instance du back qui a répondu (`GET /server`), `injoignable` sinon

## Environnement

| Variable | Défaut | Rôle |
|---|---|---|
| `TISSEO_FRONT_PORT` | `3000` | Port d'écoute |
| `TISSEO_FRONT_BACK_URL` | `http://localhost:8080` | URL du back (l'ALB interne en déploiement) |

## Développement

```bash
bun install
bun run fake-back   # faux back sur :8080 (ou lancer le vrai back Go)
bun run dev         # front sur :3000
bun run typecheck
```

## Déploiement

Le livrable est `dist/server.js`, un bundle unique d'environ 370 Ko (React inclus, aucune dépendance à installer). Il s'exécute avec Node >= 20 (`dnf install nodejs` sur Amazon Linux 2023) :

```bash
bun run build            # produit dist/server.js (Bun sert uniquement à builder)
node dist/server.js      # ou: bun run start
```
