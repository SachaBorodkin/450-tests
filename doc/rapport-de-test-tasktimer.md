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

Le sommaire donne les chapitres et l'étendue de leurs sous-chapitres.

| Section |
|---|
| **1. Introduction et contexte** — 1.1 à 1.4 |
| **2. Mise en place de l'environnement** — 2.1 à 2.5 |
| **3. Analyse initiale de l'application** — 3.1 à 3.4 |
| **4. Concept de test** — 4.1 à 4.6 |
| **5. Stratégie et plan de test** — 5.1 à 5.5 |
| **6. Implémentation et exécution des tests** — 6.1 à 6.8 |
| **7. Résultats et analyse** — 7.1 à 7.6 |
| **8. Corrections et vérification** — 8.1 à 8.4 |
| **9. Conclusion et bilan** |
| **10. Annexes et fichiers remis** — 10.1 à 10.4 |

---

## 1. Introduction et contexte

Ce chapitre présente l'application, le mandat et le périmètre. Les noms de fichiers sont abrégés : `task.js` = `models/task.js`, `tasks.js` = `routes/tasks.js`, `validation.js` = `utils/validation.js`, `taskService.js` = `services/taskService.js` ; les autres sont complets, et `App.vue` est dans `frontend/src/`.

**Lecture des tableaux** : le **gras** marque le défaut ou le résultat qui s'écarte du contrat ; `→` entre deux identifiants est une plage (`B-28 → 30` = B-28, B-29 et B-30) ; `—` veut dire « sans objet ». Identifiants : `CR-x` exigence, `R-x` risque, `A-xx` hypothèse, `B-xx` anomalie, `TC-xx` cas de test, `P-xx` preuve, `T-xx` trace, `C-xx` correction. Dans les résultats, « doc » = document enregistré en base.

### 1.1 L'application

**TaskTimer** gère des tâches : titre, priorité (faible, moyenne, élevée), description facultative. Trois composants : un **backend** Node/Express + MongoDB (quatre routes `/api/tasks`), un **frontend** Vue 3 + Vite (proxy `/api`) et une **base** `tasktimer`.

### 1.2 Le mandat

Rôle d'**ingénieur QA** sur une application livrée avec des **défauts volontaires, non documentés** : **analyser**, **concevoir** les tests, **implémenter et exécuter** cinq types de tests, **corriger** avec preuve avant/après. Règle : **comprendre avant de tester, tester avant de corriger** ; sans preuve, pas d'anomalie.

### 1.3 Objectifs du rapport

Permettre à un lecteur extérieur de **refaire le travail** : retrouver chaque anomalie, rejouer chaque test, vérifier chaque correction. Les traces, les limites et les écarts assumés restent dans le rapport.

### 1.4 Périmètre général

Le périmètre suit les six exigences du cahier des charges ; la dernière colonne donne ce qui reste hors périmètre.

| Référence | Exigence | Testé dans le rapport | Hors périmètre |
|---|---|---|---|
| CR-1 | CRUD fiable | quatre routes `/api/tasks`, persistance en base | `GET /api/tasks/:id` |
| CR-2 | Validation | titre texte non vide, priorité `low/medium/high`, description texte | `dueDate` |
| CR-3 | Libellés français | libellés de l'interface, priorité en toutes lettres | — |
| CR-4 | Erreurs visibles | codes HTTP, corps JSON, message affiché | — |
| CR-5 | Dates serveur | `createdAt` stable, `updatedAt` actualisé | — |
| CR-6 | Charte UI | police, couleurs, libellés | mobile, accessibilité |

Hors mandat : authentification, déploiement. Le projet court sur **32 périodes en 7 séquences** ; la grille porte sur 43 critères (86 points).

---

## 2. Mise en place de l'environnement

Ce chapitre décrit le poste, l'installation et les vérifications de démarrage, ainsi que les difficultés et leur solution.

### 2.1 Matériel, système, versions et outils

Poste unique : Windows 11 Éducation 10.0.26200, Core i5-13500, 31,7 Go, Git Bash ; Chromium pour P-10 à P-15, Chrome du poste pour l'E2E ; MongoDB **non installé**, remplacé par `mongodb-memory-server` 11.4.0 ; Docker CLI présente, **démon arrêté** ; versions au tableau 10.3.

### 2.2 Installation et lancement (base, backend, frontend)

L'ordre est imposé : **base → API → interface**. Le backend se connecte avant d'écouter (`await connectMongo()` dans `src/index.js`) : sans base, il s'arrête.

```bash
# 1. base (terminal 1) — MongoDB absent, base en mémoire sur 27017
cd TaskTimer_Bugged/backend && node scripts/dev-memory-db.mjs

# 2. API (terminal 2)
cd TaskTimer_Bugged/backend && cp .env.example .env && npm install
PORT=3000 node src/index.js

# 3. interface (terminal 3)
cd TaskTimer_Bugged/frontend && npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Ports : **27017** (base), **3000** (API), **5173** (interface). Journaux attendus : `doc/trace_api_P-02_P-09.txt`. À l'arrêt, la base en mémoire et son contenu disparaissent.

### 2.3 Variables d'environnement et base de test

Deux variables dans `backend/.env.example`, **aucun secret versionné** : `MONGODB_URI=mongodb://127.0.0.1:27017/tasktimer` (démonstration) et `PORT=3000` (API).

**Isolation** : les tests imposent leur propre URI (`…/tasktimer_test`) avant de charger l'application, puis suppriment la base ; `probe-api.mjs` fait de même sur un port aléatoire. `dotenv` n'écrase pas une variable déjà exportée : d'où `PORT=3000` explicite.

### 2.4 Vérification du démarrage de l'API et de l'interface

Six vérifications valident le démarrage, avec commande et preuve.

| Vérification | Commande ou contrôle | Résultat | Preuve |
|---|---|---|---|
| `mongod` / Docker | `mongod`, Docker Desktop | **non** / **arrêté** | tableau 2.5 |
| Base en mémoire | `node scripts/dev-memory-db.mjs` | **OK**, port 27017 | journal de la base |
| Backend | `GET /api/tasks` | **200 `[]`** | `doc/trace_api_P-02_P-09.txt` |
| Frontend | `GET /` | **200** | P-10 |
| Ensemble | tâche créée par l'API, clic « Create task » | tâche visible | P-14, P-15 |
| Base après création | `Task.find({})` | **1 document** | P-15 |

La démonstration **base → API → interface** est faite. Elle révèle aussi un défaut : l'interface **n'envoie aucun `GET` au chargement**, la liste reste vide malgré une tâche en base (**B-35**).

### 2.5 Difficultés et solutions

Quatre incidents rencontrés puis résolus, chacun avec une cause et une solution reproductible (critère ENV5).

| Difficulté | Symptôme | Cause | Solution | Statut |
|---|---|---|---|---|
| MongoDB absent | `ECONNREFUSED 127.0.0.1:27017` | `mongod` introuvable | base **en mémoire** sur 27017 | Résolu |
| Docker arrêté | `open //./pipe/docker_engine` introuvable | Docker Desktop non démarré | solution écartée | Contourné |
| `PORT` prioritaire sur `.env` | `API http://localhost:0` | `PORT` déjà exportée | `PORT=3000` explicite | Résolu |
| Port 5173 occupé | Vite refuse le port | autre projet sur 5173 | port 5174 pour P-10 à P-13 | Contourné |

---

## 3. Analyse initiale de l'application

Ce chapitre décrit l'application et l'exploration faite avant les tests ; il sépare hypothèses de lecture et anomalies prouvées, avec la ligne fautive de chaque anomalie.

### 3.1 Description des composants et exploration de l'UI et de l'API

L'application a trois composants, répartis sur trois ports.

| Composant | Technologie | Port et rôle | Fichiers clés |
|---|---|---|---|
| Backend | Node 24, Express 4, Mongoose 8 | 3000, quatre routes `/api/tasks` | `server.js`, `tasks.js`, `taskService.js`, `task.js`, `validation.js` |
| Frontend | Vue 3, Vite 5 | 5173, formulaire et liste, proxy `/api` | `App.vue` |
| Base | MongoDB (en mémoire pour les tests) | 27017, base `tasktimer` | `scripts/dev-memory-db.mjs` |

