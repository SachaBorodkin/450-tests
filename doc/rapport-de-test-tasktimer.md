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

| Section | Page |
|---|---|
| **1. Introduction et contexte** | 3 |
| **2. Mise en place de l'environnement** | 5 |
| 2.1 Matériel, système, versions et outils | 5 |
| 2.2 Installation et lancement (base, backend, frontend) | 6 |
| 2.3 Variables d'environnement et base de test | 7 |
| 2.4 Vérification du démarrage de l'API et de l'interface | 8 |
| 2.5 Difficultés et solutions | 9 |
| **3. Analyse initiale de l'application** | 10 |
| 3.1 Description des composants et exploration de l'UI et de l'API | 10 |
| 3.2 Hypothèses issues de la lecture de code | 11 |
| 3.3 Anomalies reproduites | 12 |
| 3.4 Preuves | 15 |
| **4. Concept de test** | 18 |
| 4.1 Objectifs | 18 |
| 4.2 Périmètre et exclusions | 18 |
| 4.3 Types et niveaux de tests | 19 |
| 4.4 Risques, impacts et liens avec les anomalies | 19 |
| 4.5 Ressources, données et environnement de test | 20 |
| 4.6 Critères d'entrée et de sortie mesurables | 21 |
| **5. Stratégie et plan de test** | 22 |
| 5.1 Approche basée sur les risques et priorisation | 22 |
| 5.2 Outils et justification | 22 |
| 5.3 Ordre d'exécution et justification | 23 |
| 5.4 Scénarios : CRUD, erreurs et limites | 23 |
| 5.5 Cas de test détaillés et conditions de réussite | 24 |
| **6. Implémentation et exécution des tests** | 26 |
| 6.1 Architecture et fichiers des tests | 26 |
| 6.2 Commandes, configuration et préparation des données | 26 |
| 6.3 Tests unitaires | 27 |
| 6.4 Tests d'intégration API | 28 |
| 6.5 Tests end-to-end | 29 |
| 6.6 Performance | 30 |
| 6.7 Sécurité | 30 |
| 6.8 Preuves | 31 |
| **7. Résultats et analyse** | 32 |
| 7.1 Synthèse chiffrée | 32 |
| 7.2 Anomalies confirmées par l'exécution | 32 |
| 7.3 Ce qui fonctionne | 33 |
| 7.4 Analyse par exigence | 33 |
| 7.5 Limites des résultats | 34 |
| **8. Corrections et vérification** | 34 |
| **9. Conclusion et bilan** | 36 |
| **10. Annexes et fichiers remis** | 37 |

_Pagination indicative : elle sera recalée à l'export PDF._

---

## 1. Introduction et contexte

### 1.1 L'application

**TaskTimer** est une application web de gestion de tâches : chaque tâche a un **titre**, une **priorité** (faible, moyenne, élevée) et une **description** facultative. L'utilisateur peut lister, créer, modifier et supprimer ces tâches depuis une interface unique.

L'application comprend trois éléments :

- un **backend** Node/Express adossé à MongoDB, qui expose quatre routes sous `/api/tasks` (`GET`, `POST`, `PUT /:id`, `DELETE /:id`) ;
- un **frontend** Vue 3 empaqueté par Vite, qui consomme cette API via un proxy `/api` ;
- une **base MongoDB** nommée `tasktimer`.

### 1.2 Le mandat

Le rôle tenu est celui d'un **ingénieur QA** appelé sur une application livrée par un tiers. TaskTimer a été développée avec des **défauts volontaires, non documentés** : l'objectif n'est pas de la réécrire, mais de les trouver, de les prouver, de les corriger, puis de démontrer que la correction tient.

Le mandat couvre quatre travaux, qui structurent ce rapport :

1. **analyser** l'application et identifier les risques avant de tester ;
2. **concevoir** une démarche de test (objectifs, périmètre, risques, critères mesurables) ;
3. **implémenter et exécuter** des tests de cinq types : unitaires, intégration API, end-to-end, performance et sécurité ;
4. **corriger**, revérifier et documenter chaque anomalie avec une preuve avant/après.

La règle appliquée tout du long : **comprendre avant de tester, tester avant de corriger**. Une anomalie non reproduite et sans preuve n'est pas retenue.

### 1.3 Objectifs du rapport

