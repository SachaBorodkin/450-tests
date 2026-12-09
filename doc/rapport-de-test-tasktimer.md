<!-- page de garde -->

# Rapport de test — TaskTimer

![Illustration : Rapport de test — TaskTimer](https://fsabkdrovrhxehuqaehk.supabase.co/storage/v1/object/public/avatars/99a59a57-2b4e-4c6d-a47b-1b8b92de691e/rapport-1796801700788.jpg)

**Auteur :** Oleksandr Borodkin

**Classe :** Grp3d

**Lieu :** Lausanne, Vennes

**Durée :** 4 semaines

**Chef de projet :** Dimitrios Lymberis

**Début :** 2026-11-25

**Fin :** 2026-12-23

<!-- /page de garde -->

## Sommaire

| Section |
|---|
| **1. Introduction et contexte** — 1.1 L'application · 1.2 Le mandat · 1.3 Objectifs · 1.4 Périmètre |
| **2. Mise en place de l'environnement** — 2.1 Matériel et outils · 2.2 Installation · 2.3 Variables et base · 2.4 Vérification · 2.5 Difficultés |
| **3. Analyse initiale** — 3.1 Composants · 3.2 Hypothèses · 3.3 Anomalies · 3.4 Preuves |
| **4. Concept de test** — 4.1 Objectifs · 4.2 Périmètre · 4.3 Niveaux · 4.4 Risques · 4.5 Ressources · 4.6 Critères |
| **5. Stratégie et plan** — 5.1 Priorisation · 5.2 Outils · 5.3 Ordre · 5.4 Scénarios · 5.5 Cas détaillés |
| **6. Implémentation et exécution** — 6.1 Fichiers · 6.2 Commandes · 6.3 Unitaires · 6.4 Intégration · 6.5 E2E · 6.6 Performance · 6.7 Sécurité · 6.8 Preuves |
| **7. Résultats et analyse** — 7.1 Synthèse · 7.2 Anomalies · 7.3 Ce qui fonctionne · 7.4 Par exigence · 7.5 Limites |
| **8. Corrections et vérification** |
| **9. Conclusion et bilan** |
| **10. Annexes et fichiers remis** |

_Pagination fixée à l'export PDF._

---

## 1. Introduction et contexte

### 1.1 L'application

**TaskTimer** est une application web de gestion de tâches : titre, priorité (faible, moyenne, élevée), description facultative. Trois éléments : un **backend** Node/Express + MongoDB (quatre routes `/api/tasks`), un **frontend** Vue 3 + Vite (proxy `/api`) et une **base** `tasktimer`.

### 1.2 Le mandat

Rôle d'**ingénieur QA** sur une application livrée avec des **défauts volontaires, non documentés**. Objectif : les trouver, les prouver, les corriger, puis montrer que la correction tient. Quatre travaux : **analyser**, **concevoir** les tests, **implémenter et exécuter** cinq types de tests, **corriger** et documenter avec preuve avant/après.

Règle appliquée : **comprendre avant de tester, tester avant de corriger**. Une anomalie sans reproduction ni preuve n'est pas retenue.

### 1.3 Objectifs du rapport

Permettre à un lecteur extérieur de **refaire le travail** : retrouver chaque anomalie, rejouer chaque test, vérifier chaque correction. Le rapport garde donc les traces, les limites et les écarts assumés.

### 1.4 Périmètre général

| Inclus | Exclu |
|---|---|
| Les quatre routes CRUD `/api/tasks` | Authentification (non demandée) |
| Validation des données, API et interface | `GET /api/tasks/:id` (hors cahier des charges) |
| Dates `createdAt` / `updatedAt` | Champ `dueDate` |
| Messages d'erreur et leur affichage | Déploiement en production |
| Charte graphique (couleurs, police, libellés) | Mobile et accessibilité avancée |

Exigences de référence : **CR-1** CRUD fiable, **CR-2** validation, **CR-3** libellés français, **CR-4** erreurs visibles, **CR-5** dates serveur, **CR-6** charte UI. Le projet court sur **32 périodes en 7 séquences** ; la grille porte sur 43 critères (86 points).

---

## 2. Mise en place de l'environnement

### 2.1 Matériel, système, versions et outils

| Élément | Valeur |
|---|---|
| Poste | Windows 11 Éducation 10.0.26200, Core i5-13500, 31,7 Go |
| Node.js / npm | **24.18.0** (une seule version pour toutes les mesures) / 11.16.0 |
| Express / Mongoose | 4.22.3 / 8.24.11 |
| Vue / Vite | 3.5.46 / 5.4.21 |
| `mongodb-memory-server` | 11.4.0 (base en mémoire, ajouté en `devDependencies`) |
| MongoDB | **non installé** — remplacé par la base en mémoire (§2.2, §2.5) |
| Docker | CLI présente, **démon arrêté** |
| Navigateur | Chromium (P-10 à P-15), Chrome du poste (E2E) |

Toutes les commandes passent par **Git Bash**.

### 2.2 Installation et lancement (base, backend, frontend)

Ordre imposé : **base → API → interface**. Le backend se connecte avant d'écouter (`await connectMongo()` dans `src/index.js`) : sans base, il s'arrête.

```bash
# 1. base (terminal 1) — MongoDB absent, base en mémoire sur 27017
cd TaskTimer_Bugged/backend && node scripts/dev-memory-db.mjs
# → [MongoDB mémoire] prêt sur mongodb://127.0.0.1:27017/tasktimer

# 2. API (terminal 2)
cd TaskTimer_Bugged/backend
cp .env.example .env && npm install
PORT=3000 node src/index.js
# → [MongoDB] connected / [TaskTimer BUG] API http://localhost:3000

# 3. interface (terminal 3)
cd TaskTimer_Bugged/frontend && npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
# → VITE v5.4.21 ready / http://127.0.0.1:5173/
```

Ports : **27017** (base), **3000** (API), **5173** (interface). Le script de base écoute exactement l'URI de `.env` ; à l'arrêt, la base et son contenu disparaissent.

### 2.3 Variables d'environnement et base de test

Deux variables seulement, décrites dans `backend/.env.example` — **aucun secret versionné** :

| Variable | Valeur | Rôle |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/tasktimer` | base de l'application |
| `PORT` | `3000` | port de l'API |

**Isolation** : les tests n'utilisent jamais `.env`. Ils imposent leur propre URI (`…/tasktimer_test`) avant d'utiliser l'application, puis suppriment la base. La sonde `probe-api.mjs` fait de même sur un port aléatoire : aucune trace ne subsiste.

**Priorité des variables** : `dotenv` n'écrase pas une variable déjà exportée. D'où `PORT=3000` écrit explicitement dans les commandes.

### 2.4 Vérification du démarrage de l'API et de l'interface

| Vérification | Résultat | Preuve |
|---|---|---|
| `mongod` sur le poste | **non** — rien n'écoute sur 27017 | §2.5 |
| Démon Docker | **arrêté** | §2.5 |
| Base en mémoire | **OK** | §2.2 |
| Backend | **OK** — `GET /api/tasks` → **200 `[]`** | §2.2 |
| Frontend | **OK** — `GET /` → **200** | P-10 |
| Fonctionnement conjoint | **OK** — une tâche créée par l'API apparaît après clic sur « Create task » | P-14, P-15 |
| Base après création | **1 document**, relu par `Task.find({})` | P-15 |

La démonstration **base → API → interface** est faite. Elle révèle aussi un défaut : l'interface **n'envoie aucun `GET` au chargement**, la liste reste vide malgré une tâche en base (**B-35**).

### 2.5 Difficultés et solutions

| Difficulté | Symptôme | Cause | Solution |
|---|---|---|---|
| MongoDB absent | `ECONNREFUSED 127.0.0.1:27017` | `mongod` introuvable | base **en mémoire** sur 27017 |
| Docker arrêté | `open //./pipe/docker_engine` introuvable | Docker Desktop non démarré | solution écartée, base mémoire préférée |
| Démarrage en cascade | l'API s'arrête avant d'écouter | `await connectMongo()` avant `listen()` | ordre base → API → interface |
| `PORT` prioritaire sur `.env` | `API http://localhost:0` | variable `PORT` déjà exportée | `PORT=3000` explicite |
| Port 5173 occupé | Vite refuse le port | autre projet sur 5173 | port 5174 pour P-10 à P-13, 5173 rétabli |
| `node_modules` frontend absent | `'vite' n'est pas reconnu` | dépendances non installées | `npm install` |

Ces incidents font partie du travail (critère ENV5) : chacun a une cause et une solution reproductible.

---

## 3. Analyse initiale de l'application

### 3.1 Description des composants et exploration de l'UI et de l'API

L'application a deux faces : un **backend** Express + Mongoose (port 3000, quatre routes) et un **frontend** Vue 3 + Vite (port 5173, formulaire et liste), avec MongoDB comme base.

L'exploration couvre les deux : l'interface, comparée à l'interface de référence (**P-01**) et capturée en marche (**P-10** à **P-15**) ; l'API, ses quatre routes appelées avec données valides, invalides, identifiant inconnu ou mal formé et JSON cassé. Chaque appel est comparé au **code HTTP**, au **corps** et à l'**état réel de la base**. Tout est rejouable par `node scripts/probe-api.mjs` ; la trace est dans `doc/trace_api_P-02_P-09.txt`.

### 3.2 Hypothèses issues de la lecture de code

Une hypothèse est une piste de lecture, pas une anomalie : elle n'entre dans le registre `B-xx` qu'une fois reproduite et prouvée.

| ID | Hypothèse | Fichier |
|---|---|---|
| A-01 | `validateTaskPayload()` retourne `true` en dur : aucune validation | `utils/validation.js:2` |
| A-02 | Le résultat de la validation n'est jamais testé dans la route | `routes/tasks.js:8` |
| A-03 | `title` n'est pas obligatoire (`required: false`) | `models/task.js:3` |
| A-04 | `priority` est un `Number` alors que le contrat impose `low/medium/high` | `models/task.js:5` |
| A-05 | Le handler d'erreurs répond `200` au lieu de `500` | `server.js:14` |
| A-06 | `DELETE` renvoie `204` même quand l'opération échoue | `routes/tasks.js:10` |
| A-07 | `createdAt` est réécrit à chaque `PUT` | `services/taskService.js:5` |
| A-08 | Aucun hook ne met à jour `updatedAt` | `models/task.js:7` |
| A-09 | Création optimiste : la liste change avant la réponse | `App.vue:67` |
| A-10 | L'édition utilise l'index au lieu de `_id` | `App.vue:70` |
| A-11 | La suppression envoie `GET` au lieu de `DELETE` | `App.vue:71` |
| A-12 | Priorité affichée en valeur brute, pas en français | `App.vue:44` |
| A-13 | `loadTasks()` n'est jamais appelé au montage | `App.vue:61` |

**Vocabulaire** : **hypothèse** (`A-xx`) = lecture non confrontée à l'exécution ; **anomalie reproduite** (`B-xx`) = écart constaté avec preuve ; **à confirmer** = écart certain à la lecture, non observé ; **piste hors contrat** = observation sans exigence identifiable ; **gravité** = bloquante / élevée / moyenne / faible (échelle du cahier des charges) ; **priorité** = urgence de correction, distincte de la gravité.

### 3.3 Anomalies reproduites

`Reproduite` = observé à l'exécution ; `À confirmer` = certain à la lecture. `P-xx` renvoie au §3.4.

| ID | Composant | Exigence | Attendu → Observé | Gravité | Priorité | Statut / preuve |
|---|---|---|---|---|---|---|
| B-01 | POST | CR-1, CR-2 | 201 → **500** `create failed` dès que `priority` vaut `low/medium/high` : aucune création possible avec les données du contrat | Bloquante | Haute | Reproduite — P-02 |
| B-07 | PUT | CR-1 | 200 → **500** `update failed`, même cause | Bloquante | Haute | Reproduite — P-04 |
| B-02 | POST | CR-2 | 400 → **201** avec une tâche sans titre (même sans corps) | Élevée | Haute | Reproduite — P-03 |
| B-03 | POST | CR-2 | priorité `999` → 400, observé **201** | Élevée | Haute | Reproduite — P-06 |
| B-04 | POST | CR-5 | `createdAt` client ignoré, observé **stocké** (`2000-01-01`) | Élevée | Moyenne | Reproduite — P-07 |
| B-05 | PUT | CR-5 | `createdAt` stable, observé **écrasé** | Élevée | Haute | Reproduite — P-04 |
| B-06 | PUT | CR-5 | `updatedAt` actualisé, observé **inchangé** | Élevée | Haute | Reproduite — P-04 |
| B-08 | PUT | CR-2 | titre vide → 400, observé **200** | Élevée | Moyenne | Reproduite — P-04 |
| B-09 | PUT | CR-4 | id inconnu → 404, observé **200 `null`** | Élevée | Moyenne | Reproduite — P-09 |
| B-10 | DELETE | CR-4 | id inconnu → 404, observé **204** | Élevée | Moyenne | Reproduite — P-05 |
| B-11 | DELETE | CR-4 | erreur → 500, observé **204** (succès mensonger) | Élevée | Moyenne | Reproduite — TC-34 |
| B-12 | erreurs | CR-4 | statut conservé, observé **200** pour toute erreur du middleware global | Élevée | Haute | Reproduite — P-08 |
| B-13 | parsing | CR-4 | JSON mal formé → 400, observé **200** + `error` | Élevée | Haute | Reproduite — P-08 |
| B-28 | création UI | CR-1, CR-4 | liste changée après succès ; observé **ligne fantôme** avant réponse, échec ignoré, formulaire vidé | Élevée | Haute | Reproduite — P-11, P-12 |
| B-29 | édition UI | CR-1 | `PUT /:id` avec `_id` ; observé `PUT /:index` | Élevée | Haute | Reproduite — TC-25 |
| B-30 | suppression UI | CR-1 | `DELETE /:id` ; observé `GET /:id` | Élevée | Haute | Reproduite — TC-26 |
| B-35 | chargement UI | CR-1 | liste reflétant la base ; observé **aucun `GET`**, liste vide malgré 1 tâche | Élevée | Haute | Reproduite — P-14, P-15 |
| B-14 | routing | CR-4 | 404 **JSON**, observé 404 **HTML** | Moyenne | Basse | Reproduite — P-08 |
| B-15 | POST | CR-2 | titre non textuel refusé ; observé `12345` accepté et converti | Moyenne | Basse | Reproduite — P-03 |
| B-21 | erreurs | CR-4 | message désignant le champ fautif ; observé `create failed` / `update failed` | Moyenne | Moyenne | Reproduite — P-02, P-04 |
| B-22 | boutons | CR-6 | « Afficher les tâches », « + Ajouter une tâche » ; observé « Create task », « Create » | Moyenne | Moyenne | Reproduite — P-10 |
| B-23 | charte | CR-6 | fond `#007BFF`, survol `#0056b3` ; mesuré `rgb(46,204,113)` | Moyenne | Moyenne | Reproduite — P-10, P-15 |
| B-24 | erreurs UI | CR-4, CR-6 | `#c1121f` sur `#ffeef0` ; mesuré `#333` sur fond transparent | Moyenne | Moyenne | Reproduite — P-13 |
| B-25 | typographie | CR-6 | Arial ou Roboto 14 px ; mesuré `"Times New Roman", serif`, 12 px | Moyenne | Moyenne | Reproduite — P-10, P-15 |
| B-26 | libellés | CR-3, CR-6 | libellés français ; observé `Create task`, `Create`, `Edit`, `Delete`, `Save`, `Cancel`, `No tasks yet.` | Moyenne | Moyenne | Reproduite — P-10 |
| B-27 | affichage | CR-3 | « Faible / Moyenne / Élevée » ; observé `[2]` ou `[medium]` | Moyenne | Moyenne | Reproduite — P-11, P-15 |
| B-31 | formulaire UI | CR-2 | titre obligatoire ; observé aucune validation, clic accepté | Moyenne | Haute | Reproduite — P-11 |
| B-32 | chargement | CR-4 | `res.ok` vérifié ; observé non vérifié : une erreur devient la liste | Moyenne | Moyenne | Reproduite — TC-35 |
| B-33 | erreurs UI | CR-4 | message effacé après succès ; observé jamais effacé | Faible | Basse | Reproduite — TC-36 |
| B-34 | liste UI | CR-1 | clé stable `_id` ; observé `_id` **ou** index | Faible | Basse | À confirmer — `App.vue:36` |

**Bilan : 30 anomalies — 2 bloquantes, 15 élevées, 11 moyennes, 2 faibles ; 29 reproduites, 1 à confirmer.**

**B-34 reste non reproduite** : la clé `t._id || idx` n'utilise l'index qu'en l'absence d'`_id`, or toute ligne porte un `_id` (base ou création optimiste). Le repli n'est jamais atteint : défaut réel, effet non démontrable.

**B-01 et B-07 sont bloquantes, B-02 non** : une anomalie est bloquante si elle **empêche un parcours**. Avec `priority: "medium"`, aucune création ni modification n'aboutit. B-02 enregistre une tâche vide : l'atteinte est à l'**intégrité des données**, donc élevée.

#### Observations hors contrat (pistes d'amélioration)

Ces constats ne sont **pas** des anomalies : le cahier des charges ne fixe ni CORS, ni ordre de tri, ni format de sérialisation, et exclut `GET /api/tasks/:id`.

| ID | Observation | Pourquoi hors contrat |
|---|---|---|
| B-16 | `Access-Control-Allow-Origin: *` | aucune restriction d'origine exigée |
| B-17 | `GET /api/tasks/:id` → 200 `null` | route hors périmètre |
| B-18 | champ `dueDate` dans le modèle | ni interdit, ni demandé |
| B-19 | champ `__v` exposé | liste des champs non fixée |
| B-20 | aucun tri garanti sur `GET /api/tasks` | aucun ordre imposé |

### 3.4 Preuves

**P-01 — interface attendue** (référence des anomalies `B-22` à `B-27`) : libellés français, « + Ajouter une tâche » sur `#007BFF`, « Afficher les tâches », priorité en toutes lettres, Arial/Roboto 14 px, état vide rédigé.

![Interface attendue : bandeau bleu « TaskTimer », bouton « Afficher les tâches », formulaire « Nouvelle tâche », bouton bleu « + Ajouter une tâche », « Aucune tâche pour le moment. »](interface_fixed.png)

**P-02 à P-09 — appels réels sur base isolée.** Node 24.18.0, mongoose 8.24.11, `mongodb-memory-server` 11.4.0, base `tasktimer_test` sur port aléatoire, aucune tâche avant chaque scénario. Commande : `node scripts/probe-api.mjs` ; trace : `doc/trace_api_P-02_P-09.txt`.

| Preuve | Requête | Attendu | Observé | Anomalies |
|---|---|---|---|---|
| P-02 | `POST` `{"title":"Acheter du pain","priority":"medium"}` | 201, 1 doc | **500** `create failed`, **0 doc** | B-01, B-21 |
| P-02b | `POST` `{"title":"Pommes","priority":2}` | 201 | **201**, 1 doc | (la priorité numérique passe) |
| P-03 | `POST` sans corps | 400, 0 doc | **201**, 1 doc **sans `title`** | B-02, B-19 |
| P-03b | `POST` `{"title":12345,"priority":2}` | 400 | **201** `title:"12345"` | B-15 |
| P-04 | `PUT /:id` `{"title":"Acheter du lait","priority":"high"}` | 200, dates cohérentes | **500** `update failed` | B-07, B-21 |
| P-04b | `PUT /:id` `{"title":"Acheter du lait","priority":3}` | `createdAt` stable, `updatedAt` actualisé | **200** ; `createdAt` écrasé, `updatedAt` inchangé | B-05, B-06 |
| P-04c | `PUT /:id` `{"title":"","priority":3}` | 400 | **200** avec `title:""` | B-08 |
| P-05 | `DELETE` id inconnu puis id existant | 404 puis 204 | **204** puis **204** | B-10 |
| P-06 | `POST` `{"priority":999}` | 400 | **201**, `priority:999` en base | B-03 |
| P-07 | `POST` `{"createdAt":"2000-01-01"}` | date serveur | **201**, date client stockée | B-04 |
| P-08 | `POST` corps tronqué `{"title":` | 400 JSON | **200** `Something went wrong` | B-12, B-13 |
| P-08b | `GET /api/inconnue` | 404 JSON | **404 HTML** | B-14 |
| P-09 | `PUT /0123…4567` | 404 | **200 `null`** | B-09 |

Deux précisions : **B-12** ne vaut que pour le middleware global (les routes `POST`/`PUT` répondent bien `500` à leurs propres erreurs) ; **B-15** n'était pas démontrée par le corps vide, d'où le rejeu avec `title:12345`.

**P-10 à P-15 — captures de l'interface** (frontend Vite, en-tête `TaskTimer (Bug)`). P-10 à P-13 : backend arrêté. P-14 et P-15 : pile complète (27017, 3000, 5173).

![Interface buguée : boutons verts « Create task » et « Create », police à empattements, « No tasks yet. »](P-10_interface_initiale.png)

**P-11 — clic sur « Create » sans titre** : une ligne fantôme apparaît avec la priorité brute, aucune erreur, formulaire vidé (`P-11_tache_fantome.png`). **P-12** : après rechargement, la ligne a disparu (`P-12_apres_rechargement.png`). **P-13** : message « Erreur : Load failed » en gris, sans fond (`P-13_erreur_grise.png`).

**P-14 — 1 tâche en base, interface affichant « No tasks yet. »**

![Interface chargée alors que la base contient une tâche : la liste affiche « No tasks yet. »](P-14_liste_non_chargee.png)

Trace réseau : `main.js`, `App.vue`, `vue.js`, `@vite/client` — **aucun appel `/api/tasks`**. Un `fetch('/api/tasks')` manuel renvoie bien la tâche.

**P-15 — après clic sur « Create task »** : la tâche apparaît avec sa priorité brute `[2]` (`P-15_stack_complet_liste_chargee.png`). Cette capture démontre **base → API → interface** et donne les mesures suivantes :

| Élément | Mesuré (`getComputedStyle`) | Attendu | Anomalie |
|---|---|---|---|
| Police | `"Times New Roman", serif`, **12 px** | Arial/Roboto 14 px | B-25 |
| Fond des boutons | `rgb(46, 204, 113)` | `#007BFF` | B-23 |
| Couleur / fond d'erreur | `rgb(51, 51, 51)` / transparent | `#c1121f` / `#ffeef0` | B-24 |
| Priorité affichée | `[2]` | « Moyenne » | B-27 |

Les preuves des tests (P-16 et suivantes) sont au §6.8.

---

## 4. Concept de test

### 4.1 Objectifs

1. **Prouver la conformité** aux six exigences CR-1 à CR-6, parcours nominal compris.
2. **Confirmer ou infirmer** les 30 anomalies, avec une preuve reproductible.
3. **Révéler les défauts non vus** : limites de données (titre long, caractères spéciaux) et robustesse (JSON cassé, identifiants inconnus).
4. **Mesurer** le temps de réponse de l'API et l'absence d'écriture quand une requête est refusée.

Un test qui échoue parce qu'il détecte un défaut est un **résultat attendu** : il alimente le §7.

### 4.2 Périmètre et exclusions

**Testé** : les quatre routes CRUD, la validation, les dates, les messages d'erreur, l'interface (libellés, couleurs, police, états vide et erreur), la performance et la sécurité de la validation.

| Exclusion | Raison | Conséquence |
|---|---|---|
| Authentification, `GET /:id`, `dueDate` | hors contrat | B-17, B-18 = pistes |
| CORS, tri, champ `__v` | non exigés | B-16, B-19, B-20 = pistes |
| Déploiement, mobile, accessibilité | hors mandat (§1.4) | non testés |
| Charge > 100 tâches / 200 requêtes | aucun objectif au cahier des charges | seuils du §6.6 limités |
| Tests d'intrusion | seule la validation est vérifiée | sécurité restreinte, assumée |

### 4.3 Types et niveaux de tests

| Niveau | Objet | Persistance | Ce que le test prouve | Cas |
|---|---|---|---|---|
| **Unitaire** | `validateTaskPayload`, conversion de priorité, dates par défaut | sans base | la règle isolée respecte le contrat | TC-01 → TC-08 (8) |
| **Intégration API** | 4 routes + Mongoose sur base jetable | avec base, état relu | code, corps **et** base cohérents | TC-09 → TC-21 (13) |
| **End-to-end** | UI + API + base dans un vrai navigateur | avec base | ce qui est vu est enregistré | TC-22 → TC-27 (6) |
| **Performance** | `GET` et `POST` sous charge modérée | avec base | p95 sous un seuil fixé avant mesure | TC-28 → TC-29 (2) |
| **Sécurité** | entrées hostiles (NoSQL, XSS, corps volumineux) | avec base | refus sans écriture ni exécution | TC-30 → TC-33 (4) |

**36 cas**, chacun lié à une exigence (CR-x) et à une anomalie. Les tests de dates unitaires (TC-04, TC-05) vérifient la valeur produite par le modèle ; les tests avec persistance (TC-12, TC-19) vérifient ce qui reste en base.

### 4.4 Risques, impacts et liens avec les anomalies

| # | Risque | Impact utilisateur | Impact données | Anomalies | Cas |
|---|---|---|---|---|---|
| R1 | L'interface annonce un succès inexistant | perte de saisie, fausse confiance | rien n'est enregistré | B-01, B-28 → B-30, B-35 | TC-22, 23, 25, 26 |
| R2 | Données invalides acceptées | liste inutilisable | base polluée | B-02, B-03, B-08, B-15, B-31 | TC-01, 02, 10, 11, 13, 24 |
| R3 | Dates serveur fausses | tri et historique incohérents | traçabilité perdue | B-04, B-05, B-06 | TC-04, 05, 12, 19 |
| R4 | Suppression non effective | la tâche revient au rechargement | données fantômes | B-10, B-11, B-30 | TC-14, 15, 26, 33 |
| R5 | Erreurs masquées par un `200` | diagnostic impossible | erreurs silencieuses | B-12, B-13, B-14 | TC-16, 17 |
| R6 | Charte non respectée | livrable non conforme | — | B-22 → B-27 | TC-27 |

Ces six risques fondent la priorisation du §5.1.

### 4.5 Ressources, données et environnement de test

Poste et versions : §2.1. Base **dédiée et jetable** (`tasktimer_test`), jamais `tasktimer`. Jeux de données : **J1** tâche nominale (`{"title":"Acheter du pain","priority":"medium"}`) ; **J2** corps vides, `{}`, titre `""`, `"   "`, `12345` ; **J3** priorités `"urgent"`, `999`, `null`, `"high"`, `2` ; **J4** titre de 500 caractères, accents, caractères spéciaux ; **J5** `{"$ne":null}`, `<script>alert(1)</script>`, corps de 200 ko ; **J6** 100 tâches générées. Chaque exécution recrée la base : résultats reproductibles, sans état résiduel.

### 4.6 Critères d'entrée et de sortie mesurables

**Entrée** : `npm install` terminé (backend et frontend) ; `node scripts/dev-memory-db.mjs` démarre ; base de test accessible et vide ; les quatre routes répondent ; les preuves du §3.4 sont disponibles.

| Critère de sortie | Seuil |
|---|---|
| Cas exécutés | **36 / 36**, ou écart justifié pour chacun |
| Traçabilité | chaque cas lie exigence, anomalie et preuve |
| Anomalies | confirmée, infirmée ou non vérifiée, avec preuve |
| Après correction | **36 / 36** en réussite, **0 régression** |
| Performance | p95 comparé au seuil du §6.6 |
| Défaut résiduel | documenté : identifiant, impact, justification, accord, date de réexamen |

Un cas non exécuté est écrit « Non exécuté » avec sa raison, jamais supprimé. Un défaut résiduel n'est accepté que par une décision écrite et reste ouvert.

---

## 5. Stratégie et plan de test

### 5.1 Approche basée sur les risques et priorisation justifiée

| Priorité | Anomalies | Justification |
|---|---|---|
| **P1 — bloquantes** | B-01, B-07 | aucun parcours nominal ne fonctionne |
| **P2 — élevées, données et erreurs** | B-02 → B-06, B-08 → B-13 | intégrité, dates, visibilité des erreurs |
| **P3 — élevées, interface** | B-28 → B-30, B-35 | l'interface doit refléter la base |
| **P4 — moyennes** | B-14, B-21 → B-27, B-31, B-32 | contrat de réponse et charte |
| **P5 — faibles** | B-33, B-34 | gêne mineure |

**Pas de blocage en cascade** : un échec P1 n'empêche pas les autres cas, les données peuvent être préparées autrement (priorité numérique, insertion directe). Seuls les cas qui dépendent d'une création réussie sont marqués « bloqués par B-01 », avec la donnée de contournement.

### 5.2 Outils et justification

| Outil | Usage | Justification |
|---|---|---|
| `node --test` (Node 24) | unitaire + intégration | aucune dépendance de framework, sortie TAP |
| **supertest** | appels HTTP sans ouvrir de port | `server.js` exporte `app` : on teste l'application réelle |
| **mongodb-memory-server** 11.4.0 | base jetable | MongoDB absent, aucune donnée réelle touchée |
| **Playwright** (Chrome) | end-to-end | réseau, rendu et styles calculés observables |
| `scripts/perf.mjs` | performance | 200 requêtes, 10 simultanées, p50/p95/p99 exacts |
| `probe-api.mjs`, `dev-memory-db.mjs` | preuves API et démonstration | déjà écrits, exécutés, fournis |
| `getComputedStyle` + captures | charte | mesure objective des couleurs et de la police |

`mongodb-memory-server`, `supertest` et `playwright-core` sont en `devDependencies` ; les dépendances de production ne changent pas.

### 5.3 Ordre d'exécution et justification

1. **Unitaires** — rapides, ils isolent la cause avant tout appel réseau.
2. **Intégration API** — prouve le contrat (code, corps, base) sans l'interface.
3. **Sécurité** — même routes, vérifie le refus **sans écriture**.
4. **End-to-end** — l'utilisateur voit-il la vérité ? Dépend de l'étape 2.
5. **Performance** — protocole et seuil figés avant la mesure.
6. **Non-régression** — les 36 cas rejoués après chaque correction.

Justification : du plus proche du code au plus proche de l'utilisateur. Un échec unitaire explique les échecs d'intégration ; l'inverse n'est pas vrai.

### 5.4 Scénarios : CRUD, erreurs et limites

| # | Scénario | Exigence | Cas |
|---|---|---|---|
| S1 | CRUD nominal complet | CR-1 | TC-09, 15, 18, 23 → 26 |
| S2 | Validation : titre vide, priorité hors liste, types faux | CR-2 | TC-01, 02, 06, 10, 11, 13, 20 |
| S3 | Erreurs et statuts : JSON cassé, id inconnu, route inconnue | CR-4 | TC-14, 16, 17, 21 |
| S4 | Dates serveur : `createdAt` stable, `updatedAt` actualisé | CR-5 | TC-04, 05, 12, 19 |
| S5 | Charte et libellés | CR-3, CR-6 | TC-27 |
| S6 | Cohérence interface / base | CR-1, CR-4 | TC-22 → TC-26 |
| S7 | Limites : 500 caractères, accents, 0 et 100 tâches | CR-1, CR-2 | TC-07, 08, 18, 28 |
| S8 | Performance : 200 `GET`, 200 `POST` | — | TC-28, 29 |
| S9 | Sécurité : NoSQL, XSS, corps volumineux | CR-2, CR-4 | TC-30 → 33 |

### 5.5 Cas de test détaillés et conditions de réussite

Chaque cas est reproductible seul. Résultats : §6.3 à §6.7 ; synthèse : §7.1.

**Tests unitaires** — sans base.

| ID | Exig. / risque | Données | Attendu | Anomalie |
|---|---|---|---|---|
| TC-01 | CR-2 / R2 | `validateTaskPayload({priority:"medium"})` | refus : titre obligatoire | B-02 |
| TC-02 | CR-2 / R2 | `{title:"T", priority:"urgent"}` | refus : priorité hors liste | B-03 |
| TC-03 | CR-2 | `{title:"T", priority:"medium"}` | accepté ; valeur renvoyée `medium` | B-01 |
| TC-04 | CR-5 / R3 | `new Task({…, createdAt:"2000-01-01"})` | date serveur | B-04 |
| TC-05 | CR-5 / R3 | document existant | `updatedAt` > `createdAt` | B-06 |
| TC-06 | CR-2 | `{title:12345, priority:"medium"}` | refus : titre non textuel | B-15 |
| TC-07 | CR-2 | `{title:"T"}` sans `description` | `description` = `""` | — |
| TC-08 | CR-4 | `{title:"", priority:"urgent"}` | message nommant `title` et `priority` | B-21 |

**Tests d'intégration API** — base vide avant chaque cas, application importée de `server.js`.

| ID | Exig. / risque | Données | Étapes | Attendu | Anomalie |
|---|---|---|---|---|---|
| TC-09 | CR-1 / R1 | `{"title":"Acheter du pain","priority":"medium"}` | `POST /api/tasks` | 201, `_id`, 1 doc, priorité `medium` | B-01 |
| TC-10 | CR-2 / R2 | base vide | `POST` sans corps | 400 + `error`, **0** doc | B-02 |
| TC-11 | CR-2 / R2 | `{"title":"T","priority":999}` | `POST` | 400, 0 doc | B-03 |
| TC-12 | CR-5 / R3 | 1 doc ; `{"title":"Acheter du lait","priority":"high"}` | `PUT /:id` puis `GET` | 200 ; titre modifié ; `createdAt` inchangé ; `updatedAt` postérieur | B-05, B-06, B-07 |
| TC-13 | CR-2 / R2 | 1 doc ; `{"title":"","priority":"medium"}` | `PUT /:id` | 400, document inchangé | B-08 |
| TC-14 | CR-4 / R4 | id inconnu `0123…4567` | `PUT` puis `DELETE` | 404, 0 doc supprimé | B-09, B-10 |
| TC-15 | CR-1 / R4 | 1 doc connu | `DELETE /:id` | 204 sans corps, **0** doc | — |
| TC-16 | CR-4 / R5 | corps tronqué `{"title":` | `POST` | 400 JSON, 0 doc, processus vivant | B-12, B-13 |
| TC-17 | CR-4 / R5 | — | `GET /api/route-inconnue` | 404 **JSON** + `error` | B-14 |
| TC-18 | CR-1 | 3 tâches préparées | `GET /api/tasks` | 200, exactement les 3 `_id`, **quel que soit l'ordre** | — |
| TC-19 | CR-5 / R3 | `{…,"createdAt":"2000-01-01"}` | `POST` puis `GET` | `createdAt` = date serveur | B-04 |
| TC-20 | CR-2 / R2 | `{"title":"   ","priority":"medium"}` | `POST` | 400 (vide après `trim`), 0 doc | B-02 |
| TC-21 | CR-4 | — | `PUT /abc` | 400 JSON `error` | — |
| TC-34 | CR-4 / R4 | 1 doc ; panne simulée de `findByIdAndDelete` | `DELETE /:id` | 500 + `error`, document **en base** | B-11 |

**Tests end-to-end** — Chrome, base amorcée, pile 27017 / 3000 / 5173.

| ID | Exig. / risque | Données | Étapes | Attendu | Anomalie |
|---|---|---|---|---|---|
| TC-22 | CR-1 / R1 | base avec 1 tâche `medium` | ouvrir `/` | ligne visible **sans clic**, « Moyenne » | B-35, B-27 |
| TC-23 | CR-1 / R1 | base vide, titre « Acheter du lait » | saisir, « + Ajouter une tâche », F5 | ligne visible, 1 doc, visible après F5 | B-28 |
| TC-24 | CR-2 / R2 | titre vide | cliquer le bouton d'ajout | erreur visible, saisie conservée, 0 ligne, 0 doc | B-31 |
| TC-25 | CR-1 / R1 | 1 tâche | « Modifier », nouveau titre, « Enregistrer », F5 | `PUT` sur `_id`, titre persistant | B-29 |
| TC-26 | CR-1 / R4 | 1 tâche | « Supprimer », F5 | `DELETE` émis, ligne absente après F5 | B-30 |
| TC-27 | CR-3, CR-6 / R6 | interface chargée | mesurer libellés et `getComputedStyle` | libellés FR ; `#007BFF` (survol `#0056b3`) ; Arial/Roboto 14 px ; erreur `#c1121f` sur `#ffeef0` | B-22 → B-27 |
| TC-35 | CR-4 / R5 | liste chargée ; `GET` forcé en 500 | recharger la liste | erreur visible, **liste conservée** | B-32 |
| TC-36 | CR-4 | liste chargée ; `GET` en échec puis rétabli | provoquer l'échec, recharger | erreur **effacée** après succès | B-33 |

**Performance** — protocole figé avant mesure.

| ID | Données | Étapes | Attendu | Anomalie |
|---|---|---|---|---|
| TC-28 | 100 tâches (J6), 200 requêtes, 10 connexions | `npm run perf` | p95 **< 200 ms**, **0** réponse `5xx` | — |
| TC-29 | base vide, 200 corps J1 uniques | 200 `POST` puis comptage | p95 **< 300 ms**, exactement 200 docs | B-01 |

*Seuils justifiés avant mesure* : la liste doit s'afficher en **moins d'une seconde**. Avec 100 tâches et 10 requêtes simultanées, un p95 de 200 ms garde une marge de 5× et reste très au-dessus du temps observé sur base mémoire (2 à 3 ms, P-02 à P-09). 300 ms pour l'écriture, plus large car chaque `POST` écrit. Toute réponse `5xx` invalide la série.

**Sécurité** — refus **et** absence d'écriture.

| ID | Données | Étapes | Attendu | Anomalie |
|---|---|---|---|---|
| TC-30 | `{"title":{"$ne":null},"priority":"medium"}` | `POST` puis comptage | 400, **0** doc, sans `500` | — |
| TC-31 | `{"title":"<script>alert(1)</script>"}` | `POST` puis affichage | stocké en texte, affiché échappé | — |
| TC-32 | corps JSON de 200 ko | `POST` | 413 ou 400, processus vivant, 0 doc | — |
| TC-33 | id inconnu | `DELETE` | 404, **aucune** suppression | B-10 |

Un cas n'est réussi que si **code HTTP**, **corps** et **état de la base** concordent.

---

## 6. Implémentation et exécution des tests

### 6.1 Architecture et fichiers des tests

```
TaskTimer_Bugged/backend/
├── tests/
│   ├── unit/validation.test.js        TC-01 à TC-08 (8 cas + 1 contrôle)
│   ├── integration/api.test.js        TC-09 à TC-21, TC-30 à TC-34 (19 cas)
│   └── e2e/e2e.mjs                    TC-22 à TC-27, TC-35, TC-36 (8 cas)
└── scripts/
    ├── probe-api.mjs                  preuves P-02 à P-09
    ├── dev-memory-db.mjs              base mémoire pour la démonstration
    └── perf.mjs                       TC-28 et TC-29
```

Runner `node --test`, assertions `node:assert/strict`, HTTP par **supertest**, base **mongodb-memory-server**, navigateur **playwright-core** + Chrome du poste, charge par `fetch` natif.

**Aucun double de test sur l'application** : seuls la base et les temps d'attente sont maîtrisés. Une erreur observée est donc une erreur du produit.

**Ajustement documenté** : le plan prévoyait `autocannon`, dont l'histogramme n'expose pas le p95 (p50, p90, p97,5, p99). Le protocole — 200 requêtes, 10 simultanées, p95 < 200 / 300 ms — est conservé ; seule la mesure change. Le seuil n'a pas bougé après la mesure.

### 6.2 Commandes, configuration et préparation des données

| Commande (depuis `backend/`) | Effet | Durée |
|---|---|---|
| `npm test` | unitaires + intégration | 11 s |
| `npm run test:unit` | unitaires seuls | 0,3 s |
| `npm run test:integration` | intégration (démarre la base mémoire) | 10 s |
| `npm run test:e2e` | end-to-end (pile démarrée) | 22 s |
| `npm run perf` | TC-28 et TC-29 | 6 s |

Aucune variable n'est nécessaire pour les tests unitaires et d'intégration, `MongoMemoryServer` fournissant l'URI. Les tests E2E réutilisent l'environnement du §2.2 et refusent de démarrer si la pile ne répond pas (code 2).

**Données** : `deleteMany({})` avant chaque cas, base séparée de la démonstration, jeux J1 à J6. Les tests E2E créent des tâches préfixées `E2E ` et les suppriment dans un `finally` : la base est rendue dans son état initial.

**Traces brutes** : `doc/trace_tests_unitaires.txt`, `doc/trace_tests_integration.txt`, `doc/trace_tests_e2e.txt`, `doc/trace_perf.txt`.

### 6.3 Tests unitaires

`npm run test:unit` → **9 exécutions, 2 réussies, 7 échouées** (code de sortie 1).

| Cas | Attendu | Observé | Verdict | Anomalie |
|---|---|---|---|---|
| TC-01 | corps sans titre refusé | `validateTaskPayload` renvoie `true` | Échec | B-02 |
| TC-02 | priorité `urgent` refusée | `true` | Échec | B-03 |
| TC-03 | `"medium"` survit à la conversion | `Path.cast('medium')` → `NaN` | Échec | B-01 |
| TC-04 | `createdAt` client ignoré | document daté `2000-01-01` | Échec | B-04 |
| TC-05 | hook réécrivant `updatedAt` | aucun hook déclaré | Échec | B-06 |
| TC-06 | titre `12345` refusé | `true` | Échec | B-15 |
| TC-07 | `description` par défaut `""` | `""` | **Réussi** | — |
| TC-08 | message nommant `title` et `priority` | aucun message | Échec | B-21 |
| contrôle | corps conforme accepté | accepté | Réussi | — |

Les trois premiers échecs ont la même cause : `validateTaskPayload()` renvoie `true` en dur (`utils/validation.js:2`). TC-03 isole B-01 : ce n'est pas la route qui perd la priorité, c'est le schéma qui convertit `"medium"` en `NaN`.

### 6.4 Tests d'intégration API

`npm run test:integration` → **19 exécutions, 5 réussies, 14 échouées**.

| Cas | Attendu | Observé | Verdict | Anomalie |
|---|---|---|---|---|
| TC-09 | 201, `medium`, 1 doc | **500** `create failed`, 0 doc | Échec | B-01, B-21 |
| TC-10 | 400, 0 doc | **201**, 1 doc sans titre | Échec | B-02 |
| TC-20 | 400, 0 doc | **201** | Échec | B-02 |
| TC-11 | 400, 0 doc | **201** | Échec | B-03 |
| TC-12 | titre modifié, dates correctes | `createdAt` écrasé, `updatedAt` inchangé | Échec | B-05, B-06 |
| TC-13 | 400, document intact | **200**, titre écrasé par `""` | Échec | B-08 |
| TC-14 | 404 | **200** `null` | Échec | B-09 |
| TC-14b | 400 JSON | 400 JSON | **Réussi** | — |
| TC-15 | 204, 0 doc | 204, 0 doc | **Réussi** | — |
| TC-16 | 400 JSON, 0 doc | **200** `Something went wrong` | Échec | B-12, B-13 |
| TC-17 | 404 JSON | 404 **HTML** | Échec | B-14 |
| TC-18 | 3 `_id` renvoyés | conforme | **Réussi** | — |
| TC-19 | `createdAt` ignoré | stocké `2000-01-01` | Échec | B-04 |
| TC-21 | 400 JSON | 400 JSON | **Réussi** | — |
| TC-30 | 400, 0 doc | **500**, 0 doc | Échec | B-02, B-12 |
| TC-31 | titre stocké tel quel | stocké à l'identique | **Réussi** | — |
| TC-32 | 413 ou 400 | **200** `Something went wrong` | Échec | B-12 |
| TC-33 | 404, aucune suppression | **204**, aucune suppression | Échec | B-10 |
| TC-34 | 500, document intact | **204** (succès mensonger) | Échec | B-11 |

Trois constats pour la correction : les **erreurs d'entrée sont traitées comme des pannes serveur** (`500` ou `200` au lieu de `400`/`413`) ; les routes **ne distinguent pas « rien à faire » de « fait »** (`200 null`, `204` sur id inconnu) ; une **panne de suppression est présentée comme un succès**.

### 6.5 Tests end-to-end

`npm run test:e2e` → **8 exécutions, 0 réussie**. Trois plans vérifiés : interface, base, persistance après `F5`.

| Cas | Attendu | Observé mesuré | Verdict | Anomalie |
|---|---|---|---|---|
| TC-22 | tâche en base affichée au chargement | **0 ligne** pour 1 document | Échec | B-35 |
| TC-23 | création visible et persistante | ligne affichée, **1 → 1 doc**, **0 ligne après F5** | Échec | B-28, B-01, B-35 |
| TC-24 | erreur, aucune ligne, aucun doc | **aucune erreur**, lignes **1 → 2**, docs 1 → 1 | Échec | B-31, B-28 |
| TC-25 | modification en base, visible après F5 | base inchangée, **0 ligne après F5** | Échec | B-29 |
| TC-26 | suppression effective | document **toujours en base**, **1 ligne** après F5 | Échec | B-30 |
| TC-27 | Arial 14 px, `#007BFF`, libellés FR | `"Times New Roman", serif` 12 px, `rgb(46,204,113)`, libellés anglais | Échec | B-23, B-25, B-26, B-27 |
| TC-35 | erreur : message visible, liste conservée | **lignes 3 → 0**, aucun message | Échec | B-32 |
| TC-36 | erreur effacée après succès | `Load failed` **toujours visible** | Échec | B-33 |

TC-25 et TC-26 font passer **B-29** et **B-30** de « à confirmer » à reproduites : `PUT /:index` (refusé, 400) et `GET` sur l'`_id` — la ligne disparaît de l'écran, pas de la base. TC-35 et TC-36 font de même pour **B-32** et **B-33** par interception réseau (`page.route`) : le corps d'erreur devient la liste, et `error` n'est jamais remis à vide.

### 6.6 Performance

Protocole figé avant mesure (§5.5) : 200 requêtes, 10 simultanées, p95 < 200 ms en lecture, < 300 ms en écriture, taux d'erreur nul.

| Cas | Jeu | p50 | p95 | p99 | non-2xx | Seuil | Verdict |
|---|---|---|---|---|---|---|---|
| TC-28 `GET` | 100 tâches | 18,1 ms | **41,3 ms** | 57,8 ms | 0 / 200 | < 200 ms | **Réussi** (4,8×) |
| TC-29 `POST` | 200 créations | 12,8 ms | **19,7 ms** | 40,2 ms | 0 / 200 | < 300 ms | **Réussi** (15×) |
| TC-29 état | — | — | — | — | — | 200 docs | **Réussi** : 200 / 200 |

**Aucun défaut de performance** : temps d'une lecture ou d'une écriture unique, sans amplification ; 41 ms de p95 reste très en dessous du budget d'affichage d'une seconde. La base étant en mémoire, la mesure valide l'algorithme et le coût applicatif, pas les entrées-sorties disque d'un MongoDB réel (§7.5).

### 6.7 Sécurité

| Cas | Entrée | Attendu | Observé | Verdict | Anomalie |
|---|---|---|---|---|---|
| TC-30 | `title: {"$ne": null}` | 400, 0 doc | 500, 0 doc | Échec | B-02, B-12 |
| TC-31 | `title: "<script>alert(1)</script>"` | stocké en texte | stocké à l'identique, rendu échappé par Vue | **Réussi** | — |
| TC-32 | corps de 200 ko | 413 ou 400 | 200 `Something went wrong` | Échec | B-12 |
| TC-33 | `DELETE` id inconnu | 404, aucune suppression | 204, aucune suppression | Échec | B-10 |

**Aucune injection n'aboutit** : le `$ne` est refusé par le transtypage Mongoose, le HTML est stocké et affiché comme texte. La faiblesse est le **contrat d'erreur** : `500` ou `200` au lieu de `400`, sans champ fautif. Le refus de TC-30 est un effet du transtypage, pas d'une validation : il ne compte pas comme une protection.

### 6.8 Preuves

| Preuve | Fichier | Contenu |
|---|---|---|
| P-16 | `doc/e2e/TC-22_liste_sans_clic.png` | liste vide alors qu'une tâche existe |
| P-17 | `doc/e2e/TC-23_tache_fantome.png` | ligne affichée sans document en base |
| P-18 | `doc/e2e/TC-24_titre_vide.png` | titre vide accepté, une ligne de plus |
| P-19 | `doc/e2e/TC-27_styles.png` | boutons verts, police à empattements, `[2]`, libellés anglais |
| P-20 | `doc/e2e/TC-35_erreur_chargement.png` | liste vidée, aucun message |
| P-21 | `doc/e2e/TC-36_erreur_persistante.png` | `Load failed` encore affiché après succès |
| T-01 | `doc/trace_tests_unitaires.txt` | sortie brute des 9 tests unitaires |
| T-02 | `doc/trace_tests_integration.txt` | sortie brute des 19 tests d'intégration |
| T-03 | `doc/trace_tests_e2e.txt` | sortie brute des 8 scénarios E2E |
| T-04 | `doc/trace_perf.txt` | protocole et percentiles |

**P-20 — un chargement en erreur vide la liste sans le dire**

![Liste vidée après un GET en 500 : aucune ligne, aucun message](e2e/TC-35_erreur_chargement.png)

**P-21 — le message d'erreur survit à un chargement réussi**

![« Erreur : Load failed » encore affiché après un chargement réussi](e2e/TC-36_erreur_persistante.png)

---

## 7. Résultats et analyse

### 7.1 Synthèse chiffrée

| Niveau | Exécutions | Réussies | Échouées | Taux |
|---|---|---|---|---|
| Unitaires | 9 | 2 | 7 | 22 % |
| Intégration API | 19 | 5 | 14 | 26 % |
| End-to-end | 8 | 0 | 8 | 0 % |
| Performance | 2 | 2 | 0 | 100 % |
| **Total** | **38** | **9** | **29** | **24 %** |

Les 38 exécutions couvrent les 36 cas du plan ; deux sont rejoués en variante (TC-03, TC-14b) pour distinguer une règle absente d'une règle mal appliquée.

### 7.2 Anomalies confirmées par l'exécution

**29 anomalies sur 30** sont reproduites, dont **28 par un test automatisé**. Deux constats restent hors exécution : **B-34** (repli sur l'index jamais atteint) et le survol `#0056b3` de **B-23**, lu dans le CSS.

| Exigence | Anomalies | Cas en échec |
|---|---|---|
| CR-1 CRUD | B-01, B-07, B-28, B-29, B-30, B-35 | TC-09, 12, 22 → 26 |
| CR-2 validation | B-02, B-03, B-08, B-15, B-31 | TC-01, 02, 06, 10, 11, 13, 20, 24, 30 |
| CR-3 libellés | B-26, B-27 | TC-27 |
| CR-4 erreurs et statuts | B-05, B-09, B-10, B-11, B-12, B-13, B-14, B-21, B-32 | TC-12, 14, 16, 17, 30, 32, 33 |
| CR-5 dates serveur | B-04, B-05, B-06 | TC-04, 12, 19 |
| CR-6 charte | B-22 → B-27 | TC-27 |

### 7.3 Ce qui fonctionne

Quatre comportements résistent et ne demandent aucune correction :

1. **la lecture** — `GET /api/tasks` renvoie exactement les documents présents, quel que soit l'ordre (TC-18), p95 41 ms sur 100 tâches ;
2. **la suppression nominale** — `204` et document réellement retiré (TC-15) ;
3. **le refus d'un identifiant mal formé** — `PUT`/`DELETE /abc` → `400` JSON (TC-14b, TC-21) ;
4. **le stockage d'un titre HTML** — conservé en texte, rendu échappé : pas de XSS stockée (TC-31).

### 7.4 Analyse par exigence

| Exigence | Verdict | Justification mesurée |
|---|---|---|
| CR-1 — CRUD complet | **Non satisfaite** | aucune création avec les données du contrat (TC-09 : 500) ; liste vide sans clic (TC-22) |
| CR-2 — validation | **Non satisfaite** | 4 entrées invalides acceptées (TC-10, 11, 13, 20), validation inopérante (TC-01) |
| CR-3 — interface en français | **Non satisfaite** | libellés anglais, priorité `[2]` (TC-27) |
| CR-4 — erreurs et statuts | **Non satisfaite** | `200` sur JSON cassé, `404` HTML, `200 null` et `204` sur id inconnu (TC-16, 17, 14, 33) |
| CR-5 — dates serveur | **Non satisfaite** | `createdAt` accepté du client puis écrasé, `updatedAt` jamais actualisé (TC-19, 12) |
| CR-6 — charte | **Non satisfaite** | police 12 px à empattements, boutons `#2ecc71`, erreurs sans fond (TC-27, P-13) |

Le produit **n'est pas livrable** : aucune exigence n'est satisfaite dans son ensemble. CR-1, CR-2 et CR-5 en sont pourtant proches : il manque une validation, un schéma cohérent et un service qui respecte les dates (§8).

### 7.5 Limites des résultats

- **Base en mémoire** : les mesures valident le coût applicatif, pas les entrées-sorties disque d'un MongoDB réel.
- **Navigateur unique** : Chrome du poste, 1100 × 800 ; aucun test multi-navigateur ni mobile.
- **Une anomalie non exécutée** (B-34) : le repli sur l'index n'est jamais atteint.
- **Pas de non-régression possible** tant que les corrections ne sont pas appliquées : la suite est rouge par construction.
- **Pas d'intégration continue** : commandes manuelles, reproductibilité liée au poste.

---

## 8. Corrections et vérification

### 8.1 Principe

Les corrections sont **proposées, non appliquées** : l'application doit rester dans l'état défectueux du §3 pour l'évaluation. Chaque correction est écrite au fichier et à la ligne, et la suite du §6 sert de **dispositif de vérification** : une correction est acceptée quand ses cas passent au vert sans en faire échouer d'autres.

### 8.2 Corrections proposées

**Lot 1 — données et contrat (débloque CR-1, CR-2, CR-5)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-01 | `utils/validation.js` | retourner `{ok:false, errors:[{field,message}]}` : `title` texte non vide après `trim`, `priority` ∈ `low/medium/high`, refus des types non textuels | TC-01, 02, 06, 08 |
| C-02 | `models/task.js` | `title` requis et `trim`, `priority` en `String` avec `enum`, `createdAt` `immutable` | TC-03, 04, 09, 19 |
| C-03 | `models/task.js` | hooks `pre('save')` et `pre('findOneAndUpdate')` posant `updatedAt` | TC-05, 12 |
| C-04 | `services/taskService.js` | retirer `data.createdAt = new Date()` | TC-12 |
| C-05 | `routes/tasks.js` | tester la validation et répondre `400` avec les champs fautifs ; `PUT`/`DELETE` sur id inconnu → `404` | TC-09 → 11, 13, 14, 20, 33 |

**Lot 2 — contrat d'erreur (débloque CR-4)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-06 | `server.js` | `res.status(err.status \|\| 500)`, message générique côté client, détail en journal | TC-16, 30, 32 |
| C-07 | `server.js` | `express.json({limit:'100kb'})` + handler `entity.too.large → 413` | TC-32 |
| C-08 | `server.js` | route finale `404` JSON après le routeur | TC-17 |
| C-09 | `routes/tasks.js` | supprimer les `try/catch` locaux qui masquent la cause (`next(e)`) | TC-09, 12, 16 |

**Lot 3 — interface (débloque CR-1, CR-3, CR-6)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-10 | `App.vue` | `onMounted(loadTasks)` ; vérifier `res.ok` avant d'affecter `tasks.value` | TC-22, 35 |
| C-11 | `App.vue` | création non optimiste : attendre le `201`, puis insérer la tâche renvoyée ; en cas d'échec, erreur visible et saisie conservée | TC-23, 24 |
| C-12 | `App.vue` | `PUT /:id` et `DELETE /:id` avec `t._id`, rafraîchir depuis l'API après succès | TC-25, 26 |
| C-13 | `App.vue` | libellés FR (« + Ajouter une tâche », « Afficher les tâches », « Modifier », « Supprimer », « Enregistrer », « Annuler », « Aucune tâche pour le moment. »), priorité en toutes lettres | TC-27 |
| C-14 | `App.vue` | `font-family: Arial, Roboto, sans-serif; font-size:14px`, boutons `#007BFF` (survol `#0056b3`), erreurs `#c1121f` sur `#ffeef0` | TC-27, 36 |

### 8.3 Protocole de vérification

1. appliquer les lots dans l'ordre 1 → 2 → 3 ; relancer la suite complète après chaque lot ;
2. critère d'acceptation : **aucun cas ne passe de réussi à échoué**, et les cas de la colonne « Cas vérifiés » passent au vert ;
3. à la fin : `npm test` → **28/28**, `npm run test:e2e` → **8/8**, `npm run perf` → **2/2**, soit **38/38** exécutions ;
4. vérifier la charte sur capture en complément de TC-27 (survol `#0056b3` non mesurable en headless) ;
5. conserver les traces avant/après : preuve de non-régression.

Estimation : lot 1 = 1 h, lot 2 = 30 min, lot 3 = 1 h 30, vérification = 30 min.

---

## 9. Conclusion et bilan

TaskTimer **n'est pas livrable en l'état**. Sur 30 anomalies, 2 sont bloquantes : avec les données du contrat, **aucune création ni modification n'aboutit** (`500`). Autour, la validation est inopérante, les dates serveur ne sont pas respectées, les statuts d'erreur sont faux et l'interface ne reflète ni la base ni la charte.

Les tests du §6 confirment **29 anomalies sur 30** ; une seule reste à confirmer. Le bilan n'est pas exhaustif, il est **traçable** : chaque verdict renvoie à un cas, une trace et un fichier.

Ce qui fonctionne : la lecture est correcte et rapide (p95 41 ms sur 100 tâches), la suppression nominale est effective, les identifiants mal formés sont refusés en `400`, aucune injection ni XSS n'a abouti. Les défauts sont **concentrés** : un schéma, une fonction de validation, un service et quelques gestionnaires d'erreur expliquent la majorité des échecs.

Trois enseignements :

1. **la preuve avant le verdict** — B-29 et B-30 ne sont devenues des anomalies qu'après exécution, et deux formulations ont dû être corrigées par la mesure (B-12, B-15) ;
2. **un test qui échoue doit échouer pour la bonne raison** — TC-30 a d'abord échoué à cause de B-01 ;
3. **un seuil se fixe avant la mesure** — le protocole de performance n'a pas bougé, même quand l'outil prévu a dû être remplacé.

Perspectives : appliquer les trois lots du §8, brancher la suite dans une intégration continue, trancher B-34 par un test de liste sans `_id`, ajouter un test de charge sur MongoDB réel.

---

## 10. Annexes et fichiers remis

### 10.1 Livrables

| Fichier | Contenu |
|---|---|
| `doc/rapport.md` | ce rapport (sections 1 à 10) |
| `TESTING.md` | concept, stratégie et plan condensés |
| `doc/trace_api_P-02_P-09.txt` | trace brute des appels API P-02 à P-09 |
| `doc/trace_tests_unitaires.txt` | sortie brute — 9 tests |
| `doc/trace_tests_integration.txt` | sortie brute — 19 tests |
| `doc/trace_tests_e2e.txt` | sortie brute — 8 cas E2E |
| `doc/trace_perf.txt` | protocole et percentiles |
| `doc/interface_fixed.png`, `doc/P-10…P-15*.png` | captures P-01 et P-10 à P-15 |
| `doc/e2e/TC-*.png` | captures E2E (P-16 à P-21) |
| `TaskTimer_Bugged/backend/tests/` et `scripts/` | suite de tests et scripts (`probe-api.mjs`, `dev-memory-db.mjs`, `perf.mjs`) |

### 10.2 Commandes de reproduction

```bash
cd TaskTimer_Bugged/backend
npm install
npm run test:unit           # 9 tests, sans base
npm run test:integration    # 19 tests, base mémoire
node scripts/probe-api.mjs  # preuves P-02 à P-09

# pile complète (3 terminaux)
node scripts/dev-memory-db.mjs
PORT=3000 node src/index.js
cd ../frontend && npm run dev -- --host 127.0.0.1

cd ../backend
npm run test:e2e            # 8 cas dans Chrome
npm run perf                # TC-28 et TC-29
```

### 10.3 Environnement de référence

| Élément | Version |
|---|---|
| Node.js | 24.18.0 |
| mongoose / Express | 8.24.11 / 4.22.3 |
| mongodb-memory-server | 11.4.0 |
| supertest / playwright-core | 7.3.2 / 1.65.2 |
| Navigateur | Chrome du poste, 1100 × 800 |
| Système | Windows 11, Git Bash |

### 10.4 Journal de travail

Le détail des séances (dates, durées, tâches, difficultés) est tenu dans le journal de travail du module ; ce rapport n'en reprend que les résultats.

---

*Fin du rapport — version v1.2, 2 décembre 2026.*