L'interface est comparée à la référence (**P-01**) et capturée en marche (**P-10** à **P-15**) ; l'API est appelée sur ses quatre routes avec données valides, invalides, id inconnu ou mal formé et JSON cassé, puis comparée au code HTTP, au corps et à la base (`node scripts/probe-api.mjs`).

### 3.2 Hypothèses issues de la lecture de code

Une hypothèse est une piste de lecture, pas une anomalie : elle n'entre dans le registre `B-xx` qu'une fois reproduite. La colonne « Code fautif » donne la ligne dans la version initiale.

| ID | Hypothèse | Code fautif (fichier:ligne) |
|---|---|---|
| A-01 | `validateTaskPayload()` retourne `true` en dur | `validation.js:2` |
| A-02 | résultat de la validation jamais testé | `tasks.js:8` |
| A-03 | `title` non obligatoire (`required: false`) | `task.js:3` |
| A-04 | `priority` en `Number` au lieu de `low/medium/high` | `task.js:5` |
| A-05 | handler d'erreurs répond `200` au lieu de `500` | `server.js:14` |
| A-06 | `DELETE` renvoie `204` même en cas d'échec | `tasks.js:10` |
| A-07 | `createdAt` réécrit à chaque `PUT` | `taskService.js:5` |
| A-08 | aucun hook ne met à jour `updatedAt` | `task.js:10` |
| A-09 | création optimiste : liste changée avant la réponse | `App.vue:67` |
| A-10 | édition par index au lieu de `_id` | `App.vue:70` |
| A-11 | suppression envoie `GET` au lieu de `DELETE` | `App.vue:71` |
| A-12 | priorité affichée en valeur brute | `App.vue:44` |
| A-13 | `loadTasks()` jamais appelé au montage | `App.vue:59, 66` |

Vocabulaire : **hypothèse** (`A-xx`) = lecture non confrontée à l'exécution ; **anomalie reproduite** (`B-xx`) = écart prouvé ; **à confirmer** = écart lu, effet non observé ; **gravité** = bloquante / élevée / moyenne / faible ; **priorité** = urgence de correction.

### 3.3 Anomalies reproduites

Le tableau donne les 30 anomalies retenues : ce que le contrat attend, ce que la version initiale fait, la ligne fautive, la gravité et la priorité. La correction de chacune est au tableau 8.2. Toutes sont **reproduites** avec la preuve indiquée, sauf **B-34** (à confirmer).

| ID | Route ou écran | Exigence | Attendu (contrat) | Observé (version initiale) | Code fautif | Gravité | Priorité | Preuve |
|---|---|---|---|---|---|---|---|---|
| B-01 | `POST /api/tasks` | CR-1, CR-2 | 201 et tâche créée | **500** `create failed` si priorité texte : aucune création | `task.js:5`, `tasks.js:8` | Bloquante | Haute | P-02 |
| B-07 | `PUT /api/tasks/:id` | CR-1 | 200 et tâche modifiée | **500** `update failed`, même cause | `task.js:5`, `tasks.js:9` | Bloquante | Haute | P-04 |
| B-02 | `POST /api/tasks` | CR-2 | 400 si titre absent | **201** sans titre (même sans corps) | `validation.js:2`, `task.js:3` | Élevée | Haute | P-03 |
| B-03 | `POST /api/tasks` | CR-2 | 400 si priorité `999` | **201** avec `priority:999` | `validation.js:2`, `task.js:5` | Élevée | Haute | P-06 |
| B-04 | `POST /api/tasks` | CR-5 | `createdAt` client ignoré, date serveur | **201**, date client stockée (`2000-01-01`) | `task.js:6`, `taskService.js:4` | Élevée | Moyenne | P-07 |
| B-05 | `PUT /api/tasks/:id` | CR-5 | `createdAt` inchangé | **écrasé** | `taskService.js:5` | Élevée | Haute | P-04 |
| B-06 | `PUT /api/tasks/:id` | CR-5 | `updatedAt` actualisé | **inchangé** | `task.js:10`, `taskService.js:5` | Élevée | Haute | P-04 |
| B-08 | `PUT /api/tasks/:id` | CR-2 | 400 si titre vide | **200** avec `title:""` | `tasks.js:9`, `task.js:3` | Élevée | Moyenne | P-04 |
| B-09 | `PUT /api/tasks/:id` | CR-4 | 404 si id inconnu | **200** `null` | `tasks.js:9` | Élevée | Moyenne | P-09 |
| B-10 | `DELETE /api/tasks/:id` | CR-4 | 404 si id inconnu | **204** | `tasks.js:10` | Élevée | Moyenne | P-05 |
| B-11 | `DELETE /api/tasks/:id` | CR-4 | 500 si erreur | **204** (succès mensonger) | `tasks.js:10` | Élevée | Moyenne | TC-34 |
| B-12 | Erreurs globales | CR-4 | statut d'erreur conservé | **200** par le middleware global | `server.js:14` | Élevée | Haute | P-08 |
| B-13 | JSON mal formé | CR-4 | 400 | **200** + `error` | `server.js:14` | Élevée | Haute | P-08 |
| B-28 | Interface — création | CR-1, CR-4 | liste changée après succès | **ligne fantôme** avant réponse, échec ignoré, formulaire vidé | `App.vue:67` | Élevée | Haute | P-11, P-12 |
| B-29 | Interface — édition | CR-1 | `PUT /:id` avec `_id` | `PUT /:index` | `App.vue:70` | Élevée | Haute | TC-25 |
| B-30 | Interface — suppression | CR-1 | `DELETE /:id` | `GET /:id` | `App.vue:71` | Élevée | Haute | TC-26 |
| B-35 | Interface — chargement | CR-1 | liste reflétant la base | **aucun `GET`**, liste vide malgré 1 tâche | `App.vue:59, 66` | Élevée | Haute | P-14, P-15 |
| B-14 | Route inconnue | CR-4 | 404 **JSON** | 404 **HTML** | `server.js:11-15` | Moyenne | Basse | P-08b |
| B-15 | `POST /api/tasks` | CR-2 | titre non textuel refusé | `12345` accepté | `validation.js:2`, `task.js:3` | Moyenne | Basse | P-03b |
| B-21 | Messages d'erreur | CR-4 | message désignant le champ | `create failed` / `update failed` | `tasks.js:8, 9` | Moyenne | Moyenne | P-02, P-04 |
| B-22 | Interface — boutons | CR-6 | « Afficher les tâches », « + Ajouter une tâche » | « Create task », « Create » | `App.vue:4, 18` | Moyenne | Moyenne | P-10 |
| B-23 | Interface — couleur | CR-6 | fond `#007BFF`, survol `#0056b3` | mesuré `rgb(46,204,113)` | `App.vue:82` | Moyenne | Moyenne | P-10, P-15 |
| B-24 | Interface — erreur | CR-4, CR-6 | `#c1121f` sur `#ffeef0` | mesuré `#333` sur transparent | `App.vue:20` | Moyenne | Moyenne | P-13 |
| B-25 | Interface — police | CR-6 | Arial ou Roboto 14 px | mesuré `"Times New Roman", serif` 12 px | `App.vue:76` | Moyenne | Moyenne | P-10, P-15 |
| B-26 | Interface — libellés | CR-3, CR-6 | libellés français | `Create task`, `Create`, `Edit`, `Delete`, `Save`, `Cancel`, `No tasks yet.` | `App.vue:4, 18, 38, 39, 48, 49, 54` | Moyenne | Moyenne | P-10 |
| B-27 | Interface — priorité | CR-3 | « Faible / Moyenne / Élevée » | `[2]` ou `[medium]` | `App.vue:44` | Moyenne | Moyenne | P-11, P-15 |
| B-31 | Interface — formulaire | CR-2 | titre obligatoire | aucune validation, clic accepté | `App.vue:67` | Moyenne | Haute | P-11 |
| B-32 | Interface — chargement | CR-4 | `res.ok` vérifié | non vérifié : une erreur devient la liste | `App.vue:66` | Moyenne | Moyenne | TC-35 |
| B-33 | Interface — erreurs | CR-4 | message effacé après succès | jamais effacé | `App.vue:66` | Faible | Basse | TC-36 |
| B-34 | Interface — liste | CR-1 | clé stable `_id` | `_id` **ou** index | `App.vue:24` | Faible | Basse | à confirmer |

