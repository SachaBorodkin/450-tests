# TaskTimer — application de gestion de tâches (module 450)

Version corrigée du projet : backend Express + Mongoose, interface Vue 3 + Vite.
Le concept, le plan de test et les preuves sont dans `../TESTING.md` et `../doc/rapport.md`.

## Prérequis

- Node.js 24
- Google Chrome (pour les tests end-to-end)
- Aucune installation de MongoDB n'est nécessaire : la base tourne en mémoire.

## Démarrage (3 terminaux)

```bash
# 1. base en mémoire (port 27017)
cd backend && cp .env.example .env && npm install
node scripts/dev-memory-db.mjs

# 2. API (port 3000)
cd backend && PORT=3000 node src/index.js

# 3. interface (port 5173)
cd frontend && npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Ouvrir ensuite http://127.0.0.1:5173/.

## Tests (depuis backend/)

| Commande | Contenu |
|---|---|
| `npm test` | unitaires + intégration (28 tests, base mémoire jetable) |
| `npm run test:unit` | unitaires seuls, sans base |
| `npm run test:integration` | intégration API + sécurité |
| `npm run test:e2e` | 8 cas dans Chrome (la pile doit tourner) |
| `npm run perf` | TC-28 et TC-29, latences p50/p95/p99 |
| `npm run test:coverage` | couverture de `src/` par le runner Node |