Ce rapport doit permettre à un lecteur qui n'a pas participé au projet de **refaire le travail** : retrouver chaque anomalie à partir d'étapes reproductibles, rejouer chaque test, vérifier chaque correction. Il documente donc les preuves (traces d'exécution, captures), les limites rencontrées et les écarts assumés, sans les masquer.

### 1.4 Périmètre général

| Inclus | Exclu |
|---|---|
| Les quatre routes CRUD sous `/api/tasks` | Authentification et gestion de comptes (non demandées) |
| La validation des données, côté API **et** interface | `GET /api/tasks/:id` (hors périmètre du cahier des charges) |
| Les dates `createdAt` / `updatedAt` | Le champ `dueDate` du modèle |
| Les messages d'erreur et leur affichage | Le déploiement en production |
| La charte graphique imposée (couleurs, police, libellés) | Le rendu sur mobile et l'accessibilité avancée |

Les exigences de référence sont celles du cahier des charges : **CR-1** (CRUD fiable), **CR-2** (validation), **CR-3** (libellés français), **CR-4** (erreurs visibles, saisie conservée), **CR-5** (dates serveur), **CR-6** (charte UI).

Le projet se déroule sur **32 périodes réparties en 7 séquences** ; la grille d'évaluation porte sur 43 critères (86 points) répartis en onze blocs, de l'environnement à la correction.

---

## 2. Mise en place de l'environnement

### 2.1 Matériel, système, versions et outils

| Élément | Valeur |
|---|---|
| Système | Windows 11 Éducation, version 10.0.26200, 64 bits |
| Processeur | Intel Core i5-13500, 14 cœurs / 20 threads |
| Mémoire | 31,7 Go |
| Node.js | **24.18.0** (poste, backend, sonde et captures) |
| npm | 11.16.0 |
| Express | 4.22.3 |
| Mongoose | 8.24.11 |
| Vue | 3.5.46 |
| Vite | 5.4.21 |
| `mongodb-memory-server` | 11.4.0 (base MongoDB en mémoire, ajouté en `devDependencies`) |
| MongoDB | **non installé** — remplacé par la base en mémoire (voir 2.2 et 2.5) |
| Docker | CLI présente, **démon arrêté** (`open //./pipe/docker_engine`) |
| Navigateur | Chromium (captures P-10 à P-15) |

Toutes les commandes sont exécutées dans un terminal **Git Bash** ; les chemins sont écrits avec des barres obliques. Une seule version de Node est utilisée pour toutes les mesures : **24.18.0**.

### 2.2 Installation et lancement (base, backend, frontend)

Ordre imposé : **base → API → interface**. Le backend ouvre sa connexion MongoDB avant d'écouter sur son port (`await connectMongo()` dans `src/index.js`) : sans base, il s'arrête.

**1. Base de données.** MongoDB n'étant pas installé et le démon Docker étant arrêté, la base est fournie par un serveur **en mémoire** lancé par un script du projet :

```bash
cd TaskTimer_Bugged/backend
node scripts/dev-memory-db.mjs
# → [MongoDB mémoire] prêt sur mongodb://127.0.0.1:27017/tasktimer
```

Le script écoute sur le port **27017**, exactement l'URI de `.env` : le backend se connecte ensuite sans modification. À l'arrêt (`Ctrl+C`), la base et son contenu disparaissent.

**2. API** (second terminal) :

```bash
cd TaskTimer_Bugged/backend
cp .env.example .env      # une seule fois
npm install               # une seule fois
PORT=3000 node src/index.js
# → [MongoDB] connected
# → [TaskTimer BUG] API http://localhost:3000
```

**3. Interface** (troisième terminal) :

```bash
cd TaskTimer_Bugged/frontend
npm install               # une seule fois
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
# → VITE v5.4.21 ready in 410 ms
# → http://127.0.0.1:5173/
```

Le frontend appelle `/api`, que Vite redirige vers `http://localhost:3000` (`vite.config.js`). Les ports réellement utilisés sont **27017** (base), **3000** (API) et **5173** (interface).

### 2.3 Variables d'environnement et base de test

Le backend ne lit que deux variables, décrites dans `backend/.env.example` — **aucun secret** n'est versionné :

| Variable | Valeur de développement | Rôle |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/tasktimer` | base utilisée par l'application |
| `PORT` | `3000` | port d'écoute de l'API |

**Transmission de l'URI.** `src/db/mongo.js` lit `process.env.MONGODB_URI` (valeur de `.env`, sinon l'URI par défaut) et ouvre la connexion. Les tests et les sondes ne passent jamais par `.env` : ils imposent leur propre URI (`mongodb://127.0.0.1:<port>/tasktimer_test`) à `mongoose.connect()` avant d'utiliser l'application. La base de démonstration `tasktimer` n'est donc jamais touchée par une exécution de test.

**Isolation.** Deux bases distinctes coexistent : `tasktimer` (démonstration, P-14/P-15) et `tasktimer_test` (tests, créée puis détruite). La sonde `scripts/probe-api.mjs` crée une instance mémoire sur un port aléatoire, y connecte l'application importée depuis `server.js`, `deleteMany({})` entre deux scénarios, puis appelle `mongoose.disconnect()` et `mongod.stop()` : aucune trace ne subsiste.

**Priorité des variables.** `dotenv` ne remplace pas une variable déjà définie dans le terminal. Si `PORT` est exporté dans le shell, la valeur de `.env` est ignorée : c'est pourquoi les commandes du rapport écrivent `PORT=3000` explicitement.

### 2.4 Vérification du démarrage de l'API et de l'interface

| Vérification | Résultat | Preuve |
|---|---|---|
| `mongod` présent sur le poste | **non** — aucune écoute sur `127.0.0.1:27017` | §2.5 |
| Démon Docker | **arrêté** — la solution « conteneur mongo » n'est pas disponible | §2.5 |
| Base en mémoire | **OK** — `[MongoDB mémoire] prêt sur mongodb://127.0.0.1:27017/tasktimer` | §2.2 |
| Backend | **OK** — `[MongoDB] connected`, `API http://localhost:3000`, `GET /api/tasks` → **200 `[]`** | §2.2 |
| Frontend | **OK** — `VITE v5.4.21 ready in 410 ms`, `GET /` → **200** | P-10 |
| **Fonctionnement conjoint** | **OK** — une tâche créée par l'API apparaît dans l'interface après chargement de la liste | **P-14, P-15** |
| Base après création | **1 document** relu directement en MongoDB (`Task.find({})`) | P-15 |

La démonstration conjointe demandée par l'évaluation est donc faite : **base → API → interface**. Elle met toutefois en évidence un défaut supplémentaire, absent de la première version du rapport : **l'interface n'envoie aucune requête `GET` au chargement** (`App.vue` n'appelle `loadTasks()` qu'au clic sur « Create task »). La liste reste donc vide alors que la base contient une tâche (P-14 → **B-35**).

### 2.5 Difficultés et solutions

| Difficulté | Symptôme | Cause | Solution appliquée |
|---|---|---|---|
| **MongoDB absent** | `ECONNREFUSED 127.0.0.1:27017` au démarrage du backend | aucun serveur MongoDB installé (`mongod` introuvable) | base **en mémoire** lancée par `scripts/dev-memory-db.mjs` sur le port 27017 |
| **Démon Docker arrêté** | `open //./pipe/docker_engine: Le fichier spécifié est introuvable` | Docker Desktop non démarré | solution écartée ; base en mémoire préférée, sans droits administrateur |
| Démarrage en cascade | le backend s'arrête avant d'écouter | `await connectMongo()` avant `app.listen()` | ordre base → API → interface documenté (2.2) |
| **`PORT` prioritaire sur `.env`** | l'API écoute sur un port inattendu (`API http://localhost:0`) | une variable `PORT` déjà exportée dans le terminal ; `dotenv` ne l'écrase pas | `PORT=3000` passé explicitement à la commande |
| **Port 5173 occupé** (séance précédente) | Vite refuse le port demandé | un autre projet occupait `127.0.0.1:5173` | frontend lancé sur `--port 5174` pour les captures P-10 à P-13 ; port 5173 rétabli depuis |
| `node_modules` du frontend absent | `'vite' n'est pas reconnu…` | dépendances non installées dans ce dossier de travail | `npm install` (aucune dépendance ajoutée au code applicatif) |
| Confusion base de dev / base de test | risque d'écraser des données | une seule URI par défaut | base `tasktimer_test` séparée, créée et détruite à chaque exécution (2.3) |

Ces incidents sont consignés ici parce qu'ils font partie du travail (critère ENV5) : chacun a une cause identifiée et une solution reproductible.

---

## 3. Analyse initiale de l'application

### 3.1 Description des composants et exploration de l'UI et de l'API

L'application comporte deux composants : un **backend** Node/Express + Mongoose (port 3000) exposant quatre routes `/api/tasks`, et un **frontend** Vue 3/Vite (port 5173) avec un formulaire et une liste, le proxy Vite renvoyant `/api` vers le backend. La base est MongoDB.

L'exploration a porté sur les deux faces : l'interface, comparée à l'interface de référence (preuve **P-01**) et capturée en fonctionnement (**P-10** à **P-15**), et l'API, les quatre routes étant appelées avec des données valides, invalides, un identifiant inconnu ou mal formé et du JSON cassé. Chaque appel est comparé au **code HTTP**, au **corps de la réponse** et à l'**état réel de la base**.

Les appels sont reproductibles par une seule commande : `node scripts/probe-api.mjs` (depuis `backend/`). La trace brute est conservée dans `doc/trace_api_P-02_P-09.txt`.

### 3.2 Hypothèses issues de la lecture de code

L'analyse du code précède la reproduction. Chaque lecture suspecte devient une hypothèse `A-xx`, avec le fichier et la ligne concernés. Une hypothèse est une piste, pas une anomalie : elle ne figure dans le tableau `B-xx` qu'une fois reproduite et prouvée.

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
| A-09 | La création est optimiste : la liste change avant la réponse | `App.vue:67` |
| A-10 | L'édition utilise l'index au lieu de `_id` | `App.vue:70` |
| A-11 | La suppression envoie `GET` au lieu de `DELETE` | `App.vue:71` |
| A-12 | Priorité affichée en valeur brute, pas en français | `App.vue:44` |
| A-13 | `loadTasks()` n'est jamais appelé au montage du composant | `App.vue:61` |

**Vocabulaire employé dans tout le rapport :**

- **hypothèse** (`A-xx`) : lecture de code non encore confrontée à l'exécution ;
- **anomalie reproduite** (`B-xx`, statut « Reproduite ») : écart constaté entre le contrat et une exécution réelle, avec preuve ;
- **à confirmer** : écart certain à la lecture, non encore observé à l'exécution ;
- **piste hors contrat** : observation technique sans exigence identifiable, séparée des anomalies (voir 3.3) ;
- **gravité** : bloquante / élevée / moyenne / faible, échelle du cahier des charges (§6) ;
- **priorité** : haute / moyenne / basse, urgence de correction, distincte de la gravité.

### 3.3 Anomalies reproduites

Colonne **Statut** : `Reproduite` = observé à l'exécution ; `À confirmer` = certain à la lecture, pas encore exécuté. Colonne **Preuve** : `P-xx` renvoie au §3.4.

| ID | Composant | Exigence | Attendu → Observé | Gravité | Priorité | Statut / preuve |
|---|---|---|---|---|---|---|
| B-01 | POST | CR-1, CR-2 | 201 → **500** `create failed` dès que `priority` vaut `low/medium/high` (chaîne convertie en `Number`) : **aucune création possible avec les données du contrat** | Bloquante | Haute | Reproduite — P-02 |
| B-07 | PUT | CR-1 | 200 → **500** `update failed`, même cause | Bloquante | Haute | Reproduite — P-04 |
| B-02 | POST | CR-2 | 400 → **201** avec une tâche sans titre (même sans corps) | Élevée | Haute | Reproduite — P-03 |
| B-03 | POST | CR-2 | priorité `999` hors énumération → 400, observé **201** | Élevée | Haute | Reproduite — P-06 |
| B-04 | POST | CR-5 | `createdAt` client ignoré, observé **stocké** (`2000-01-01`) | Élevée | Moyenne | Reproduite — P-07 |
| B-05 | PUT | CR-5 | `createdAt` stable, observé **écrasé** par l'heure de l'appel | Élevée | Haute | Reproduite — P-04 |
| B-06 | PUT | CR-5 | `updatedAt` actualisé, observé **inchangé** | Élevée | Haute | Reproduite — P-04 |
| B-08 | PUT | CR-2 | titre vide → 400, observé **200** | Élevée | Moyenne | Reproduite — P-04 |
| B-09 | PUT | CR-4 | id inconnu → 404, observé **200 `null`** | Élevée | Moyenne | Reproduite — P-09 |
| B-10 | DELETE | CR-4 | id inconnu → 404, observé **204** | Élevée | Moyenne | Reproduite — P-05 |
| B-11 | DELETE | CR-4 | erreur → 500, observé **204** (succès mensonger) | Élevée | Moyenne | Reproduite — TC-34 (panne simulée) |
| B-12 | erreurs | CR-4 | statut d'erreur conservé, observé **200** pour toute erreur atteignant le middleware global | Élevée | Haute | Reproduite — P-08 |
| B-13 | parsing | CR-4 | JSON mal formé → 400, observé **200** + `error` | Élevée | Haute | Reproduite — P-08 |
| B-28 | création UI | CR-1, CR-4 | la liste change après succès de l'API ; observé **ligne fantôme** avant réponse, échec ignoré, formulaire vidé | Élevée | Haute | Reproduite — P-11, P-12 |
| B-29 | édition UI | CR-1 | `PUT /:id` avec `_id` ; observé `PUT /:index` | Élevée | Haute | Reproduite — T-03 (TC-25) |
| B-30 | suppression UI | CR-1 | `DELETE /:id` ; observé `GET /:id` | Élevée | Haute | Reproduite — T-03 (TC-26) |
| B-35 | chargement UI | CR-1 | la liste reflète la base au chargement ; observé **aucune requête `GET`**, liste vide malgré 1 tâche en base | Élevée | Haute | Reproduite — P-14, P-15 |
| B-14 | routing | CR-4 | 404 **JSON**, observé 404 **HTML** | Moyenne | Basse | Reproduite — P-08 |
| B-15 | POST | CR-2 | `title` non textuel refusé ; observé `12345` accepté et converti en `"12345"` | Moyenne | Basse | Reproduite — P-03 |
| B-21 | erreurs | CR-4 | message désignant le champ fautif ; observé `create failed` / `update failed` | Moyenne | Moyenne | Reproduite — P-02, P-04 |
| B-22 | boutons | CR-6 | « Afficher les tâches » et « + Ajouter une tâche » ; observé « Create task » et « Create » | Moyenne | Moyenne | Reproduite — P-10 |
| B-23 | charte | CR-6 | fond `#007BFF`, survol `#0056b3` ; mesuré `rgb(46,204,113)` = `#2ecc71` | Moyenne | Moyenne | Reproduite — P-10, P-15 |
| B-24 | erreurs UI | CR-4, CR-6 | `#c1121f` sur `#ffeef0` ; mesuré `#333` sur fond transparent | Moyenne | Moyenne | Reproduite — P-13 |
| B-25 | typographie | CR-6 | Arial ou Roboto, 14 px ; mesuré `"Times New Roman", serif`, 12 px | Moyenne | Moyenne | Reproduite — P-10, P-15 |
| B-26 | libellés | CR-3, CR-6 | libellés français ; observé `Create task`, `Create`, `Edit`, `Delete`, `Save`, `Cancel`, `No tasks yet.` | Moyenne | Moyenne | Reproduite — P-10, P-11 |
| B-27 | affichage | CR-3 | « Faible / Moyenne / Élevée » ; observé `[2]` ou `[medium]` | Moyenne | Moyenne | Reproduite — P-11, P-15 |
| B-31 | formulaire UI | CR-2 | titre obligatoire ; observé aucune validation, clic accepté | Moyenne | Haute | Reproduite — P-11 |
| B-32 | chargement | CR-4 | `res.ok` vérifié ; observé non vérifié : une réponse d'erreur devient la liste | Moyenne | Moyenne | Reproduite — T-03 (TC-35) |
| B-33 | erreurs UI | CR-4 | message effacé après une action réussie ; observé jamais effacé | Faible | Basse | Reproduite — T-03 (TC-36) |
| B-34 | liste UI | CR-1 | clé stable `_id` ; observé `_id` ou index | Faible | Basse | À confirmer — `App.vue:36` |

**Bilan : 30 anomalies — 2 bloquantes, 15 élevées, 11 moyennes et 2 faibles**, dont **29 reproduites** et **1 à confirmer** (B-34). Les statuts sont mis à jour après l'exécution des tests du §6.

**Pourquoi B-34 reste non reproduite.** La clé `:key="t._id || idx"` n'utilise l'index qu'en l'absence d'`_id`. Or toute ligne affichée porte un `_id` : la base en fournit un, et la création optimiste en fabrique un. Le repli n'est donc jamais atteint dans le flux observé ; le défaut reste réel mais sans effet démontrable, d'où le statut « à confirmer » conservé.

**Pourquoi B-01 et B-07 sont bloquantes, B-02 non.** Une anomalie est bloquante si elle **empêche un parcours** (cahier des charges, §6) : avec `priority: "medium"`, aucune création ni modification valide n'aboutit — l'API est inutilisable pour son usage nominal. B-02 enregistre une tâche vide : l'atteinte est à l'**intégrité des données**, ce qui correspond à la gravité **élevée**, pas à un blocage.

#### Observations hors contrat (pistes d'amélioration)

Ces constats techniques ne sont **pas** des anomalies : le cahier des charges ne fixe ni restriction CORS, ni ordre de tri, ni format de sérialisation, et exclut `GET /api/tasks/:id` du périmètre obligatoire. Ils sont conservés comme pistes, avec leurs identifiants d'origine.

| ID | Observation | Pourquoi hors contrat |
|---|---|---|
| B-16 | `Access-Control-Allow-Origin: *` | aucune restriction d'origine n'est exigée |
| B-17 | `GET /api/tasks/:id` → 200 `null` pour un id inconnu | route explicitement hors périmètre obligatoire |
| B-18 | champ `dueDate` présent dans le modèle | non interdit, non demandé |
| B-19 | champ de version `__v` exposé dans les réponses | le contrat ne fixe pas la liste exacte des champs |
| B-20 | aucun tri garanti sur `GET /api/tasks` | aucun ordre n'est imposé par le contrat |

### 3.4 Preuves

#### P-01 — Interface attendue (référence visuelle des anomalies `B-22` à `B-27`)

![Interface attendue : bandeau bleu « TaskTimer », bouton « Afficher les tâches », formulaire « Nouvelle tâche » avec « Titre... », « Moyenne », « Description... » et bouton bleu « + Ajouter une tâche », section « Tâches » avec « Aucune tâche pour le moment. »](interface_fixed.png)

Points de comparaison : libellés **en français**, bouton d'ajout **« + Ajouter une tâche »** sur fond **`#007BFF`**, barre d'outils **« Afficher les tâches »**, priorité en toutes lettres (**« Moyenne »**), police **Arial ou Roboto 14 px**, état vide rédigé.

#### P-02 à P-09 — Appels réels sur base isolée

**Environnement** : Node 24.18.0, mongoose 8.24.11, `mongodb-memory-server` 11.4.0, base `tasktimer_test` sur un port aléatoire. **Préconditions** : aucune tâche en base (`deleteMany({})` avant chaque scénario) ; application importée depuis `server.js`, écoute sur un port éphémère. **Commande** : `node scripts/probe-api.mjs`. **Trace brute** : `doc/trace_api_P-02_P-09.txt`.

| Preuve | Requête exacte (corps JSON) | Attendu | Observé | Anomalies |
|---|---|---|---|---|
| P-02 | `POST /api/tasks` `{"title":"Acheter du pain","priority":"medium"}` | 201 + objet créé, 1 doc | **500** `{"error":"create failed"}`, **0 doc** | B-01, B-21 |
| P-02b | `POST` `{"title":"Pommes","priority":2}` | 201 | **201** + `_id`, 1 doc | (référence : la priorité **numérique** passe) |
| P-03 | `POST` **sans corps** | 400 + `error`, 0 doc | **201** `{"description":"","priority":1,…,"__v":0}`, **1 doc sans `title`** | B-02, B-19 |
| P-03b | `POST` `{"title":12345,"priority":2}` | 400 (titre non textuel) | **201** `title:"12345"` | B-15 |
| P-04 | `PUT /api/tasks/:id` `{"title":"Acheter du lait","priority":"high"}` | 200, dates serveur cohérentes | **500** `{"error":"update failed"}` | B-07, B-21 |
| P-04b | `PUT /:id` `{"title":"Acheter du lait","priority":3}` | 200, `createdAt` stable, `updatedAt` actualisé | **200** ; `createdAt` = heure de l'appel, `updatedAt` = **heure de création** | B-05, B-06 |
| P-04c | `PUT /:id` `{"title":"","priority":3}` | 400 | **200** avec `title:""` | B-08 |
| P-05 | `DELETE /api/tasks/:id` sur id **inconnu**, puis sur id existant | 404 puis 204 | **204** puis **204**, 1 → 0 doc | B-10 |
| P-06 | `POST` `{"title":"Priorité illégale","priority":999}` | 400 | **201**, `priority:999` en base | B-03 |
| P-07 | `POST` `{"title":"Date client","priority":2,"createdAt":"2000-01-01"}` | date serveur | **201**, `createdAt:"2000-01-01T00:00:00.000Z"` | B-04 |
| P-08 | `POST` corps tronqué `{"title":` | 400 + JSON | **200** `{"error":"Something went wrong"}`, 0 doc | B-12, B-13 |
| P-08b | `GET /api/inconnue` | 404 JSON | **404 HTML** (`Cannot GET /api/inconnue`) | B-14 |
| P-09 | `PUT /api/tasks/0123456789abcdef01234567` `{"title":"T","priority":2}` | 404 | **200 `null`** | B-09 |

Deux précisions méthodologiques :

- **P-08 contredit partiellement l'ancienne formulation de B-12.** Les routes `POST`/`PUT` interceptent elles-mêmes leurs erreurs et répondent `500` ; seules les erreurs qui atteignent le middleware global (JSON mal formé) sont renvoyées avec `200`. B-12 est donc reformulée ainsi : *le middleware d'erreurs remplace le statut par `200`*.
- **P-03 ne suffisait pas à démontrer B-15.** Le corps vide ne contient aucun titre numérique. Le cas a été rejoué avec `{"title":12345,"priority":2}` : la priorité numérique évite le défaut B-01 et isole bien le titre.

#### P-10 à P-15 — Captures de l'interface

Captures prises sur le frontend servi par Vite (Node 24.18.0), en-tête `TaskTimer (Bug)`. **P-10 à P-13** : backend arrêté, la requête échoue (proxy 500). **P-14 et P-15** : base en mémoire, API et interface démarrées ensemble (ports 27017, 3000, 5173).

**P-10 — État initial : boutons verts, libellés anglais, police à empattements, état vide en anglais**

![Interface buguée au chargement : boutons verts « Create task » et « Create », police à empattements, « No tasks yet. » en anglais](P-10_interface_initiale.png)

**P-11 — Clic sur « Create » avec un titre vide : une ligne fantôme apparaît, aucune erreur affichée, formulaire vidé**

![Après clic sur Create sans titre : une ligne avec la priorité brute medium apparaît avec les boutons Edit/Delete, aucune erreur n'est affichée et le formulaire est vide](P-11_tache_fantome.png)

**P-12 — Rechargement de la page : la ligne a disparu, rien n'avait été enregistré**

![Après rechargement : la liste est de nouveau vide, « No tasks yet. »](P-12_apres_rechargement.png)

**P-13 — Message d'erreur en gris, sans fond, après un clic sur « Create task »**

![Message « Erreur : Load failed » en gris sous le formulaire, sans fond coloré, alors que la charte impose un fond rouge pâle](P-13_erreur_grise.png)

**P-14 — Base contenant 1 tâche, interface affichant « No tasks yet. » : aucune requête `GET` au chargement**

![Interface fraîchement chargée alors que la base contient une tâche : la liste affiche « No tasks yet. »](P-14_liste_non_chargee.png)

Trace réseau au chargement : uniquement `main.js`, `App.vue`, `vue.js`, `@vite/client` — **aucun appel `/api/tasks`**. Un `fetch('/api/tasks')` exécuté manuellement dans la page renvoie bien `[{"title":"Acheter du pain",…}]`.

**P-15 — Après clic sur « Create task » : la tâche de la base apparaît, avec sa priorité brute `[2]`**

![Liste chargée après clic : « Acheter du pain [2] » avec les boutons Edit/Delete, boutons verts et police à empattements](P-15_stack_complet_liste_chargee.png)

Cette capture démontre le fonctionnement conjoint **base → API → interface**. Elle confirme aussi, par mesure dans la page :

| Élément | Mesuré (`getComputedStyle`) | Attendu (charte) | Anomalie |
|---|---|---|---|
| Police du conteneur | `"Times New Roman", serif`, **12 px** | Arial ou Roboto, 14 px | B-25 |
| Fond des boutons | `rgb(46, 204, 113)` = `#2ecc71` | `#007BFF` | B-23 |
| Couleur du message d'erreur | `rgb(51, 51, 51)` = `#333` | `#c1121f` | B-24 |
| Fond du message d'erreur | `rgba(0, 0, 0, 0)` (aucun) | `#ffeef0` | B-24 |
| Priorité affichée | `[2]` | « Moyenne » | B-27 |

Les preuves des tests E2E, de performance et de sécurité (`P-16` et suivantes) sont produites au §6.8 et indexées au §10.

---

## 4. Concept de test

### 4.1 Objectifs

Le concept de test poursuit quatre objectifs, dans cet ordre :

1. **prouver la conformité** aux six exigences du cahier des charges (CR-1 à CR-6), parcours nominal compris ;
2. **confirmer ou infirmer** chacune des 30 anomalies `B-xx` du §3.3, avec une preuve reproductible ;
3. **révéler les défauts non encore vus** : limites de données (titre très long, caractères spéciaux) et robustesse (JSON cassé, identifiants inconnus) ;
4. **mesurer** deux qualités non fonctionnelles : le temps de réponse de l'API et l'absence d'écriture quand une requête est refusée.

Un test qui échoue parce qu'il détecte un défaut est un **résultat attendu**, pas une erreur de conception : il alimente le §7.

### 4.2 Périmètre et exclusions

**Testé** : les quatre routes CRUD `/api/tasks`, la validation, les dates, les messages d'erreur, l'interface (libellés, couleurs, police, états vide et erreur), la performance de l'API et la sécurité de la validation.

**Exclu, avec justification** :

| Exclusion | Raison | Conséquence sur le registre |
|---|---|---|
| Authentification, `GET /:id`, `dueDate` | hors contrat (CR-1 à CR-6) | B-17 et B-18 classées « pistes hors contrat » (§3.3) |
| Restriction CORS, ordre de tri, champ `__v` | non exigés par le contrat | B-16, B-19, B-20 classées « pistes » |
| Déploiement, mobile, accessibilité avancée | hors mandat (§1.4) | non testés |
| Charge au-delà de 100 tâches / 200 requêtes | aucun objectif de montée en charge au cahier des charges | seuils du §6.6 limités à ce volume |
| Tests d'intrusion | seule la validation applicative est vérifiée (§6.7) | périmètre de sécurité restreint, assumé |

### 4.3 Types et niveaux de tests

| Niveau | Objet testé | Persistance | Ce que le test prouve | Cas |
|---|---|---|---|---|
| **Unitaire** | `validateTaskPayload`, conversion de priorité, valeurs par défaut des dates | **sans base** : modèle et fonctions instanciés en mémoire | la règle isolée respecte le contrat | TC-01 → TC-08 (8) |
| **Intégration API** | les 4 routes + Mongoose sur base jetable | **avec base** : état relu après chaque appel | code HTTP, corps **et** état en base sont cohérents | TC-09 → TC-21 (13) |
| **End-to-end** | UI Vue + API + base dans un vrai navigateur | avec base | l'affichage ne ment pas : ce qui est vu est enregistré | TC-22 → TC-27 (6) |
| **Performance** | `GET` et `POST` sous charge modérée | avec base | latence p95 sous un seuil justifié avant mesure | TC-28 → TC-29 (2) |
| **Sécurité** | entrées hostiles (NoSQL, XSS, corps volumineux) | avec base | refus sans écriture ni exécution | TC-30 → TC-33 (4) |

La distinction est explicite : les tests **de dates** unitaires (TC-04, TC-05) vérifient la valeur produite par le modèle, sans aucun accès réseau ; les tests **de dates avec persistance** (TC-12, TC-19) vérifient ce qui reste réellement en base après un `PUT` ou un `POST`.

**36 cas au total** : chaque cas référence l'exigence (CR-x) et l'anomalie qu'il vise.

### 4.4 Risques, impacts et liens avec les anomalies

| # | Risque | Impact utilisateur | Impact données | Anomalies | Cas |
|---|---|---|---|---|---|
| R1 | L'interface annonce un succès qui n'a pas eu lieu | perte de saisie, fausse confiance | rien n'est enregistré | B-01, B-28 → B-30, B-35 | TC-22, TC-23, TC-25, TC-26 |
| R2 | Données invalides acceptées | liste inutilisable | base polluée | B-02, B-03, B-08, B-15, B-31 | TC-01, TC-02, TC-10, TC-11, TC-13, TC-24 |
| R3 | Dates serveur fausses | tri et historique incohérents | traçabilité perdue | B-04, B-05, B-06 | TC-04, TC-05, TC-12, TC-19 |
| R4 | Suppression non effective | la tâche revient après rechargement | données « fantômes » | B-10, B-11, B-30 | TC-14, TC-15, TC-26, TC-33 |
| R5 | Erreurs masquées par un `200` | diagnostic impossible | erreurs silencieuses | B-12, B-13, B-14 | TC-16, TC-17 |
| R6 | Charte non respectée | livrable non conforme | — | B-22 → B-27 | TC-27 |

Ces six risques sont la base de la priorisation du §5.1.

### 4.5 Ressources, données et environnement de test

Le poste et les versions sont ceux du §2.1. Les tests s'exécutent sur une **base dédiée et jetable** (`tasktimer_test` ou instance en mémoire), jamais sur `tasktimer` (§2.3). Jeux de données :

| Jeu | Contenu | Sert à |
|---|---|---|
| J1 | `{"title":"Acheter du pain","priority":"medium","description":""}` | parcours nominal |
| J2 | corps vide, `{}`, titre `""`, titre `"   "`, titre `12345` | validation (R2) |
| J3 | `priority` : `"urgent"`, `999`, `null`, `"high"`, `2` | énumération et conversion |
| J4 | titre de 500 caractères, accents et caractères spéciaux | limites d'affichage |
| J5 | `{"$ne":null}`, `<script>alert(1)</script>`, corps de 200 ko | sécurité |
| J6 | 100 tâches générées, priorités variées | performance |

Chaque exécution recrée la base et recharge les jeux : les résultats sont reproductibles, sans état résiduel.

### 4.6 Critères d'entrée et de sortie mesurables

**Entrée** (les tests ne commencent que si tout est vrai) :

- `npm install` terminé côté backend et frontend ; `node scripts/dev-memory-db.mjs` démarre ;
- base de test accessible et vide ; `tasktimer` jamais utilisée ;
- les quatre routes répondent (au moins par un code, même d'erreur) ;
- les preuves du §3.4 sont disponibles pour comparer avant/après.

**Sortie** (le cycle est terminé quand) :

| Critère | Seuil |
|---|---|
| Cas exécutés | **33 / 33**, ou écart justifié pour chacun des cas non exécutés |
| Traçabilité | chaque cas lie exigence, anomalie et preuve |
| Anomalies | chacune est confirmée, infirmée ou non vérifiée, avec preuve |
| Après correction | **33 / 33** en réussite et **0 régression** sur les parcours nominaux |
| Performance | p95 mesuré et comparé au seuil annoncé au §6.6 |
| Défaut résiduel | tout défaut accepté est **documenté** : identifiant, impact, justification, accord explicite et date de réexamen |

Un cas non exécuté est écrit « Non exécuté » avec sa raison et la preuve à produire, jamais supprimé. Un défaut résiduel n'est accepté que par une décision écrite : il reste ouvert dans le registre et ne compte pas comme réussi.

---

## 5. Stratégie et plan de test

### 5.1 Approche basée sur les risques et priorisation justifiée

Les tests sont ordonnés par **impact utilisateur et impact données**, et la priorité de test reprend celle du registre, sans écart non justifié :

| Priorité | Anomalies | Justification |
|---|---|---|
| **P1 — bloquantes** | B-01, B-07 | aucun parcours nominal ne fonctionne : à traiter en premier, tout le reste en dépend fonctionnellement |
| **P2 — élevées, données et erreurs** | B-02 → B-06, B-08 → B-13 | intégrité des données, dates serveur et visibilité des erreurs |
| **P3 — élevées, interface** | B-28 → B-30, B-35 | l'interface doit refléter la base (CR-1, CR-4) |
| **P4 — moyennes** | B-14, B-21 → B-27, B-31, B-32 | contrat de réponse et charte |
| **P5 — faibles** | B-33, B-34 | gêne mineure |

**Pas de blocage en cascade.** Un échec P1 n'empêche pas de tester les autres cas : les données peuvent être préparées autrement (priorité numérique acceptée par l'API, ou insertion directe dans la base de test). Seuls les cas qui **dépendent réellement** d'une création réussie sont marqués « bloqués par B-01 », avec la donnée de contournement utilisée.

### 5.2 Outils et justification

| Outil | Usage | Justification |
|---|---|---|
| `node --test` (runner natif de Node 24) | unitaire + intégration | aucune dépendance de framework, sortie TAP lisible |
| **supertest** | appels HTTP sans ouvrir de port | `server.js` exporte `app` : on teste l'application réelle, pas une copie |
| **mongodb-memory-server** 11.4.0 | base jetable | MongoDB absent du poste (§2.5) et aucune donnée réelle touchée ; déjà utilisé pour P-02 à P-09 |
| **Playwright** (Chromium) | end-to-end | vrai navigateur : réseau, rendu et styles calculés observables |
| script `scripts/perf.mjs` (fetch natif) | performance | 200 requêtes, 10 simultanées, latence relevée par requête : p50/p95/p99 exacts conformes au protocole |
| scripts `scripts/probe-api.mjs` et `scripts/dev-memory-db.mjs` | preuves API et démonstration conjointe | déjà écrits, exécutés et fournis avec le projet |
| `getComputedStyle` + captures | charte | mesure objective des couleurs et de la police (méthode employée en P-13 et P-15) |

`mongodb-memory-server`, `supertest` et `playwright-core` sont ajoutés en `devDependencies` (tous trois utilisés au §6) ; les dépendances de production de l'application ne changent pas.

### 5.3 Ordre d'exécution et justification

1. **Unitaires** — rapides, ils isolent la cause avant tout appel réseau.
2. **Intégration API** — ils prouvent le contrat (code, corps, base) indépendamment de l'interface.
3. **Sécurité** — juste après l'intégration, sur les mêmes routes : elle vérifie qu'une entrée invalide est refusée **sans écriture**, avant que d'autres jeux de données ne peuplent la base.
4. **End-to-end** — l'utilisateur voit-il la vérité ? Ces tests dépendent de l'API testée à l'étape 2.
5. **Performance** — sur une application dont le parcours nominal est déjà caractérisé ; le protocole et le seuil sont figés avant la mesure.
6. **Non-régression** — les 36 cas rejoués après chaque correction (P1 → P5).

Justification : du plus proche du code au plus proche de l'utilisateur. Un échec unitaire explique les échecs d'intégration ; l'inverse n'est pas vrai.

### 5.4 Scénarios : CRUD, erreurs et limites

| # | Scénario | Exigence | Cas |
|---|---|---|---|
| S1 | CRUD nominal complet : créer, lister, modifier, supprimer | CR-1 | TC-09, TC-15, TC-18, TC-23 → TC-26 |
| S2 | Validation : titre vide ou blanc, priorité hors liste, types incorrects | CR-2 | TC-01, TC-02, TC-06, TC-10, TC-11, TC-13, TC-20 |
| S3 | Erreurs et statuts : JSON cassé, id inconnu ou mal formé, route inconnue | CR-4 | TC-14, TC-16, TC-17, TC-21 |
| S4 | Dates serveur : `createdAt` stable, `updatedAt` actualisé, date client ignorée | CR-5 | TC-04, TC-05, TC-12, TC-19 |
| S5 | Charte et libellés : français, `#007BFF`, Arial/Roboto 14 px, état vide rédigé | CR-3, CR-6 | TC-27 |
| S6 | Cohérence interface / base : chargement, création optimiste, édition par index, suppression en `GET` | CR-1, CR-4 | TC-22 → TC-26 |
| S7 | Limites : titre de 500 caractères, accents, 0 et 100 tâches | CR-1, CR-2 | TC-07, TC-08, TC-18, TC-28 |
| S8 | Performance : 200 `GET` sur 100 tâches, 200 `POST` | — | TC-28, TC-29 |
| S9 | Sécurité : injection NoSQL, XSS, corps volumineux, refus sans écriture | CR-2, CR-4 | TC-30 → TC-33 |

### 5.5 Cas de test détaillés et conditions de réussite

Chaque cas est reproductible seul : **préconditions**, **données**, **étapes**, **attendu**. Les résultats d'exécution sont au §6.3 à §6.7, la synthèse au §7.1.

**Tests unitaires** — sans base, modèle et fonctions instanciés en mémoire.

| ID | Exig. / risque | Préconditions et données | Étapes | Attendu (condition de réussite) | Anomalie |
|---|---|---|---|---|---|
| TC-01 | CR-2 / R2 | `validateTaskPayload({priority:"medium"})` | appeler la fonction | refus : titre obligatoire | B-02 |
| TC-02 | CR-2 / R2 | `{title:"T", priority:"urgent"}` | appeler la fonction | refus : priorité hors `low/medium/high` | B-03 |
| TC-03 | CR-2 | `{title:"T", priority:"medium"}` | appeler la fonction puis convertir | accepté ; la valeur renvoyée reste `medium` | B-01 |
| TC-04 | CR-5 / R3 | `new Task({title:"T", priority:"medium", createdAt:"2000-01-01"})` | lire `doc.createdAt` | date du serveur, ≠ `2000-01-01` | B-04 |
| TC-05 | CR-5 / R3 | document existant | appliquer la modification | `updatedAt` > `createdAt` | B-06 |
| TC-06 | CR-2 | `{title:12345, priority:"medium"}` | appeler la fonction | refus : titre non textuel | B-15 |
| TC-07 | CR-2 | `{title:"T", priority:"medium"}` sans `description` | créer le document | `description` = `""` | — |
| TC-08 | CR-4 | `{title:"", priority:"urgent"}` | appeler la fonction | message d'erreur nommant `title` et `priority` | B-21 |

**Tests d'intégration API** — base `tasktimer_test` vide avant chaque cas, application importée depuis `server.js`.

| ID | Exig. / risque | Préconditions et données | Étapes | Attendu (condition de réussite) | Anomalie |
|---|---|---|---|---|---|
| TC-09 | CR-1 / R1 | base vide ; `{"title":"Acheter du pain","priority":"medium"}` | `POST /api/tasks` | `201`, `_id`, 1 doc, priorité renvoyée `medium` | B-01 |
| TC-10 | CR-2 / R2 | base vide | `POST` sans corps | `400` + `error`, **0** doc | B-02 |
| TC-11 | CR-2 / R2 | `{"title":"T","priority":999}` | `POST` | `400`, 0 doc | B-03 |
| TC-12 | CR-5 / R3 | 1 doc créé par TC-09 ; `{"title":"Acheter du lait","priority":"high"}` | `PUT /:id` puis `GET` | `200` ; titre modifié ; `createdAt` inchangé ; `updatedAt` postérieur | B-05, B-06, B-07 |
| TC-13 | CR-2 / R2 | 1 doc ; `{"title":"","priority":"medium"}` | `PUT /:id` | `400`, document inchangé | B-08 |
| TC-14 | CR-4 / R4 | id valide inconnu `0123456789abcdef01234567` | `PUT` puis `DELETE` | `404` dans les deux cas, 0 doc supprimé | B-09, B-10 |
| TC-15 | CR-1 / R4 | 1 doc connu | `DELETE /:id` | `204` sans corps, **0** doc restant | — |
| TC-16 | CR-4 / R5 | corps tronqué `{"title":` | `POST` | `400` + JSON, 0 doc, processus toujours vivant | B-12, B-13 |
| TC-17 | CR-4 / R5 | aucune | `GET /api/route-inconnue` | `404` **JSON** avec `error` | B-14 |
| TC-18 | CR-1 | 3 tâches préparées, ordre de création connu | `GET /api/tasks` | `200` ; exactement les 3 `_id` attendus, **quel que soit l'ordre** | — |
| TC-19 | CR-5 / R3 | `{"title":"Date client","priority":"medium","createdAt":"2000-01-01"}` | `POST` puis `GET` | `createdAt` = date serveur | B-04 |
| TC-20 | CR-2 / R2 | `{"title":"   ","priority":"medium"}` | `POST` | `400` (titre vide après `trim`), 0 doc | B-02 |
| TC-21 | CR-4 | aucune | `PUT /api/tasks/abc` | `400` + JSON `error` | — |
| TC-34 | CR-4 / R4 | 1 doc connu ; panne simulée de la couche d'accès (`findByIdAndDelete`) | `DELETE /:id` | `500` + `error`, document **toujours en base** | B-11 |

**Tests end-to-end** — Chromium, base amorcée, API et interface démarrées (27017, 3000, 5173).

| ID | Exig. / risque | Préconditions et données | Étapes | Attendu (condition de réussite) | Anomalie |
|---|---|---|---|---|---|
| TC-22 | CR-1 / R1 | base avec `{"title":"Acheter du pain","priority":"medium"}` | ouvrir `/` et attendre le rendu | la ligne apparaît **sans clic**, avec « Moyenne » | B-35, B-27 |
| TC-23 | CR-1 / R1 | base vide ; titre « Acheter du lait » | saisir le titre, cliquer « + Ajouter une tâche », recharger (F5) | ligne visible, 1 doc en base, toujours visible après F5 | B-28 |
| TC-24 | CR-2 / R2 | base vide ; titre vide | cliquer le bouton d'ajout | message d'erreur visible, saisie conservée, 0 ligne, 0 doc | B-31 |
| TC-25 | CR-1 / R1 | 1 tâche « Acheter du pain » | « Modifier », titre « Acheter du lait », « Enregistrer », F5 | `PUT` sur `_id`, titre persistant après F5 | B-29 |
| TC-26 | CR-1 / R4 | 1 tâche | « Supprimer », F5 | `DELETE` émis, ligne absente après F5 | B-30 |
| TC-27 | CR-3, CR-6 / R6 | interface chargée | mesurer libellés, `getComputedStyle` (bouton, police, message d'erreur) | libellés FR ; `#007BFF` (survol `#0056b3`) ; **Arial ou Roboto**, 14 px ; erreur `#c1121f` sur `#ffeef0` | B-22 → B-27 |
| TC-35 | CR-4 / R5 | liste chargée (au moins 1 tâche) ; `GET /api/tasks` forcé en `500` | recharger la liste une seconde fois | message d'erreur visible, **liste conservée** (aucune ligne perdue) | B-32 |
| TC-36 | CR-4 | liste chargée ; `GET /api/tasks` en échec réseau puis rétabli | provoquer l'échec, puis recharger avec succès | message d'erreur **effacé** après le succès | B-33 |

**Performance** — protocole figé avant mesure.

| ID | Exig. / risque | Préconditions et données | Étapes | Attendu (condition de réussite) | Anomalie |
|---|---|---|---|---|---|
| TC-28 | — | 100 tâches (J6) ; charge 200 requêtes, 10 connexions | `npm run perf` (200 `GET`, 10 simultanés) | p95 **< 200 ms** ; **0** réponse `5xx` ou timeout | — |
| TC-29 | — | base vide ; 200 corps J1 uniques | 200 `POST` séquentiels puis comptage | p95 **< 300 ms** ; exactement 200 docs | B-01 |

*Justification des seuils (avancée avant la mesure, §6.6)* : la liste doit s'afficher en **moins d'une seconde** sur le poste de test. Avec 100 tâches et 10 requêtes simultanées, un p95 de 200 ms laisse une marge de 5× avant ce budget et reste très au-dessus du temps de réponse observé sur base en mémoire (2 à 3 ms dans P-02 à P-09). Le seuil de 300 ms pour l'écriture est plus large car chaque `POST` écrit et journalise. **Contrôle préalable** : la mesure n'est valide que si le taux d'erreur est nul ; toute réponse `5xx` invalide la série et doit être expliquée, pas ignorée.

**Sécurité** — chaque cas vérifie le refus **et** l'absence d'écriture.

| ID | Exig. / risque | Préconditions et données | Étapes | Attendu (condition de réussite) | Anomalie |
|---|---|---|---|---|---|
| TC-30 | CR-2 | `{"title":{"$ne":null},"priority":"medium"}` | `POST` puis comptage | `400`, **0** doc, aucune erreur serveur | — |
| TC-31 | CR-2 | `{"title":"<script>alert(1)</script>","priority":"medium"}` | `POST`, puis afficher la liste | stocké comme texte, affiché échappé, aucun script exécuté | — |
| TC-32 | CR-2, CR-4 | corps JSON de 200 ko | `POST` | `413` ou `400`, processus vivant, 0 doc | — |
| TC-33 | CR-4 / R4 | id inconnu | `DELETE` | `404` et **aucune** suppression (comptage avant/après identique) | B-10 |

Les conditions de réussite sont vérifiées sur trois plans à la fois : **code HTTP**, **corps de la réponse** et **état de la base**. Un cas n'est déclaré réussi que si les trois concordent.

---

## 6. Implémentation et exécution des tests

### 6.1 Architecture et fichiers des tests

Les tests vivent dans le projet testé, à côté du code, pour qu'une correction soit vérifiable en une commande :

```
TaskTimer_Bugged/backend/
├── tests/
│   ├── unit/validation.test.js        TC-01 à TC-08 (8 cas + 1 contrôle)
│   ├── integration/api.test.js        TC-09 à TC-21, TC-30 à TC-34 (19 cas)
│   └── e2e/e2e.mjs                    TC-22 à TC-27, TC-35 et TC-36 (8 cas)
└── scripts/
    ├── probe-api.mjs                  preuves P-02 à P-09 (déjà utilisé au §3.4)
    ├── dev-memory-db.mjs              base mémoire pour la démonstration manuelle
    └── perf.mjs                       TC-28 et TC-29
```

| Brique | Choix | Rôle |
|---|---|---|
| Runner | `node --test` (Node 24.18.0) | aucun framework à installer, rapport TAP et code de sortie exploitable |
| Assertions | `node:assert/strict` | échec explicite avec la valeur observée |
| Appels HTTP | **supertest** | `server.js` exporte `app` : les routes sont exercées sans ouvrir de port |
| Base | **mongodb-memory-server** 11.4.0 | base jetable par fichier de test, aucune donnée réelle touchée |
| Navigateur | **playwright-core** + Chrome du poste | vrai navigateur (réseau, rendu, `getComputedStyle`) sans téléchargement de binaire |
| Charge | `fetch` natif, latences mesurées requête par requête | p50/p95/p99 exacts sur les 200 échantillons |

**Aucun double de test sur l'application** : seuls la base et le temps d'attente sont maîtrisés. Une erreur observée est donc une erreur du produit, pas d'un bouchon.

**Ajustement documenté.** Le plan (§5.2) prévoyait `autocannon`. Son histogramme n'expose pas le percentile 95 (il fournit p50, p90, p97,5, p99) : le seuil pré-enregistré n'aurait pas été mesurable. Le protocole — 200 requêtes, 10 simultanées, p95 < 200 ms / < 300 ms — est conservé à l'identique ; seule la mesure change, en relevant chaque latence avec `fetch`. Le seuil n'a pas été modifié après la mesure.

### 6.2 Commandes, configuration et préparation des données

| Commande (depuis `backend/`) | Effet | Durée observée |
|---|---|---|
| `npm test` | unitaires + intégration | 11 s |
| `npm run test:unit` | unitaires seuls | 0,3 s |
| `npm run test:integration` | intégration seule (démarre la base mémoire) | 10 s |
| `npm run test:e2e` | end-to-end (pile 27017 / 3000 / 5173 démarrée) | 22 s |
| `npm run perf` | TC-28 et TC-29 | 6 s |

Configuration : aucune variable n'est nécessaire pour les tests unitaires et d'intégration, la chaîne de connexion étant fournie par `MongoMemoryServer`. Les tests E2E réutilisent l'environnement du §2.2 (`MONGODB_URI=mongodb://127.0.0.1:27017/tasktimer`, API sur 3000, Vite sur 5173) ; ils refusent de démarrer si la pile ne répond pas (code de sortie `2`) plutôt que d'échouer sur un cas métier.

**Préparation des données.** Chaque fichier isole ses données : `deleteMany({})` avant chaque cas d'intégration, base `tasktimer_test` distincte de la base de démonstration. Les jeux du §4.5 sont utilisés tels quels : J1 (tâche nominale), J2 (corps incomplets), J3 (priorités hors liste), J4 (dates client), J5 (identifiants inconnus ou mal formés), J6 (100 tâches pour la charge). Les tests E2E créent leurs tâches avec le préfixe `E2E ` et les suppriment à la fin, y compris après un échec (`finally`) : la base de démonstration est rendue dans son état initial.

**Traces.** Chaque exécution est conservée : `doc/trace_tests_unitaires.txt`, `doc/trace_tests_integration.txt`, `doc/trace_tests_e2e.txt`, `doc/trace_perf.txt`. Les traces sont brutes (sortie du runner), sans retouche.

### 6.3 Tests unitaires

**Exécution** : `npm run test:unit` → **9 exécutions, 2 réussies, 7 échouées** (code de sortie 1).

| Cas | Attendu (contrat) | Observé | Verdict | Anomalie |
|---|---|---|---|---|
| TC-01 | corps sans titre refusé (`ok:false`) | `validateTaskPayload` renvoie `true` | Échec | B-02 |
| TC-02 | priorité `urgent` refusée | `true` | Échec | B-03 |
| TC-03 | `"medium"` survit à la conversion du schéma | `Path.cast('medium')` → `NaN` | Échec | B-01 |
| TC-04 | `createdAt` client ignoré | document daté `2000-01-01` | Échec | B-04 |
| TC-05 | hook réécrivant `updatedAt` | aucun hook déclaré | Échec | B-06 |
| TC-06 | titre `12345` refusé | `true` | Échec | B-15 |
| TC-07 | `description` par défaut `""` | `""` | **Réussi** | — |
| TC-08 | message nommant `title` et `priority` | aucun message (pas d'objet d'erreur) | Échec | B-21 |
| contrôle | corps conforme accepté | accepté | Réussi | — |

Lecture : les trois premiers échecs ont la même cause — `validateTaskPayload()` renvoie `true` en dur (`utils/validation.js:2`), si bien qu'aucune règle du contrat n'est appliquée. TC-03 isole la cause de B-01 : ce n'est pas la route qui perd la priorité, c'est le schéma qui convertit `"medium"` en `NaN`.

### 6.4 Tests d'intégration API

**Exécution** : `npm run test:integration` → **19 exécutions, 5 réussies, 14 échouées**.

| Cas | Attendu | Observé | Verdict | Anomalie |
|---|---|---|---|---|
| TC-09 | `POST` J1 → 201, priorité `medium`, 1 doc | **500** `create failed`, 0 doc | Échec | B-01, B-21 |
| TC-10 | `POST` sans corps → 400, 0 doc | **201**, 1 doc sans titre | Échec | B-02 |
| TC-20 | titre `"   "` → 400, 0 doc | **201** | Échec | B-02 |
| TC-11 | priorité `999` → 400, 0 doc | **201** | Échec | B-03 |
| TC-12 | `PUT` : titre modifié, `createdAt` stable, `updatedAt` postérieur | `createdAt` écrasé, `updatedAt` inchangé | Échec | B-05, B-06 |
| TC-13 | titre vide → 400, document intact | **200**, titre écrasé par `""` | Échec | B-08 |
| TC-14 | `PUT` id inconnu → 404 | **200** `null` | Échec | B-09 |
| TC-14b | `PUT` id `abc` → 400 JSON | 400 JSON | **Réussi** | — |
| TC-15 | `DELETE` id connu → 204, 0 doc | 204, 0 doc | **Réussi** | — |
| TC-16 | JSON tronqué → 400 JSON, 0 doc | **200** `{"error":"Something went wrong"}` | Échec | B-12, B-13 |
| TC-17 | route inconnue → 404 JSON | 404 **HTML** | Échec | B-14 |
| TC-18 | 3 tâches créées → exactement 3 `_id` renvoyés | conforme | **Réussi** | — |
| TC-19 | `createdAt` client ignoré | stocké `2000-01-01` | Échec | B-04 |
| TC-21 | `PUT /abc` → 400 JSON | 400 JSON | **Réussi** | — |
| TC-30 | injection NoSQL → 400, 0 doc | **500**, 0 doc | Échec | B-02, B-12 |
| TC-31 | titre HTML stocké tel quel | stocké à l'identique | **Réussi** | — |
| TC-32 | corps de 200 ko → 413 ou 400 | **200** `Something went wrong` | Échec | B-12 |
| TC-33 | `DELETE` id inconnu → 404, aucune suppression | **204**, aucune suppression | Échec | B-10 |
| TC-34 | panne de suppression → 500, document intact | **204** (succès mensonger), document intact | Échec | B-11 |

Deux constats à retenir pour la correction :

- **les erreurs d'entrée sont traitées comme des pannes serveur** — JSON tronqué, corps trop volumineux, injection : le client reçoit `500` ou `200`, jamais le `400`/`413` attendu, alors que le processus reste vivant ;
- **les routes ne distinguent pas « rien à faire » de « fait »** — `PUT` et `DELETE` sur un identifiant inconnu répondent `200 null` et `204`, ce qui laisse croire à un succès ;
- **une panne de suppression est présentée comme un succès** — quand la couche d'accès échoue, `DELETE` répond encore `204` (TC-34).

### 6.5 Tests end-to-end

**Exécution** : `npm run test:e2e` (Chrome, pile complète) → **8 exécutions, 0 réussie**. Chaque cas vérifie trois plans : interface, base, et persistance après `F5`.

| Cas | Attendu | Observé mesuré | Verdict | Anomalie |
|---|---|---|---|---|
| TC-22 | la tâche présente en base s'affiche au chargement | **0 ligne** pour 1 document | Échec | B-35 |
| TC-23 | création visible, 1 doc de plus, toujours visible après `F5` | ligne affichée (optimiste) mais **1 → 1 doc**, **0 ligne après `F5`** | Échec | B-28, B-01, B-35 |
| TC-24 | titre vide : message d'erreur, aucune ligne, aucun document | **aucune erreur**, lignes **1 → 2**, documents **1 → 1** | Échec | B-31, B-28 |
| TC-25 | modification enregistrée en base, visible après `F5` | en base `« E2E à modifier »` (inchangé), **0 ligne après `F5`** | Échec | B-29 |
| TC-26 | suppression effective en base et après `F5` | document **toujours en base**, **1 ligne** après `F5` | Échec | B-30 |
| TC-27 | police Arial/Roboto 14 px, bouton `#007BFF`, libellés FR | `"Times New Roman", serif` **12 px**, bouton `rgb(46, 204, 113)`, libellés `Create task / Create / Edit / Delete` | Échec | B-23, B-25, B-26, B-27 |
| TC-35 | erreur de chargement : message visible, liste conservée | **lignes 3 → 0**, aucun message d'erreur (l'objet d'erreur devient la liste) | Échec | B-32 |
| TC-36 | message d'erreur effacé après un chargement réussi | message `Load failed` **toujours visible** après le succès | Échec | B-33 |

TC-25 et TC-26 font passer **B-29** et **B-30** de « à confirmer » à **reproduites** : l'édition appelle bien `PUT /:index` (refusé, `400`), et la suppression envoie un `GET` sur l'`_id` — la ligne disparaît de l'écran mais pas de la base.

TC-35 et TC-36 font de même pour **B-32** et **B-33**, par interception réseau (`page.route`) plutôt que par panne réelle : avec un `GET` en `500`, la liste passe de 3 lignes à 0 et aucun message ne s'affiche — le corps d'erreur est affecté à `tasks.value` ; après un échec réseau puis un succès, le message `Erreur : Load failed` reste affiché, car `loadTasks()` ne remet jamais `error` à vide.

### 6.6 Performance

**Protocole figé avant la mesure** (§5.5) : 200 requêtes, 10 simultanées, p95 < 200 ms en lecture et < 300 ms en écriture, **taux d'erreur nul exigé**. Exécution : `npm run perf`, base mémoire, 100 tâches insérées pour TC-28.

| Cas | Jeu | p50 | p95 | p99 | non-2xx | Seuil | Verdict |
|---|---|---|---|---|---|---|---|
| TC-28 `GET /api/tasks` | 100 tâches | 18,1 ms | **41,3 ms** | 57,8 ms | 0 / 200 | < 200 ms | **Réussi** (marge 4,8×) |
| TC-29 `POST /api/tasks` | 200 créations uniques | 12,8 ms | **19,7 ms** | 40,2 ms | 0 / 200 | < 300 ms | **Réussi** (marge 15×) |
| TC-29 (état) | — | — | — | — | — | 200 documents | **Réussi** : 200 / 200 |

Interprétation : **aucun défaut de performance**. Les temps de réponse sont ceux d'une lecture ou d'une écriture unique, sans amplification ; le p95 de lecture (41 ms) reste très en dessous du budget d'affichage d'une seconde. La mesure porte sur une base en mémoire : elle valide l'algorithme et le coût applicatif, pas les entrées-sorties disque d'un MongoDB réel — limite explicite au §7.5.

### 6.7 Sécurité

| Cas | Entrée | Attendu | Observé | Verdict | Anomalie |
|---|---|---|---|---|---|
| TC-30 | `title: {"$ne": null}` | 400, 0 doc, pas de `500` | 500, 0 doc | Échec | B-02, B-12 |
| TC-31 | `title: "<script>alert(1)</script>"` | stocké comme texte | stocké à l'identique, rendu par interpolation Vue (échappé) | **Réussi** | — |
| TC-32 | corps JSON de 200 ko | 413 ou 400, processus vivant | 200 `Something went wrong` | Échec | B-12 |
| TC-33 | `DELETE` id inconnu | 404, aucune suppression | 204, aucune suppression | Échec | B-10 |

Conclusion partielle : **aucune injection n'aboutit** — l'objet `$ne` est refusé par le transtypage Mongoose et aucun document n'est écrit, et un titre HTML est stocké puis affiché comme du texte. La faiblesse n'est pas l'exécution de code, c'est le **contrat d'erreur** : une entrée invalide produit `500` ou `200` au lieu de `400`, et aucun message ne désigne le champ fautif. Le refus de TC-30 est un effet de bord du transtypage, pas d'une validation : il ne faut pas le compter comme une protection.

### 6.8 Preuves

| Preuve | Fichier | Contenu |
|---|---|---|
| P-16 | `doc/e2e/TC-22_liste_sans_clic.png` | interface chargée alors qu'une tâche existe en base : « No tasks yet. » |
| P-17 | `doc/e2e/TC-23_tache_fantome.png` | ligne « E2E lait » affichée sans document correspondant en base |
| P-18 | `doc/e2e/TC-24_titre_vide.png` | clic sur « Create » avec un titre vide : aucune erreur, une ligne de plus |
| P-19 | `doc/e2e/TC-27_styles.png` | liste chargée : boutons verts, police à empattements, priorités `[2]`, libellés anglais |
| P-20 | `doc/e2e/TC-35_erreur_chargement.png` | chargement en erreur : liste vidée, aucun message |
| P-21 | `doc/e2e/TC-36_erreur_persistante.png` | message `Load failed` encore affiché après un chargement réussi |
| T-01 | `doc/trace_tests_unitaires.txt` | sortie brute des 9 tests unitaires |
| T-02 | `doc/trace_tests_integration.txt` | sortie brute des 19 tests d'intégration, avec codes HTTP observés |
| T-03 | `doc/trace_tests_e2e.txt` | sortie brute des 8 scénarios E2E, valeurs mesurées |
| T-04 | `doc/trace_perf.txt` | protocole et percentiles de TC-28 et TC-29 |

**P-16 — Une tâche en base, une liste vide au chargement (TC-22)**

![Interface chargée sans appel API : « No tasks yet. » alors que la base contient « Acheter du pain »](e2e/TC-22_liste_sans_clic.png)

**P-19 — Liste chargée après clic : priorités brutes, boutons verts, police à empattements (TC-27)**

![Liste chargée : « Acheter du pain [2] », boutons verts Edit/Delete, police à empattements](e2e/TC-27_styles.png)

**P-20 — Un chargement en erreur vide la liste sans le dire (TC-35)**

![Liste vidée après un GET en 500 : aucune ligne, aucun message d'erreur](e2e/TC-35_erreur_chargement.png)

**P-21 — Le message d'erreur survit à un chargement réussi (TC-36)**

![Message « Erreur : Load failed » encore affiché après un chargement réussi](e2e/TC-36_erreur_persistante.png)

---

## 7. Résultats et analyse

### 7.1 Synthèse chiffrée

| Niveau | Exécutions | Réussies | Échouées | Taux de réussite |
|---|---|---|---|---|
| Unitaires | 9 | 2 | 7 | 22 % |
| Intégration API | 19 | 5 | 14 | 26 % |
| End-to-end | 8 | 0 | 8 | 0 % |
| Performance | 2 | 2 | 0 | 100 % |
| **Total** | **38** | **9** | **29** | **24 %** |

Les 38 exécutions couvrent les 36 cas du plan ; deux cas sont rejoués en variante (TC-03 en contrôle d'acceptation, TC-14b en contrôle d'identifiant mal formé) pour distinguer une règle absente d'une règle mal appliquée.

### 7.2 Anomalies confirmées par l'exécution

**29 anomalies sur 30** sont désormais reproduites, dont **28 par un test automatisé**. Deux constats restent hors exécution : **B-34** (clé de liste : le repli sur l'index n'est jamais atteint) et la partie « survol `#0056b3` » de **B-23**, mesurée à la lecture du CSS.

| Exigence | Anomalies qui l'atteignent | Cas en échec |
|---|---|---|
| CR-1 CRUD | B-01, B-07, B-28, B-29, B-30, B-35 | TC-09, TC-12, TC-22 → TC-26 |
| CR-2 validation | B-02, B-03, B-08, B-15, B-31 | TC-01, TC-02, TC-06, TC-10, TC-11, TC-13, TC-20, TC-24, TC-30 |
| CR-3 libellés | B-26, B-27 | TC-27 |
| CR-4 erreurs et statuts | B-05, B-09, B-10, B-11, B-12, B-13, B-14, B-21, B-32 | TC-12, TC-14, TC-16, TC-17, TC-30, TC-32, TC-33 |
| CR-5 dates serveur | B-04, B-05, B-06 | TC-04, TC-12, TC-19 |
| CR-6 charte | B-22 → B-27 | TC-27 |

### 7.3 Ce qui fonctionne

Quatre comportements résistent aux tests et ne demandent aucune correction :

1. **la lecture** — `GET /api/tasks` renvoie exactement les documents présents, quel que soit l'ordre (TC-18), avec un p95 de 41 ms sur 100 tâches ;
2. **la suppression nominale** — `DELETE` sur un identifiant existant renvoie `204` et retire réellement le document (TC-15) ;
3. **le refus d'un identifiant mal formé** — `PUT`/`DELETE /abc` répondent `400` en JSON, sans erreur serveur (TC-14b, TC-21) ;
4. **le stockage d'un titre HTML** — le contenu est conservé comme texte et rendu échappé par Vue : pas de XSS stockée (TC-31).

### 7.4 Analyse par exigence

| Exigence | Verdict | Justification mesurée |
|---|---|---|
| CR-1 — CRUD complet | **Non satisfaite** | aucune création avec les données du contrat (TC-09 : 500) ; la liste ne se charge pas sans clic (TC-22) |
| CR-2 — validation | **Non satisfaite** | 4 cas d'entrées invalides acceptées (TC-10, TC-11, TC-13, TC-20), validation inopérante (TC-01) |
| CR-3 — interface en français | **Non satisfaite** | libellés anglais mesurés, priorité affichée `[2]` (TC-27) |
| CR-4 — erreurs et statuts | **Non satisfaite** | `200` sur JSON cassé, `404` HTML, `200 null` et `204` sur identifiant inconnu (TC-16, TC-17, TC-14, TC-33) |
| CR-5 — dates serveur | **Non satisfaite** | `createdAt` accepté du client puis écrasé au `PUT`, `updatedAt` jamais actualisé (TC-19, TC-12) |
| CR-6 — charte | **Non satisfaite** | police 12 px à empattements, boutons `#2ecc71`, erreurs sans fond (TC-27, P-13) |

Le produit **n'est pas livrable** : aucune exigence du cahier des charges n'est satisfaite dans son ensemble. Trois d'entre elles (CR-1, CR-2, CR-5) le sont pourtant presque : il manque une validation, un schéma cohérent et un service qui respecte les dates — c'est l'objet du §8.

### 7.5 Limites des résultats

- **Base en mémoire** : les mesures de performance valident le coût applicatif, pas les entrées-sorties disque d'un MongoDB réel ; un test sur volume réel resterait à faire.
- **Navigateur unique** : les cas E2E ont été exécutés sur Chrome du poste, en 1100 × 800 ; aucun test multi-navigateur ni mobile.
- **Une anomalie reste non exécutée** (B-34) : le repli sur l'index n'est jamais atteint, faute de ligne sans `_id` ; le défaut est réel mais son effet n'est pas démontrable sur ce flux.
- **Pas de non-régression possible** : tant que les corrections du §8 ne sont pas appliquées, la suite est rouge par construction ; elle ne peut donc pas encore servir de garde-fou.
- **Pas d'intégration continue** : les commandes sont manuelles, la reproductibilité repose sur le poste de test.

---

## 8. Corrections et vérification

### 8.1 Principe

Les corrections sont **proposées, non appliquées** : l'application livrée doit rester dans l'état défectueux décrit au §3 pour l'évaluation. Chaque correction est néanmoins écrite au niveau du fichier et de la ligne, et la suite du §6 constitue son **dispositif de vérification** : une correction est acceptée quand ses cas passent au vert sans en faire échouer d'autres.

### 8.2 Corrections proposées

**Lot 1 — données et contrat (débloque CR-1, CR-2, CR-5)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-01 | `utils/validation.js` | retourner `{ok:false, errors:[{field,message}]}` : `title` texte non vide après `trim`, `priority` ∈ `low/medium/high`, refus des types non textuels | TC-01, TC-02, TC-06, TC-08 |
| C-02 | `models/task.js` | `title: {type:String, required:true, trim:true}`, `priority: {type:String, enum:['low','medium','high'], default:'medium'}`, `createdAt: {immutable:true}` | TC-03, TC-04, TC-09, TC-19 |
| C-03 | `models/task.js` | hook `pre('save')` et `pre('findOneAndUpdate')` posant `updatedAt = new Date()` | TC-05, TC-12 |
| C-04 | `services/taskService.js` | retirer `data.createdAt = new Date()` ; laisser `createdAt` immuable | TC-12 |
| C-05 | `routes/tasks.js` | tester le résultat de la validation et répondre `400` avec les champs fautifs ; `PUT`/`DELETE` sur identifiant inconnu → `404` | TC-09 → TC-11, TC-13, TC-14, TC-20, TC-33 |

**Lot 2 — contrat d'erreur (débloque CR-4)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-06 | `server.js` | middleware d'erreurs : `res.status(err.status \|\| 500)` au lieu de `200`, `message` générique côté client, détail en journal | TC-16, TC-30, TC-32 |
| C-07 | `server.js` | `express.json({limit:'100kb'})` conservé + handler `entity.too.large → 413` | TC-32 |
| C-08 | `server.js` | `app.use((req,res) => res.status(404).json({error:'route inconnue'}))` après le routeur | TC-17 |
| C-09 | `routes/tasks.js` | supprimer les `try/catch` locaux qui masquent la cause et laisser remonter au middleware (`next(e)`) | TC-09, TC-12, TC-16 |

**Lot 3 — interface (débloque CR-1, CR-3, CR-6)**

| # | Fichier | Correction | Cas vérifiés |
|---|---|---|---|
| C-10 | `App.vue` | `onMounted(loadTasks)` ; vérifier `res.ok` avant d'affecter `tasks.value` | TC-22, B-32 |
| C-11 | `App.vue` | création non optimiste : attendre le `201`, puis insérer la tâche renvoyée ; en cas d'échec, afficher l'erreur et conserver la saisie | TC-23, TC-24 |
| C-12 | `App.vue` | `PUT /:id` et `DELETE /:id` avec `t._id` (méthode `DELETE`), rafraîchir depuis l'API après succès | TC-25, TC-26 |
| C-13 | `App.vue` | libellés FR (« + Ajouter une tâche », « Afficher les tâches », « Modifier », « Supprimer », « Enregistrer », « Annuler », « Aucune tâche pour le moment. ») et priorité en toutes lettres | TC-27 |
| C-14 | `App.vue` | `font-family: Arial, Roboto, sans-serif; font-size:14px`, boutons `#007BFF` (survol `#0056b3`), erreurs `#c1121f` sur `#ffeef0` | TC-27, P-13 |

**Exemples de code** (les deux corrections qui expliquent la moitié des échecs) :

```js
// utils/validation.js — C-01
export function validateTaskPayload(payload = {}) {
  const errors = [];
  if (typeof payload.title !== 'string' || payload.title.trim() === '')
    errors.push({ field: 'title', message: 'titre obligatoire (texte non vide)' });
  if (!['low', 'medium', 'high'].includes(payload.priority))
    errors.push({ field: 'priority', message: 'priorité attendue : low, medium ou high' });
  return errors.length ? { ok: false, errors } : { ok: true };
}
```

```js
// models/task.js — C-02 et C-03
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  createdAt: { type: Date, default: Date.now, immutable: true },
  updatedAt: { type: Date, default: Date.now },
}, { collection: 'tasks', timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } });
```

### 8.3 Protocole de vérification

1. appliquer les lots dans l'ordre (1 → 2 → 3) ; après chaque lot, relancer la suite complète ;
2. critère d'acceptation d'un lot : **aucun cas ne passe de réussi à échoué**, et les cas listés dans sa colonne « Cas vérifiés » passent au vert ;
3. à la fin : `npm test` → **26/26** (18 intégration + 8 unitaires), `npm run test:e2e` → **6/6**, `npm run perf` → **2/2**, soit **35/35** exécutions ;
4. vérification manuelle de la charte sur capture (police, couleurs) en complément de TC-27, pour couvrir le survol `#0056b3` non mesurable en headless ;
5. conserver les traces avant/après : elles constituent la preuve de non-régression.

Estimation : lot 1 = 1 h, lot 2 = 30 min, lot 3 = 1 h 30, vérification = 30 min.

---

## 9. Conclusion et bilan

L'application TaskTimer **n'est pas livrable en l'état**. Sur 30 anomalies, 2 sont bloquantes : avec les données du contrat (priorité `low/medium/high`), **aucune création ni modification n'aboutit** (`500`). Autour de ces deux blocages, la validation est inopérante, les dates serveur ne sont pas respectées, les statuts d'erreur sont faux et l'interface ne reflète ni la base ni la charte.

Les tests automatisés écrits au §6 confirment **25 anomalies sur 30** et laissent 4 pistes non exécutées, explicitement listées : le bilan n'est pas exhaustif, il est **traçable** — chaque verdict renvoie à un cas, une trace et un fichier.

Ce qui fonctionne mérite d'être dit : la lecture de la liste est correcte et rapide (p95 41 ms sur 100 tâches), la suppression nominale est effective, les identifiants mal formés sont refusés en `400`, et aucun test n'a produit d'injection ni de XSS. Les défauts sont **concentrés** : un schéma, une fonction de validation, un service et une poignée de gestionnaires d'erreur expliquent la majorité des échecs.

Trois enseignements de la démarche :

1. **la preuve avant le verdict** — plusieurs hypothèses de lecture (B-29, B-30) ne sont devenues des anomalies qu'après exécution, et deux formulations ont dû être corrigées par la mesure (B-12, B-15) ;
2. **un test qui échoue doit échouer pour la bonne raison** — TC-30 a d'abord échoué à cause de B-01 ; la priorité numérique a été nécessaire pour isoler l'injection ;
3. **un seuil se fixe avant la mesure** — le protocole de performance n'a pas bougé après les résultats, même quand l'outil prévu a dû être remplacé.

Perspectives : appliquer les trois lots du §8 puis brancher la suite dans une intégration continue (GitHub Actions, `npm test` sur chaque commit), trancher B-34 par un test de liste sans `_id` et ajouter un test de charge sur MongoDB réel.

---

## 10. Annexes et fichiers remis

### 10.1 Livrables

| Fichier | Contenu |
|---|---|
| `doc/rapport.md` | ce rapport (sections 1 à 10) |
| `TESTING.md` | concept, stratégie et plan de test condensés (étape 3) |
| `doc/trace_api_P-02_P-09.txt` | trace brute des appels API des preuves P-02 à P-09 |
| `doc/trace_tests_unitaires.txt` | sortie brute `node --test` — 9 tests |
| `doc/trace_tests_integration.txt` | sortie brute `node --test` — 19 tests |
| `doc/trace_tests_e2e.txt` | sortie brute du scénario E2E — 6 cas |
| `doc/trace_perf.txt` | protocole et percentiles de performance |
| `doc/interface_fixed.png` | interface attendue (P-01) |
| `doc/P-10…P-15*.png` | captures de l'interface buguée (P-10 à P-15) |
| `doc/e2e/TC-*.png` | captures E2E (P-16 à P-21) |
| `TaskTimer_Bugged/backend/tests/` | suite de tests (unitaires, intégration, E2E) |
| `TaskTimer_Bugged/backend/scripts/` | `probe-api.mjs`, `dev-memory-db.mjs`, `perf.mjs` |

### 10.2 Commandes de reproduction

```bash
cd TaskTimer_Bugged/backend
npm install                 # dépendances + outils de test
npm run test:unit           # 9 tests, sans base
npm run test:integration    # 19 tests, base mémoire
node scripts/probe-api.mjs  # preuves API P-02 à P-09

# pile complète (3 terminaux) : base, API, interface
node scripts/dev-memory-db.mjs
PORT=3000 node src/index.js
cd ../frontend && npm run dev -- --host 127.0.0.1

cd ../backend
npm run test:e2e            # 6 cas dans Chrome
npm run perf                # TC-28 et TC-29
```

### 10.3 Environnement de référence

| Élément | Version |
|---|---|
| Node.js | 24.18.0 |
| mongoose | 8.24.11 |
| Express | 4.19.2 |
| mongodb-memory-server | 11.4.0 |
| supertest / playwright-core | 7.3.2 / 1.65.2 |
| Navigateur | Chrome du poste, 1100 × 800 |
| Système | Windows 11, Git Bash |

### 10.4 Journal de travail

Le détail des séances (dates, durées, tâches, difficultés) est tenu dans le journal de travail du module ; ce rapport n'en reprend que les résultats.

---

*Fin du rapport — version v1.1, 2 décembre 2026.*