**Bilan : 30 anomalies — 2 bloquantes, 15 élevées, 11 moyennes, 2 faibles ; 29 reproduites, 1 à confirmer.** B-01 et B-07 bloquent tout parcours ; B-02 pollue les données sans bloquer ; B-34 (index en repli d'`_id`, jamais atteint) n'est pas démontrable.

#### Observations hors contrat (pistes d'amélioration)

Cinq constats sans exigence identifiable dans le cahier des charges (ni CORS, ni tri, ni format de sérialisation ; `GET /:id` exclu) :

| ID | Observation | Code concerné (fichier:ligne) | Raison : hors contrat |
|---|---|---|---|
| B-16 | `Access-Control-Allow-Origin: *` | `server.js:8` (`cors()`) | aucune restriction d'origine exigée |
| B-17 | `GET /api/tasks/:id` → 200 `null` | `tasks.js:7` | route hors périmètre |
| B-18 | champ `dueDate` dans le modèle | `task.js:8` | ni interdit, ni demandé |
| B-19 | champ `__v` exposé | sérialisation Mongoose | liste des champs non fixée |
| B-20 | aucun tri garanti sur `GET /api/tasks` | `taskService.js:2` | aucun ordre imposé |

### 3.4 Preuves

Trois séries de preuves : interface attendue (**P-01**), appels API réels (**P-02** à **P-09**), captures initiales (**P-10** à **P-15**).

**P-01 — interface attendue** (référence des anomalies `B-22` à `B-27`) : libellés français, « + Ajouter une tâche » sur `#007BFF`, « Afficher les tâches », priorité en toutes lettres, Arial/Roboto 14 px, état vide rédigé.

![Interface attendue : bandeau bleu « TaskTimer », bouton « Afficher les tâches », formulaire « Nouvelle tâche », bouton bleu « + Ajouter une tâche », « Aucune tâche pour le moment. »](interface_fixed.png)

**P-02 à P-09 — appels réels sur base isolée** (`tasktimer_test`, port aléatoire, base vide avant chaque scénario). Commande `node scripts/probe-api.mjs`, trace `doc/trace_api_P-02_P-09.txt`.

| Preuve | Requête | Attendu (contrat) | Observé (version initiale) | Anomalies |
|---|---|---|---|---|
| P-02 | `POST` `{"title":"Acheter du pain","priority":"medium"}` | 201, 1 doc | **500** `create failed`, 0 doc | B-01, B-21 |
| P-03 | `POST` sans corps | 400, 0 doc | **201**, 1 doc **sans `title`** | B-02, B-19 |
| P-03b | `POST` `{"title":12345,"priority":2}` | 400 | **201** `title:"12345"` | B-15 |
| P-04 | `PUT /:id` `{"title":"Acheter du lait","priority":"high"}` | 200 et `updatedAt` actualisé | **500** `update failed` | B-07, B-21 |
| P-04b | `PUT /:id` `{"title":"Acheter du lait","priority":3}` | `createdAt` stable, `updatedAt` actualisé | **200** ; `createdAt` écrasé, `updatedAt` inchangé | B-05, B-06 |
| P-04c | `PUT /:id` `{"title":"","priority":3}` | 400 | **200** avec `title:""` | B-08 |
| P-05 | `DELETE` id inconnu, puis id existant | 404 puis 204 | **204** puis **204** | B-10 |
| P-06 | `POST` `{"priority":999}` | 400 | **201**, `priority:999` en base | B-03 |
| P-07 | `POST` `{"createdAt":"2000-01-01"}` | date serveur | **201**, date client stockée | B-04 |
| P-08 | `POST` corps tronqué `{"title":` | 400 JSON | **200** `Something went wrong` | B-12, B-13 |
| P-08b | `GET /api/inconnue` | 404 JSON | **404 HTML** | B-14 |
| P-09 | `PUT /0123…4567` | 404 | **200** `null` | B-09 |

**B-12** ne vaut que pour le middleware global ; **B-15** est confirmée par `title:12345` ; la priorité numérique (`priority:2`) passe, seul format accepté par le modèle initial.

**P-10 à P-15 — captures de l'interface** (en-tête `TaskTimer (Bug)`). P-10 à P-13 : backend arrêté ; P-14 et P-15 : pile complète.

![Interface buguée : boutons verts « Create task » et « Create », police à empattements, « No tasks yet. »](P-10_interface_initiale.png)

P-10 : anglais et police à empattements ; P-11 : ligne fantôme sans titre, formulaire vidé ; P-12 : ligne disparue après rechargement ; P-13 : erreur « Load failed » en gris, sans fond.

**P-14 — 1 tâche en base, interface affichant « No tasks yet. »**

![Interface chargée alors que la base contient une tâche : la liste affiche « No tasks yet. »](P-14_liste_non_chargee.png)

Trace réseau : **aucun appel `/api/tasks`** au chargement ; un `fetch` manuel renvoie la tâche, qui apparaît après clic sur « Create task » (**P-15**) avec sa priorité brute. Mesures :

| Élément | Mesuré dans le navigateur (`getComputedStyle`) | Attendu (charte) | Anomalie liée |
|---|---|---|---|
| Police | `"Times New Roman", serif`, **12 px** | Arial/Roboto 14 px | B-25 |
| Fond des boutons | `rgb(46, 204, 113)` | `#007BFF` | B-23 |
| Couleur / fond d'erreur | `rgb(51, 51, 51)` / transparent | `#c1121f` / `#ffeef0` | B-24 |
| Priorité affichée | `[2]` | « Moyenne » | B-27 |

---

## 4. Concept de test

Ce chapitre fixe ce que les tests prouvent, sur quoi ils portent et quand ils s'arrêtent ; ces règles précèdent l'exécution.

### 4.1 Objectifs

1. **Prouver la conformité** aux six exigences CR-1 à CR-6, parcours nominal compris.
2. **Confirmer ou infirmer** les 30 anomalies, avec une preuve reproductible.
3. **Révéler les défauts non vus** : limites de données (titre long, caractères spéciaux) et robustesse (JSON cassé, identifiants inconnus).
4. **Mesurer** le temps de réponse de l'API et l'absence d'écriture quand une requête est refusée.

Un test qui échoue parce qu'il détecte un défaut est un **résultat attendu** : il alimente les résultats du chapitre 7.

### 4.2 Périmètre et exclusions

Le périmètre reprend les six exigences ; chaque exclusion est justifiée et garde sa conséquence sur la lecture des résultats.

| Exclusion | Raison | Conséquence |
|---|---|---|
| Authentification, `GET /:id`, `dueDate` | hors contrat | B-17, B-18 = pistes |
| CORS, tri, champ `__v` | non exigés | B-16, B-19, B-20 = pistes |
| Déploiement, mobile, accessibilité | hors mandat | non testés |
| Charge > 100 tâches / 200 requêtes | aucun objectif au cahier des charges | seuils de performance limités à ce cadre |
| Tests d'intrusion | seule la validation est vérifiée | sécurité restreinte, assumée |

### 4.3 Types et niveaux de tests

Cinq niveaux couvrent le contrat : règle isolée, API, interface réelle, performance et sécurité. Chaque niveau a son angle de preuve.

| Niveau | Objet | Base de données | Ce que le test prouve | Cas de test |
|---|---|---|---|---|
| **Unitaire** | `validateTaskPayload`, conversion de priorité, dates | aucune | la règle isolée respecte le contrat | TC-01 à 08 (8 cas) |
| **Intégration API** | quatre routes + Mongoose sur base jetable | utilisée, puis relue | code, corps **et** base cohérents | TC-09 à 21 (13 cas) |
| **End-to-end** | UI + API + base dans un vrai navigateur | préparée (1 tâche) | ce qui est vu est enregistré | TC-22 à 27 (6 cas) |
| **Performance** | `GET` et `POST` sous charge modérée | vide ou préparée | p95 sous un seuil fixé avant mesure | TC-28, 29 (2 cas) |
| **Sécurité** | entrées hostiles (NoSQL, XSS, corps volumineux) | vide | refus sans écriture ni exécution | TC-30 à 33 (4 cas) |

**36 cas**, chacun lié à une exigence et à une anomalie ; les fichiers de test sont au tableau 6.1.

### 4.4 Risques, impacts et liens avec les anomalies

Six risques relient une anomalie à son effet pour l'utilisateur et pour les données ; les corrections sont au chapitre 8.

| ID | Risque | Impact utilisateur | Impact données | Anomalies liées | Cas de test |
|---|---|---|---|---|---|
| R1 | L'interface annonce un succès inexistant | perte de saisie, fausse confiance | rien n'est enregistré | B-01, 28 → 30, 35 | TC-22, 23, 25, 26 |
| R2 | Données invalides acceptées | liste inutilisable | base polluée | B-02, 03, 08, 15, 31 | TC-01, 02, 10, 11, 13, 24 |
| R3 | Dates serveur fausses | tri et historique incohérents | traçabilité perdue | B-04, 05, 06 | TC-04, 05, 12, 19 |
| R4 | Suppression non effective | la tâche revient au rechargement | données fantômes | B-10, 11, 30 | TC-14, 15, 26, 33 |
| R5 | Erreurs masquées par un `200` | diagnostic impossible | erreurs silencieuses | B-12, 13, 14 | TC-16, 17 |
| R6 | Charte non respectée | livrable non conforme | — | B-22 → 27 | TC-27 |

### 4.5 Ressources, données et environnement de test

La base de test est **dédiée et jetable** (`tasktimer_test`), jamais `tasktimer` ; chaque exécution repart d'une base vide. Jeux de données :

**J1** tâche nominale `{"title":"Acheter du pain","priority":"medium"}` (TC-09, 29) ; **J2** corps vides, `{}`, titre `""`, `"   "`, `12345` (TC-01, 06, 10, 13, 20) ; **J3** priorités `"urgent"`, `999`, `null`, `"high"`, `2` (TC-02, 11, 12) ; **J4** titre de 500 caractères, accents, caractères spéciaux (TC-07, 23) ; **J5** `{"$ne":null}`, `<script>alert(1)</script>`, corps de 200 ko (TC-30, 31, 32) ; **J6** 100 tâches générées (TC-28).

### 4.6 Critères d'entrée et de sortie mesurables

Les critères d'entrée vérifient que le banc est prêt ; les critères de sortie disent quand le travail est fini.

**Entrée** : `npm install` fait ; `dev-memory-db.mjs` démarre ; base de test vide et accessible ; les quatre routes répondent ; preuves P-01 à P-15 disponibles.

| Critère de sortie | Seuil ou valeur attendue |
|---|---|
| Cas exécutés | **36 / 36**, ou écart justifié pour chacun |
| Traçabilité | chaque cas lie exigence, anomalie et preuve |
| Anomalies | confirmée, infirmée ou non vérifiée, avec preuve |
| Après correction | **36 / 36** en réussite, **0 régression** |
| Performance | p95 sous le seuil fixé avant mesure (TC-28, TC-29) |
| Défaut résiduel | documenté : identifiant, impact, justification, accord, date de réexamen |

Un cas non exécuté s'écrit « Non exécuté » avec sa raison ; un défaut résiduel exige une décision écrite.

---

## 5. Stratégie et plan de test

Ce chapitre donne l'ordre, les outils et le plan des 36 cas ; le tableau 5.5 réunit données, attendu, observé initial et anomalie, le tableau 6.1 ce que la suite ajoute.

### 5.1 Approche basée sur les risques et priorisation justifiée

La priorité suit la gravité et l'urgence de correction.

| Priorité | Anomalies | Raison | Cas de test principaux |
|---|---|---|---|
| **P1 — bloquantes** | B-01, 07 | aucun parcours nominal ne fonctionne | TC-09, 12 |
| **P2 — élevées, données et erreurs** | B-02 → 06, 08 → 13 | intégrité, dates, visibilité des erreurs | TC-01 → 03, 10 → 14, 16, 17, 19, 20, 30, 32 → 34 |
| **P3 — élevées, interface** | B-28 → 30, 35 | l'interface doit refléter la base | TC-22, 23, 25, 26 |
| **P4 — moyennes** | B-14, 21 → 27, 31, 32 | contrat de réponse et charte | TC-08, 24, 27, 35 |
| **P5 — faibles** | B-33, 34 | gêne mineure | TC-36 |

**Pas de blocage en cascade** : les autres cas restent exécutables avec des données de contournement (priorité numérique, insertion directe).

### 5.2 Outils et justification

Chaque outil est choisi pour ce qu'il prouve. Les outils de test restent en `devDependencies` ; les dépendances de production ne changent pas.

| Outil | Usage | Justification |
|---|---|---|
| `node --test` (Node 24) | unitaire + intégration | aucune dépendance de framework, sortie TAP |
| **supertest** | appels HTTP sans ouvrir de port | `server.js` exporte `app` : on teste l'application réelle |
| **mongodb-memory-server** 11.4.0 | base jetable | MongoDB absent, aucune donnée réelle touchée |
| **Playwright** (Chrome) | end-to-end | réseau, rendu et styles calculés observables |
| `scripts/perf.mjs` | performance | 200 requêtes, 10 simultanées, p50/p95/p99 exacts |
| `probe-api.mjs`, `dev-memory-db.mjs` | preuves API et démonstration | déjà écrits, exécutés, fournis |

### 5.3 Ordre d'exécution et justification

L'ordre va du code vers l'utilisateur : un échec unitaire explique les échecs d'intégration, l'inverse n'est pas vrai.

| Ordre | Niveau | Pourquoi à ce rang | Cas |
|---|---|---|---|
| 1 | Unitaires | rapides, ils isolent la cause avant tout appel réseau | TC-01 → 08 |
| 2 | Intégration API | prouve le contrat (code, corps, base) sans l'interface | TC-09 → 21 |
| 3 | Sécurité | mêmes routes, vérifie le refus **sans écriture** | TC-30 → 33 |
| 4 | End-to-end | vérifie ce que l'utilisateur voit ; dépend de l'étape 2 | TC-22 → 27, 35, 36 |
| 5 | Performance | protocole et seuil figés avant la mesure | TC-28, 29 |
| 6 | Non-régression | les 38 exécutions rejouées après chaque correction | tous |

### 5.4 Scénarios : CRUD, erreurs et limites

Neuf scénarios regroupent les cas par intention.

| Scénario | Objet | Cas de test |
|---|---|---|
| S1 | CRUD nominal | TC-09, 15, 18, 23, 25, 26 |
| S2 | validation : titre vide, priorité hors liste, types faux | TC-01, 02, 06, 10, 11, 13, 20 |
| S3 | erreurs et statuts : JSON cassé, id inconnu, route inconnue | TC-14, 16, 17, 21 |
| S4 | dates serveur | TC-04, 05, 12, 19 |
| S5 | charte et libellés | TC-27 |
| S6 | cohérence interface / base | TC-22, 23, 24, 25, 26 |
| S7 | limites : 500 caractères, accents, 0 et 100 tâches | TC-07, 08, 18, 28 |
| S8 | performance | TC-28, 29 |
| S9 | sécurité : NoSQL, XSS, corps volumineux | TC-30, 31, 32, 33 |

### 5.5 Cas de test détaillés et conditions de réussite

Chaque cas est reproductible seul ; il ne réussit que si **code HTTP**, **corps** et **base** concordent. « Attendu » = ce que le contrat demande ; « Observé » = ce que la version initiale fait. Verdict : **Réussi** = elle fait ce qui est attendu ; Échec = elle ne le fait pas.

**Tests unitaires** — sans base, fichier `tests/unit/validation.test.js`.

| ID | Exigence / risque | Données | Attendu | Observé (version initiale) | Verdict | Anomalie liée |
|---|---|---|---|---|---|---|
| TC-01 | CR-2 / R2 | `validateTaskPayload({priority:"medium"})` | refus : titre obligatoire | renvoie `true` | Échec | B-02 |
| TC-02 | CR-2 / R2 | `{title:"T", priority:"urgent"}` | refus : priorité hors liste | renvoie `true` | Échec | B-03 |
| TC-03 | CR-2 | `{title:"T", priority:"medium"}` | accepté ; valeur `medium` | `Path.cast('medium')` → `NaN` | Échec | B-01 |
| TC-04 | CR-5 / R3 | `new Task({…, createdAt:"2000-01-01"})` | date serveur | document daté `2000-01-01` | Échec | B-04 |
| TC-05 | CR-5 / R3 | document existant | `updatedAt` > `createdAt` | aucun hook `updatedAt` | Échec | B-06 |
| TC-06 | CR-2 | `{title:12345, priority:"medium"}` | refus : titre non textuel | renvoie `true` | Échec | B-15 |
| TC-07 | CR-2 | `{title:"T"}` sans `description` | `description` = `""` | `description` = `""` | **Réussi** | — |
| TC-08 | CR-4 | `{title:"", priority:"urgent"}` | message nommant `title` et `priority` | aucun message | Échec | B-21 |
| contrôle | — | corps conforme | accepté | accepté | Réussi | — |

**Tests d'intégration API** — `tests/integration/api.test.js`, base vide avant chaque cas.

| ID | Exigence / risque | Données et étapes | Attendu | Observé (version initiale) | Verdict | Anomalie liée |
|---|---|---|---|---|---|---|
| TC-09 | CR-1 / R1 | `POST` J1 | 201, `_id`, 1 doc, `medium` | **500** `create failed`, 0 doc | Échec | B-01, 21 |
| TC-10 | CR-2 / R2 | `POST` sans corps | 400 + `error`, 0 doc | **201**, 1 doc sans titre | Échec | B-02 |
| TC-11 | CR-2 / R2 | `POST` `{"title":"T","priority":999}` | 400, 0 doc | **201** pour `priority:999` | Échec | B-03 |
| TC-12 | CR-5 / R3 | 1 doc ; `PUT /:id` `{"title":"Acheter du lait","priority":"high"}` puis `GET` | 200 ; titre modifié ; `createdAt` inchangé ; `updatedAt` postérieur | `createdAt` écrasé, `updatedAt` inchangé | Échec | B-05, 06, 07 |
| TC-13 | CR-2 / R2 | 1 doc ; `PUT /:id` titre `""` | 400, document inchangé | **200**, titre écrasé par `""` | Échec | B-08 |
| TC-14 | CR-4 / R4 | id inconnu `0123…4567` : `PUT` puis `DELETE` | 404, 0 doc supprimé | **200** `null` sur id inconnu | Échec | B-09, 10 |
| TC-14b | CR-4 | id mal formé | 400 JSON | 400 JSON | **Réussi** | — |
| TC-15 | CR-1 / R4 | 1 doc connu : `DELETE /:id` | 204 sans corps, 0 doc | 204, 0 doc | **Réussi** | — |
| TC-16 | CR-4 / R5 | `POST` corps tronqué `{"title":` | 400 JSON, 0 doc, processus vivant | **200** `Something went wrong` | Échec | B-12, 13 |
| TC-17 | CR-4 / R5 | `GET /api/route-inconnue` | 404 JSON + `error` | 404 **HTML** | Échec | B-14 |
| TC-18 | CR-1 | 3 tâches préparées : `GET /api/tasks` | 200, les 3 `_id`, quel que soit l'ordre | exactement les 3 `_id` | **Réussi** | — |
| TC-19 | CR-5 / R3 | `POST` `{…,"createdAt":"2000-01-01"}` puis `GET` | `createdAt` = date serveur | date client stockée `2000-01-01` | Échec | B-04 |
| TC-20 | CR-2 / R2 | `POST` `{"title":"   ","priority":"medium"}` | 400 après `trim`, 0 doc | **201**, 1 doc sans titre | Échec | B-02 |
| TC-21 | CR-4 | `PUT /abc` | 400 JSON `error` | 400 JSON | **Réussi** | — |
| TC-34 | CR-4 / R4 | 1 doc ; panne simulée de `findByIdAndDelete` : `DELETE /:id` | 500 + `error`, document en base | **204** (succès mensonger), document intact | Échec | B-11 |

**Tests end-to-end** — `tests/e2e/e2e.mjs`, Chrome, base amorcée, pile 27017 / 3000 / 5173.

| ID | Exigence / risque | Données et étapes | Attendu | Observé (version initiale) | Verdict | Anomalie liée |
|---|---|---|---|---|---|---|
| TC-22 | CR-1 / R1 | base avec 1 tâche `medium` ; ouvrir `/` | ligne visible **sans clic**, « Moyenne » | **0 ligne** pour 1 document en base | Échec | B-35 |
| TC-23 | CR-1 / R1 | saisir « Acheter du lait », « + Ajouter une tâche », F5 | ligne visible, 1 doc, visible après F5 | ligne affichée, 1 → 1 doc, **0 ligne après F5** | Échec | B-28, 01, 35 |
| TC-24 | CR-2 / R2 | titre vide ; cliquer le bouton d'ajout | erreur visible, saisie conservée, 0 ligne, 0 doc | **aucune erreur**, lignes 1 → 2, docs 1 → 1 | Échec | B-31, 28 |
| TC-25 | CR-1 / R1 | 1 tâche ; « Modifier », nouveau titre, « Enregistrer », F5 | `PUT` sur `_id`, titre persistant | base inchangée, **0 ligne après F5** | Échec | B-29 |
| TC-26 | CR-1 / R4 | 1 tâche ; « Supprimer », F5 | `DELETE` émis, ligne absente après F5 | document **toujours en base**, **1 ligne** après F5 | Échec | B-30 |
| TC-27 | CR-3, 6 / R6 | interface chargée ; mesurer libellés et `getComputedStyle` | libellés FR ; `#007BFF` (survol `#0056b3`) ; Arial/Roboto 14 px ; erreur `#c1121f` sur `#ffeef0` | `"Times New Roman", serif` 12 px, `rgb(46,204,113)`, libellés anglais | Échec | B-23 → 27 |
| TC-35 | CR-4 / R5 | liste chargée ; `GET` forcé en 500 ; recharger | erreur visible, liste conservée | **lignes 3 → 0**, aucun message | Échec | B-32 |
| TC-36 | CR-4 | liste chargée ; `GET` en échec puis rétabli | erreur effacée après succès | `Load failed` **toujours visible** | Échec | B-33 |

**Performance** — `scripts/perf.mjs`, protocole figé avant mesure. Les quatre cas de sécurité TC-30 à TC-33 sont au tableau 6.7.

| ID | Exigence / risque | Données et étapes | Attendu | Observé (version initiale) | Verdict | Anomalie liée |
|---|---|---|---|---|---|---|
| TC-28 | — | 100 tâches (J6), 200 `GET`, 10 connexions | p95 **< 200 ms**, 0 `5xx` | p95 41,3 ms, 0 non-2xx | **Réussi** | — |
| TC-29 | — | base vide, 200 `POST` J1 uniques, comptage | p95 **< 300 ms**, 200 docs | p95 19,7 ms, 200 / 200 docs | **Réussi** | B-01 |

*Seuils* : liste en moins d'une seconde → p95 200 ms sous 10 requêtes simultanées (marge 5× sur 2–3 ms) ; 300 ms en écriture ; toute réponse `5xx` invalide la série.

---

## 6. Implémentation et exécution des tests

Ce chapitre décrit la suite, les commandes et les résultats sur la version initiale ; détail par cas au tableau 5.5, résumé par niveau avec sa trace.

### 6.1 Architecture et fichiers des tests

La suite est rangée par niveau ; chaque ligne donne les cas et ce que le fichier ajoute à la suite.

```
tests/unit/validation.test.js   TC-01 à 08 (8 + 1 contrôle) — ok:false, champs errors, enum, setter createdAt, hook updatedAt, description par défaut
tests/integration/api.test.js   TC-09 à 21, 30 à 34 (19) — code, corps, comptage en base ; variante TC-14b ; panne simulée TC-34
tests/e2e/e2e.mjs               TC-22 à 27, 35, 36 (8) — écran, base, F5, requêtes émises, styles calculés, captures E2E_CAPTURES
scripts/perf.mjs                TC-28, 29 — 200 requêtes, 10 simultanées, p50/p95/p99, non-2xx, comptage
scripts/probe-api.mjs           P-02 à P-09 — appels rejoués sur port aléatoire (tasktimer_test)
scripts/dev-memory-db.mjs       base mémoire pour la démonstration
```

Runner `node --test`, `node:assert/strict`, HTTP par **supertest**, base **mongodb-memory-server**, navigateur **playwright-core** + Chrome, charge par `fetch`. Aucun double sur l'application : seuls base et attentes sont maîtrisés ; `autocannon`, sans p95, est remplacé sans changer le protocole.

### 6.2 Commandes, configuration et préparation des données

Six commandes ; les tests unitaires et d'intégration n'ont besoin d'aucune variable (`MongoMemoryServer` fournit l'URI). Les tests E2E exigent la pile du tableau 2.2 et sortent en code 2 sinon.

| Commande (depuis `backend/`) | Effet | Pile requise (base, API, interface) | Durée |
|---|---|---|---|
| `npm test` | unitaires + intégration | non | 11 s |
| `npm run test:unit` | unitaires seuls | non | 0,3 s |
| `npm run test:integration` | intégration (démarre la base mémoire) | non | 10 s |
| `npm run test:e2e` | end-to-end | oui : 27017, 3000, 5173 | 22 s |
| `npm run perf` | TC-28 et TC-29 | non | 6 s |
| `npm run test:coverage` | unitaires + intégration, couverture de `src/` | non | 2 s |

**Données** : `deleteMany({})` avant chaque cas, jeux J1 à J6 ; E2E préfixe `E2E ` et nettoie dans `finally`. **Traces** : `doc/trace_tests_*.txt` et `doc/trace_perf.txt` (fichiers au tableau 10.1).

### 6.3 Tests unitaires

`npm run test:unit` : **9 exécutions, 2 réussies** (TC-07, contrôle), **7 échouées** (code 1, trace T-01). TC-01, 02 et 06 échouent car `validateTaskPayload()` renvoie `true` en dur (`validation.js:2`). TC-03 isole B-01 : le schéma convertit `"medium"` en `NaN` (`task.js:5`). TC-04 et TC-05 relèvent le `createdAt` client et l'absence de hook `updatedAt`.

### 6.4 Tests d'intégration API

`npm run test:integration` : **19 exécutions, 5 réussies** (TC-14b, 15, 18, 21, 31), **14 échouées** (trace T-02). Trois causes : les **erreurs d'entrée passent pour des pannes serveur** (`500`/`200` au lieu de `400`/`413`) ; les routes **ne distinguent pas « rien à faire » de « fait »** (`200 null`, `204`) ; une **panne de suppression passe pour un succès** (TC-34).

### 6.5 Tests end-to-end

`npm run test:e2e` : **8 exécutions, 0 réussie** (trace T-03, captures P-16 à P-21). TC-25, 26, 35 et 36 confirment **B-29, B-30, B-32, B-33** : `PUT /:index` et `GET` sur l'`_id` (la ligne quitte l'écran, pas la base) et pannes réseau simulées (`page.route`).

### 6.6 Performance

Le protocole est figé avant la mesure : 200 requêtes, 10 simultanées, p95 < 200 ms en lecture, < 300 ms en écriture, taux d'erreur nul.

| Cas | Jeu de données | p50 | p95 | p99 | Réponses en erreur (non-2xx) | Seuil p95 | Verdict |
|---|---|---|---|---|---|---|---|
| TC-28 `GET /api/tasks` | 100 tâches | 18,1 ms | **41,3 ms** | 57,8 ms | 0 / 200 | < 200 ms | **Réussi** — 4,8× sous le seuil |
| TC-29 `POST /api/tasks` | 200 créations | 12,8 ms | **19,7 ms** | 40,2 ms | 0 / 200 | < 300 ms | **Réussi** — 15× sous le seuil |
| TC-29 : documents en base | 200 créations | — | — | — | — | 200 docs attendus | **Réussi** — 200 / 200 |

**Aucun défaut de performance** : 41 ms de p95 reste loin du budget d'une seconde. Base en mémoire : la mesure valide l'algorithme et le coût applicatif, pas les disques d'un MongoDB réel.

### 6.7 Sécurité

Quatre entrées hostiles (fichier d'intégration, trace T-02) vérifient que le refus n'écrit rien et n'exécute rien.

| Cas | Exigence / risque | Entrée et étapes | Attendu | Observé (version initiale) | Verdict | Anomalie liée |
|---|---|---|---|---|---|---|
| TC-30 | CR-2 / R2 | `POST` `{"title":{"$ne":null},"priority":"medium"}`, comptage | 400, 0 doc, sans `500` | **500**, 0 doc | Échec | B-02, 12 |
| TC-31 | CR-2 | `POST` titre `<script>alert(1)</script>`, affichage | stocké en texte, affiché échappé | stocké à l'identique, rendu échappé par Vue | **Réussi** | — |
| TC-32 | CR-4 | `POST` corps JSON de 200 ko | 413 ou 400, processus vivant, 0 doc | **200** `Something went wrong` | Échec | B-12 |
| TC-33 | CR-4 / R4 | `DELETE` id inconnu | 404, aucune suppression | **204**, aucune suppression | Échec | B-10 |

**Aucune injection n'aboutit** : `$ne` refusé par le transtypage, HTML rendu en texte ; le refus de TC-30 vient du transtypage, pas d'une validation : la faiblesse est le **contrat d'erreur**.

### 6.8 Preuves

Chaque type de test a sa commande et sa trace brute ; les fichiers sont au tableau 10.1.

| Preuve | Commande ou procédure | Date et version | Résultat (réussis / total) |
|---|---|---|---|
| Unitaires | `npm run test:unit` | 09.12, version initiale | 2 / 9 — T-01 |
| Intégration et sécurité | `npm run test:integration` | 09.12, version initiale | 5 / 19 — T-02, P-02 à P-09 |
| End-to-end | pile complète, `npm run test:e2e` | 09.12, version initiale | 0 / 8 — T-03, captures P-16 à P-21 |
| Performance | `npm run perf` | 09.12, version initiale | 2 / 2 — T-04 |
| Après correction | mêmes commandes, lots 1 puis 2 puis 3 | 16.12, version corrigée | 38 / 38 — T-05 à T-08, `doc/e2e_apres/` |
| Couverture | `npm run test:coverage` | 18.12, version corrigée | 94,5 % lignes, 84,9 % branches, 88,9 % fonctions — `doc/trace_couverture.txt` |

---

## 7. Résultats et analyse

Ce chapitre rassemble les résultats de la version initiale, explique les échecs et se termine par la table de traçabilité complète.

### 7.1 Synthèse chiffrée

Sur 38 exécutions, **9 réussissent et 29 échouent** (24 %) : 36 cas du plan, plus 2 variantes (TC-03, TC-14b).

| Niveau | Exécutions | Réussies | Échouées | Taux de réussite |
|---|---|---|---|---|
| Unitaires | 9 | 2 | 7 | 22 % |
| Intégration API | 19 | 5 | 14 | 26 % |
| End-to-end | 8 | 0 | 8 | 0 % |
| Performance | 2 | 2 | 0 | 100 % |
| **Total** | **38** | **9** | **29** | **24 %** |

### 7.2 Anomalies confirmées par l'exécution

**29 anomalies sur 30** sont reproduites, dont **28 par un test automatisé** ; **B-24** par capture (P-13) ; **B-34** reste à confirmer ; le survol `#0056b3` de **B-23** est lu dans le CSS.

### 7.3 Ce qui fonctionne

Quatre fonctions respectent déjà le contrat : lecture (TC-18, p95 41,3 ms), suppression nominale (TC-15), id mal formé refusé en 400 JSON (TC-14b, 21), titre HTML rendu en texte (TC-31).

### 7.4 Analyse par exigence

Aucune des six exigences n'est satisfaite dans son ensemble sur la version initiale.

| Exigence | Verdict | Preuve mesurée | Anomalies liées |
|---|---|---|---|
| CR-1 — CRUD complet | **Non satisfaite** | aucune création avec les données du contrat (TC-09 : 500) ; liste vide sans clic (TC-22) | B-01, 07, 28 → 30, 35 |
| CR-2 — validation | **Non satisfaite** | 4 entrées invalides acceptées (TC-10, 11, 13, 20), validation inopérante (TC-01) | B-02, 03, 08, 15, 31 |
| CR-3 — interface en français | **Non satisfaite** | libellés anglais, priorité `[2]` (TC-27) | B-26, 27 |
| CR-4 — erreurs et statuts | **Non satisfaite** | `200` sur JSON cassé, `404` HTML, `200 null` et `204` sur id inconnu (TC-16, 17, 14, 33) | B-05, 09 → 14, 21, 32 |
| CR-5 — dates serveur | **Non satisfaite** | `createdAt` accepté du client puis écrasé, `updatedAt` jamais actualisé (TC-19, 12) | B-04, 05, 06 |
| CR-6 — charte | **Non satisfaite** | police 12 px à empattements, boutons `#2ecc71`, erreurs sans fond (TC-27, P-13) | B-22 → 25 |

Le produit **n'est pas livrable** ; CR-1, CR-2 et CR-5 sont pourtant proches du contrat.

### 7.5 Traçabilité

La table relie chaque exigence à son risque, à ses anomalies, à ses cas et aux résultats avant et après correction.

| Exigence | Risque | Anomalies | Cas de test | Résultat avant correction | Corrections (C-xx) | Résultat après correction |
|---|---|---|---|---|---|---|
| CR-1 | R1, R4 | B-01, 07, 28 → 30, 35 | TC-09, 12, 15, 18, 22, 23, 25, 26 | **2 réussis / 8** (TC-15, TC-18) | C-02, 04, 05, 09 → 12 | **8 / 8** — T-06, T-07 |
| CR-2 | R2 | B-02, 03, 08, 15, 31 | TC-01, 02, 06, 10, 11, 13, 20, 24 | **0 / 8** | C-01, 02, 05, 11 | **8 / 8** — T-05, T-06, T-07 |
| CR-3 | R6 | B-26, 27 | TC-22, TC-27 | **0 / 2** | C-13 | **2 / 2** — T-07 |
| CR-4 | R5 | B-09 → 14, 21, 32, 33 | TC-08, 14, 16, 17, 21, 30, 32 → 36 | **1 réussi / 12** (TC-21) | C-01, 05 → 10, 14 | **12 / 12** — T-05 à T-07 |
| CR-5 | R3 | B-04, 05, 06 | TC-04, 05, 12, 19 | **0 / 4** | C-02, 03, 04 | **4 / 4** — T-05, T-06 |
| CR-6 | R6 | B-22 → 25 | TC-27 | **0 / 1** | C-13, 14 | **1 / 1** — T-07 |

Les cas se recoupent entre exigences ; réussites initiales hors tableau : TC-07, contrôle, TC-14b, TC-31, performance.

### 7.6 Limites des résultats

La couverture de `src/` est mesurée sur la version corrigée avec `npm run test:coverage` : **94,5 % des lignes, 84,9 % des branches et 88,9 % des fonctions** (trace `doc/trace_couverture.txt`). Ce calcul ne porte que sur les tests unitaires et d'intégration ; les parcours E2E et la mesure de charge n'y entrent pas. Un taux élevé ne prouve pas la qualité des assertions : les limites ci-dessous restent valables.

- **Base en mémoire** : pas de mesure des entrées-sorties disque d'un MongoDB réel.
- **Navigateur unique** : Chrome du poste, 1100 × 800 ; ni multi-navigateur ni mobile.
- **B-34 non exécutée** : repli sur l'index jamais atteint.
- **Non-régression** vérifiée après correction seulement (chapitre 8).
- **Pas d'intégration continue** : commandes manuelles, reproductibilité liée au poste.
- **Lignes non couvertes** : `validation.js` l.13-14 (description non texte) et `tasks.js` l.20-24 (`GET /:id`, hors périmètre).

---

## 8. Corrections et vérification

Ce chapitre montre le code changé, pour quelle anomalie, et ce que les tests prouvent après correction ; preuves avant au chapitre 7, preuves après dans les traces et captures.

### 8.1 Principe

Les corrections sont **appliquées et vérifiées** : les trois lots sont dans le code et la suite sert de **dispositif de vérification** ; une correction est acceptée quand ses cas passent au vert sans régression ; aucun attendu de test n'a changé.

### 8.2 Corrections appliquées

Quatorze corrections en trois lots ; chaque ligne donne le code fautif, la correction, les anomalies et les cas qui la vérifient ; toutes sont vérifiées (tableau 8.3).

**Lot 1 — données et contrat (débloque CR-1, CR-2, CR-5)**

| # | Fichier | Code fautif (avant correction) | Correction appliquée | Anomalies corrigées | Cas qui le vérifient |
|---|---|---|---|---|---|
| C-01 | `validation.js` | `return true;` (l.2) | retourne `{ok, errors:[{field,message}]}` : titre texte non vide après `trim`, priorité ∈ `low/medium/high`, description texte facultative | B-02, 03, 08, 15, 21 | TC-01, 02, 06, 08 |
| C-02 | `task.js` | `title required:false` (l.3), `priority:Number` (l.5), `createdAt immutable:false` (l.6) | `title` requis et `trim`, `priority` en `String` avec `enum`, `createdAt` `immutable:true` et setter serveur | B-01 → 04, 07, 15 | TC-03, 04, 09, 11, 19 |
| C-03 | `task.js` | aucun hook pour `updatedAt` (l.10) | hooks `pre('save')` et `pre('findOneAndUpdate')` posant `updatedAt` | B-06 | TC-05, 12 |
| C-04 | `taskService.js` | `data.createdAt = new Date()` (l.5), données brutes transmises | retire `_id/createdAt/updatedAt`, retire l'écrasement de `createdAt`, `runValidators:true` | B-05 | TC-12 |
| C-05 | `tasks.js` | validation non testée (l.8, 9), `204` systématique (l.10) | `400 {error, errors}` sur validation, `404` sur id inconnu en `PUT`/`DELETE`, `204` seulement si supprimé | B-02, 08, 09, 10, 21 | TC-09 → 11, 13, 14, 20, 33 |

**Lot 2 — contrat d'erreur (débloque CR-4)**

| # | Fichier | Code fautif (avant correction) | Correction appliquée | Anomalies corrigées | Cas qui le vérifient |
|---|---|---|---|---|---|
| C-06 | `server.js` | middleware `res.status(200)` (l.14) | statut conservé (`err.status \|\| 500`), message générique côté client, détail en journal | B-12, 13 
| C-07 | `server.js` | `express.json()` sans limite (l.9) | `express.json({limit:'100kb'})` + `entity.too.large → 413` | B-12 (TC-32) | TC-32 |
| C-08 | `server.js` | aucune route 404 JSON (l.11-15) | route finale `404` JSON `{error:'Route inconnue'}` après le routeur | B-14 | TC-17 |
| C-09 | `tasks.js` | `catch → 500 create/update failed` (l.8, 9), `catch → 204` (l.10) | `next(e)` : l'erreur arrive au middleware avec son statut | B-01, 07, 11 | TC-09, 12, 34 |

**Lot 3 — interface (débloque CR-1, CR-3, CR-6)**

| # | Fichier | Code fautif (avant correction) | Correction appliquée | Anomalies corrigées | Cas qui le vérifient |
|---|---|---|---|---|---|
| C-10 | `App.vue` | `loadTasks` sans `onMounted` (l.59, 66), `res.ok` non vérifié (l.66) | `onMounted(loadTasks)`, contrôle `res.ok` et `Array.isArray`, erreur effacée après succès | B-32, 33, 35 | TC-22, 35, 36 |
| C-11 | `App.vue` | création optimiste (l.67), échec ignoré, formulaire vidé | attend le `201` puis recharge la liste ; en échec, erreur visible et saisie conservée ; titre vide refusé | B-28, 31 | TC-23, 24 |
| C-12 | `App.vue` | `PUT /${idx}` (l.70), `GET` au lieu de `DELETE` (l.71), clé `t._id \|\| idx` (l.24) | `PUT /:id` et `DELETE /:id` avec `t._id`, rechargement depuis l'API, clé `t._id` seule | B-29, 30, 34 
| C-13 | `App.vue` | libellés anglais (l.4, 18, 38, 39, 48, 49, 54), priorité brute (l.44) | libellés français, priorité en toutes lettres, état vide rédigé | B-22, 26, 27 | TC-27 |
| C-14 | `App.vue` | `.btn-bad` `#2ecc71` (l.82), erreur `#333` sans fond (l.20), Times New Roman 12 px (l.76) | `.btn-primary` `#007BFF` (survol `#0056b3`), erreur `#c1121f` sur `#ffeef0`, Arial/Roboto 14 px | B-23, 24, 25 | TC-27, 36 |

B-16 à B-20 restent hors contrat ; B-34 est corrigée dans le code (clé `t._id` seule) mais reste « à confirmer », son effet n'étant pas démontrable.

### 8.3 Résultats après correction

Après correction, les **38 exécutions réussissent** et aucun cas ne passe de réussi à échoué (traces `*_apres.txt`, captures `doc/e2e_apres/`).

| Niveau (nombre d'exécutions) | Avant correction : réussis | Après correction : réussis | Trace après correction |
|---|---|---|---|
| Unitaires (9) | 2 / 9 | **9 / 9** | `doc/trace_tests_unitaires_apres.txt` |
| Intégration API (19) | 5 / 19 | **19 / 19** | `doc/trace_tests_integration_apres.txt` |
| End-to-end (8) | 0 / 8 | **8 / 8** | `doc/trace_tests_e2e_apres.txt`, captures `doc/e2e_apres/` |
| Performance (2) | 2 / 2 | **2 / 2** | `doc/trace_perf_apres.txt` |
| **Total (38)** | **9 / 38** | **38 / 38** | |

Vérifications : `createdAt` = `immutable:true` + `set: () => new Date()` (TC-04, 19) ; `updatedAt` par les hooks `save` et `findOneAndUpdate` (TC-05, 12) ; `deleteTask` attend `findByIdAndDelete` pour que la panne TC-34 remonte en `500`.

Les tests ont été ajustés au contrat, **sans changer aucun attendu**.

| Fichier de test | Ajustement | Raison | Attendu modifié ? (oui / non) |
|---|---|---|---|
| `tests/integration/api.test.js` | priorité texte (`'medium'`) à la place de `2` ; TC-30, 31, 19, 14, 21 vérifient `{error, errors}` | contrat `low/medium/high` et nouveau corps d'erreur | non |
| `tests/e2e/e2e.mjs` | sélecteurs français ; TC-22 crée « E2E liste » ; TC-27 déplace la souris hors du bouton ; captures via `E2E_CAPTURES` | libellés du contrat, liste non vide, mesure hors survol, garder les captures avant | non |
| `scripts/perf.mjs` | priorité texte dans les corps `POST` | même raison que l'intégration | non |

### 8.4 Protocole de vérification

Le protocole suit cinq étapes, dans l'ordre.

1. appliquer les lots 1 → 2 → 3 : chaque correction touche le fichier prévu (diff).
2. rejouer `npm test` : unitaires 9/9, intégration 19/19 (T-05, T-06).
3. démarrer la pile, lancer `npm run test:e2e` : 8/8, aucun cas réussi ne devient échoué (T-07, `doc/e2e_apres/`).
4. lancer `npm run perf` : p95 sous le seuil, 0 non-2xx (T-08).
5. comparer avant/après : aucun attendu modifié, traces avant intactes (tableaux 8.2 et 8.3).

Le survol `#0056b3` de la charte reste lu dans le CSS, non mesuré en navigateur sans tête.

---

## 9. Conclusion et bilan

Ce chapitre résume la qualité observée, l'effet des corrections et les limites qui restent.

TaskTimer **n'est pas livrable en l'état** : 2 anomalies bloquantes (`500` à toute création ou modification conforme), validation inopérante, dates non respectées, statuts faux, interface hors charte ; **29 anomalies sur 30** sont confirmées.

| État | Tests réussis | Exigences satisfaites (sur 6) | Anomalies |
|---|---|---|---|
| Version initiale | **9 / 38** (24 %) | 0 / 6 | 29 reproduites, 1 à confirmer |
| Après correction | **38 / 38** (100 %) | 6 / 6 | B-34 à confirmer ; B-16 à B-20 hors contrat |

Ce qui fonctionnait : lecture rapide (p95 41,3 ms), suppression effective, id mal formés refusés, aucune injection ni XSS ; les défauts étaient **concentrés** dans un schéma, une validation, un service et deux gestionnaires d'erreur.

Trois enseignements : **la preuve avant le verdict** ; **un échec doit avoir la bonne cause** (TC-30 échouait d'abord à cause de B-01) ; **un seuil se fixe avant la mesure**. Perspectives : intégration continue, test de liste sans `_id` pour B-34, charge sur MongoDB réel.

---

## 10. Annexes et fichiers remis

Ce chapitre liste les fichiers remis, les commandes pour rejouer le travail et l'environnement exact des mesures.

### 10.1 Livrables

Le tableau donne chaque fichier remis et son contenu ; captures et traces sont dans `doc/`.

| Fichier | Contenu |
|---|---|
| `doc/rapport.md`, `TESTING.md` | ce rapport (sections 1 à 10) ; concept, stratégie et plan condensés |
| `doc/trace_api_P-02_P-09.txt` | trace brute des appels API P-02 à P-09 |
| `doc/trace_tests_unitaires.txt`, `_integration.txt`, `_e2e.txt`, `doc/trace_perf.txt` | sorties brutes avant correction (T-01 à T-04) |
| `doc/trace_tests_*_apres.txt`, `doc/trace_perf_apres.txt` | sorties brutes après correction (T-05 à T-08) |
| `doc/trace_couverture.txt` | sortie de `npm run test:coverage` (couverture de `src/`) |
| `doc/interface_fixed.png`, `doc/P-10…P-15*.png`, `doc/e2e/TC-*.png`, `doc/e2e_apres/TC-*.png` | captures P-01, P-10 à P-15 ; avant (P-16 à P-21) et après correction |
| `TaskTimer_Bugged/backend/tests/`, `scripts/` | suite de tests et scripts (`probe-api.mjs`, `dev-memory-db.mjs`, `perf.mjs`) |

### 10.2 Commandes de reproduction

Les commandes se lancent depuis `TaskTimer_Bugged/backend/`, sauf la dernière ligne qui passe dans `frontend/`.

```bash
cd TaskTimer_Bugged/backend && npm install
npm run test:unit           # 9 tests, sans base
npm run test:integration    # 19 tests, base mémoire
npm run test:coverage       # couverture de src/
node scripts/probe-api.mjs  # preuves P-02 à P-09

# pile complète (3 terminaux)
node scripts/dev-memory-db.mjs
PORT=3000 node src/index.js
cd ../frontend && npm run dev -- --host 127.0.0.1

cd ../backend && npm run test:e2e   # 8 cas dans Chrome
npm run perf                        # TC-28 et TC-29
```

### 10.3 Environnement de référence

Toutes les mesures viennent de cet environnement : Node.js 24.18.0, npm 11.16.0, Express 4.22.3, Mongoose 8.24.11, Vue 3.5.46, Vite 5.4.21 ; outils de test : mongodb-memory-server 11.4.0, supertest 7.3.2, playwright-core 1.65.2 ; Chrome du poste 1100 × 800, Windows 11 Éducation, Git Bash.

### 10.4 Journal de travail

Le détail des séances (dates, durées, tâches, aides, imprévus) est dans `doc/jdt-450-tests-borodkin.md` ; le rapport n'en reprend que les résultats.

---

*Fin du rapport — version v1.7, 18 décembre 2026.*
