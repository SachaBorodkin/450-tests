# Rapport de test — TaskTimer

<div align="center">

## Rapport de test logiciel

### TaskTimer — application de gestion de tâches

**Module 450 — Assurance qualité et tests**

| | |
|---|---|
| **Titre** | Rapport de test — TaskTimer |
| **Nom(s)** | _[Nom Prénom]_ |
| **Classe** | _[Classe]_ |
| **Enseignant** | _[Enseignant]_ |
| **Date** | 27 novembre 2026 |
| **Version du document** | v0.3 — sections 1 à 5 rédigées |

</div>

---

## Sommaire

| Section | Page |
|---|---|
| **1. Introduction et contexte** | 3 |
| **2. Mise en place de l'environnement** | 5 |
| 2.1 Matériel, système, versions et outils | 5 |
| 2.2 Installation et lancement (MongoDB, backend, frontend) | 6 |
| 2.3 Variables d'environnement et base de test | 7 |
| 2.4 Vérification du démarrage de l'API et de l'interface | 8 |
| 2.5 Difficultés et solutions | 9 |
| **3. Analyse initiale de l'application** | 10 |
| 3.1 Description des composants et exploration de l'UI et de l'API | 10 |
| 3.2 Hypothèses issues de la lecture de code | 11 |
| 3.3 Anomalies observées avant les tests automatisés | 12 |
| 3.4 Preuves | 14 |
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
| 6.5 Tests E2E | 29 |
| 6.6 Performance | 29 |
| 6.7 Sécurité | 30 |
| 6.8 Preuves | 31 |
| **7. Résultats et analyse** | 32 |
| **8. Corrections et vérification** | 34 |
| **9. Conclusion et bilan** | 36 |
| **10. Annexes et fichiers remis** | 37 |

_Pagination provisoire : elle sera recalée sur le PDF final, une fois les sections 4 à 10 rédigées._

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

Ce rapport doit permettre à un lecteur qui n'a pas participé au projet de **refaire le travail** : retrouver chaque anomalie à partir d'étapes reproductibles, rejouer chaque test, vérifier chaque correction. Il documente donc les preuves (captures, sorties d'exécution), les limites rencontrées et les écarts assumés, sans les masquer.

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
| Node.js | **24.18.0** |
| npm | 11.16.0 |
| Express | 4.22.3 |
| Mongoose | 8.24.11 |
| Vue | 3.5.46 |
| Vite | 5.4.21 |
| MongoDB | **non installé** (voir 2.5) |
| Navigateur | Chromium (captures P-10 à P-13) |

Toutes les commandes sont exécutées dans un terminal **Git Bash** ; les chemins sont écrits avec des barres obliques.

### 2.2 Installation et lancement (MongoDB, backend, frontend)

Ordre imposé : **base → API → interface**. Le backend ouvre sa connexion MongoDB avant d'écouter sur son port (`await connectMongo()` dans `src/index.js`) : sans base, il s'arrête.

```bash
# 1. Backend
cd TaskTimer_Bugged/backend
cp .env.example .env
npm install
npm run dev            # → http://localhost:3000, log « [TaskTimer BUG] API … »

# 2. Frontend (second terminal)
cd TaskTimer_Bugged/frontend
npm install
npm run dev            # → http://localhost:5173
```

Le frontend appelle `/api`, que Vite redirige vers `http://localhost:3000` (`vite.config.js`). Les deux `node_modules` étaient déjà installés dans le dossier de travail ; aucun ajout de dépendance n'a été nécessaire.

### 2.3 Variables d'environnement et base de test

Le backend ne lit que deux variables, décrites dans `backend/.env.example` — **aucun secret** n'est versionné :

| Variable | Valeur de développement | Rôle |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/tasktimer` | base utilisée par l'application |
| `PORT` | `3000` | port d'écoute de l'API |

Les tests ne touchent **jamais** la base `tasktimer` : ils s'exécutent sur une base **dédiée et jetable** (`tasktimer_test`, ou une instance MongoDB en mémoire), créée puis détruite à chaque exécution. Le serveur de test est importé depuis `server.js` (qui exporte `app` sans ouvrir de port), jamais depuis `index.js`.

### 2.4 Vérification du démarrage de l'API et de l'interface

| Vérification | Résultat | Preuve |
|---|---|---|
| `mongod` présent sur le poste | **non** — aucune écoute sur `127.0.0.1:27017` | §2.5 |
| Backend `npm run dev` | **échec** : `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`, précédé de `[MongoDB] disconnected` | §2.5 |
| Frontend `npm run dev` | **OK** — `VITE v5.4.21 ready`, `GET /` → **HTTP 200** | P-10 |
| API interrogée malgré tout | **OK** — application importée et interrogée sur une base en mémoire (Node 26 / mongoose 8), réponses réelles | P-02 à P-09 |

L'interface a donc été vérifiée en fonctionnement, et l'API a été vérifiée par appels réels sur une base jetable : la panne de MongoDB empêche de lancer le serveur, pas de tester ses routes.

### 2.5 Difficultés et solutions

| Difficulté | Symptôme | Cause | Solution appliquée |
|---|---|---|---|
| **MongoDB absent** | `ECONNREFUSED 127.0.0.1:27017` au démarrage du backend | aucun serveur MongoDB installé (`mongod` introuvable, pas de service) | API testée sur une base **en mémoire** ; installation de MongoDB Community restant à faire pour l'exécution manuelle |
| Démarrage en cascade | le backend s'arrête avant d'écouter | `await connectMongo()` avant `app.listen()` | ordre base → API → interface documenté (2.2) |
| **Port 5173 occupé** | Vite refuse le port demandé | un autre projet occupait déjà `127.0.0.1:5173` | frontend lancé sur `--port 5174` pour les captures, sans toucher à l'autre serveur |
| Confusion base de dev / base de test | risque d'écraser des données | une seule URI par défaut | base de test **séparée** et jetable (2.3) |

Ces incidents sont consignés ici parce qu'ils font partie du travail (critère ENV5) : chacun a une cause identifiée et une solution reproductible.

---

## 3. Analyse initiale de l'application

### 3.1 Description des composants et exploration de l'UI et de l'API

L'application comporte deux composants : un **backend** Node/Express + Mongoose (port 3000) exposant quatre routes `/api/tasks`, et un **frontend** Vue 3/Vite (port 5173) avec un formulaire et une liste, le proxy Vite renvoyant `/api` vers le backend. La base est MongoDB.

L'exploration a porté sur les deux faces : l'interface, comparée à l'interface de référence (preuve **P-01**) et capturée en fonctionnement (**P-10** à **P-13**), et l'API, les quatre routes étant appelées avec des données valides, invalides, un identifiant inconnu ou mal formé et du JSON cassé. Chaque appel est comparé au **code HTTP**, au **corps de la réponse** et à l'**état réel de la base**.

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

Chaque hypothèse a été confrontée à l'application en marche : `A-01` à `A-08` sont confirmées côté backend (`B-01` à `B-21`), `A-09` à `A-12` côté interface (`B-28` à `B-34`), par lecture puis par capture d'écran pour la partie visible (`P-10` à `P-13`).

### 3.3 Anomalies observées avant les tests automatisés

Colonne **Preuve** : `P-xx` renvoie aux preuves du §3.4 ; `Code` = certain à la lecture, pas encore exécuté.

| ID | Composant | Attendu → Observé | Gravité | Priorité | Preuve |
|---|---|---|---|---|---|
| B-01 | POST | 201 → **500** `create failed` (priorité texte castée en nombre) | Bloquante | Haute | P-02 |
| B-02 | POST | 400 → **201** avec une tâche vide (même sans corps) | Bloquante | Haute | P-03 |
| B-07 | PUT | 200 → **500** `update failed` (même cause que B-01) | Bloquante | Haute | P-04 |
| B-03 | POST | priorité `999` → **201** | Élevée | Haute | P-06 |
| B-04 | POST | `createdAt` client `2000-01-01` → **stockée** | Élevée | Moyenne | P-07 |
| B-05 | PUT | `createdAt` stable → **écrasé** | Élevée | Haute | P-05 |
| B-06 | PUT | `updatedAt` actualisé → **inchangé** | Élevée | Haute | P-05 |
| B-08 | PUT | titre vide → 400 → **200** | Élevée | Moyenne | P-05 |
| B-09 | PUT | id inconnu → 404 → **200 `null`** | Élevée | Moyenne | P-09 |
| B-10 | DELETE | id inconnu → 404 → **204** | Élevée | Moyenne | P-09 |
| B-11 | DELETE | erreur → 500 → **204** (succès mensonger) | Élevée | Moyenne | Code |
| B-12 | erreurs | 500/400 → **200** systématique | Élevée | Haute | P-04 |
| B-13 | parsing | JSON cassé → 400 → **200** | Élevée | Moyenne | P-08 |
| B-14 | routing | 404 JSON → **HTML** | Moyenne | Basse | Code |
| B-15 | POST | `title: 12345` → **accepté** | Moyenne | Basse | P-03 |
| B-16 | CORS | origine restreinte → **`*`** | Faible | Basse | Code |
| B-17 | GET /:id | hors périmètre → 200 `null` | Faible | Basse | Code |
| B-18 | modèle | `dueDate` hors contrat | Faible | Basse | Code |
| B-19 | sérialisation | `__v` exposé | Faible | Basse | P-03 |
| B-20 | GET | tri stable absent | Faible | Basse | Code |
| B-21 | erreurs | message sans champ fautif | Moyenne | Moyenne | P-04 |
| B-22 | UI / boutons | bouton de création « Create » au lieu de « + Ajouter une tâche » ; barre d'outils « Create task », qui recharge la liste, au lieu de « Afficher les tâches » | Moyenne | Moyenne | P-10 |
| B-23 | UI / charte | boutons verts `#2ecc71` au lieu du bleu `#007BFF` de la référence (survol `#0056b3` absent) | Moyenne | Moyenne | P-10, P-13 |
| B-24 | UI / erreurs | message en `#333` sans fond, sous le formulaire, au lieu de `#c1121f` sur fond `#ffeef0` | Moyenne | Moyenne | P-13 |
| B-25 | UI / typo | Times New Roman 12 px au lieu de la police sans-serif 14 px de la référence (Arial exigée par la charte) | Moyenne | Moyenne | P-10, P-13 |
| B-26 | UI / libellés | anglais : `Create task`, `Create`, `Edit`, `Delete`, `Save`, `Cancel`, `No tasks yet.` au lieu de « Afficher les tâches », « + Ajouter une tâche », « Modifier », « Supprimer », « Enregistrer », « Annuler », « Aucune tâche pour le moment. » | Moyenne | Moyenne | P-10, P-11 |
| B-27 | UI / affichage | priorité brute `[medium]` au lieu de « Moyenne » comme dans la référence | Moyenne | Moyenne | P-11 |
| B-28 | création | ligne ajoutée avant la réponse, échec ignoré, formulaire vidé : la tâche n'existe pas après rechargement | Élevée | Haute | P-11, P-12 |
| B-29 | édition | `PUT /0` (index), 400 ignoré, liste modifiée quand même | Élevée | Haute | Code |
| B-30 | suppression | `GET` au lieu de `DELETE`, ligne ressuscitée au rechargement | Élevée | Haute | Code |
| B-31 | UI / formulaire | aucune validation : titre vide accepté, alors que la référence et CR-2 l'interdisent | Moyenne | Haute | P-11 |
| B-32 | chargement | `res.ok` non vérifié : une réponse d'erreur peut devenir la liste | Moyenne | Moyenne | Code |
| B-33 | UI / erreurs | le message d'erreur n'est jamais effacé (une ancienne erreur reste affichée) | Faible | Basse | Code |
| B-34 | UI / liste | `:key` instable (`_id` ou index) : les lignes peuvent être réutilisées à tort après rechargement | Faible | Basse | Code |

**Bilan : 34 anomalies — 3 bloquantes, 13 élevées, 11 moyennes, 7 faibles.**

### 3.4 Preuves

#### P-01 — Interface attendue (référence visuelle des anomalies `B-22` à `B-27`)

![Interface attendue : bandeau bleu « TaskTimer », bouton « Afficher les tâches », formulaire « Nouvelle tâche » avec « Titre... », « Moyenne », « Description... » et bouton bleu « + Ajouter une tâche », section « Tâches » avec « Aucune tâche pour le moment. »](interface_fixed.png)

Points de comparaison retenus : libellés **en français**, bouton d'ajout **« + Ajouter une tâche »** en **bleu**, barre d'outils **« Afficher les tâches »**, priorité en toutes lettres (**« Moyenne »**), police **sans-serif 14 px**, état vide rédigé.

#### P-02 à P-09 — Sorties relevées lors de la reproduction de l'API

Environnement : Node 26, mongoose 8, base MongoDB en mémoire jetable ; chaque ligne est le code HTTP et le corps effectivement renvoyés, suivis de l'état de la base après l'appel.

| Preuve | Appel | Code HTTP | Corps / état observé | Anomalies |
|---|---|---|---|---|
| P-02 | `POST /api/tasks` corps valide `{title:"Test", priority:"medium"}` | **500** | `{"error":"create failed"}` — 0 document créé | B-01 |
| P-03 | `POST /api/tasks` **sans corps** | **201** | `{"description":"","priority":1,…,"__v":0}` — tâche vide en base | B-02, B-15, B-19 |
| P-04 | `PUT /api/tasks/:id` corps valide | **500** | `{"error":"update failed"}` — message générique, statut d'erreur masqué | B-07, B-12, B-21 |
| P-05 | `PUT /api/tasks/:id` `{priority:3,title:""}` | **200** | `createdAt` remplacé par l'heure de l'appel, `updatedAt` **identique**, `title:""` | B-05, B-06, B-08 |
| P-06 | `POST` `{priority:999}` | **201** | document créé avec `priority:999` | B-03 |
| P-07 | `POST` `{createdAt:"2000-01-01"}` | **201** | `createdAt` = `2000-01-01T00:00:00.000Z` en base | B-04 |
| P-08 | `POST` corps tronqué `{"title":` | **200** | réponse d'erreur renvoyée avec un statut de succès | B-13 |
| P-09 | `PUT` puis `DELETE` sur un id inexistant | **200** / **204** | `null` / corps vide, aucune erreur signalée | B-09, B-10 |

#### P-10 à P-13 — Captures de l'interface buguée

Captures prises le 27.11.2026 sur le frontend servi par Vite (`http://127.0.0.1:5174`, Node 24.18.0), en-tête `TaskTimer (Bug)`. **MongoDB n'étant pas installé sur le poste, le backend n'était pas démarré** : la requête part et échoue (proxy `500`, journal réseau). Le symptôme observé est le même API démarrée, l'appel échouant alors sur `B-01`.

**P-10 — État initial : boutons verts, libellés anglais, police à empattements, état vide en anglais**

![Interface buguée au chargement : boutons verts « Create task » et « Create », police à empattements, « No tasks yet. » en anglais](P-10_interface_initiale.png)

**P-11 — Clic sur « Create » avec un titre vide : une ligne fantôme apparaît, aucune erreur affichée, formulaire vidé**

![Après clic sur Create sans titre : une ligne avec la priorité brute medium apparaît avec les boutons Edit/Delete, aucune erreur n'est affichée et le formulaire est vide](P-11_tache_fantome.png)

**P-12 — Rechargement de la page : la ligne a disparu, rien n'avait été enregistré**

![Après rechargement : la liste est de nouveau vide, « No tasks yet. »](P-12_apres_rechargement.png)

**P-13 — Message d'erreur en gris, sans fond, après un clic sur « Create task »**

![Message « Erreur : Load failed » en gris sous le formulaire, sans fond coloré, alors que la charte impose un fond rouge pâle](P-13_erreur_grise.png)

Styles réellement calculés dans le navigateur lors de la capture P-13 (`getComputedStyle`) :

| Élément | Mesuré | Attendu (charte / référence) | Anomalie |
|---|---|---|---|
| Police du conteneur | `"Times New Roman", serif`, **12 px** | Arial, 14 px | B-25 |
| Fond des boutons | `rgb(46, 204, 113)` = `#2ecc71` | `#007BFF` | B-23 |
| Couleur du message d'erreur | `rgb(51, 51, 51)` = `#333` | `#c1121f` | B-24 |
| Fond du message d'erreur | `rgba(0, 0, 0, 0)` (aucun) | `#ffeef0` | B-24 |
| Libellés des boutons | `Create task`, `Create` | « Afficher les tâches », « + Ajouter une tâche » | B-22, B-26 |

Les preuves des tests E2E, de performance et de sécurité (`P-14` et suivantes) seront produites aux étapes 4 à 6 et indexées au §10.

---

## 4. Concept de test

### 4.1 Objectifs

Le concept de test poursuit quatre objectifs, dans cet ordre :

1. **prouver la conformité** aux six exigences du cahier des charges (CR-1 à CR-6), parcours nominal compris ;
2. **confirmer ou infirmer** chacune des 34 anomalies `B-xx` du §3.3, avec une preuve reproductible ;
3. **révéler les défauts non encore vus** : limites de données (titre très long, caractères spéciaux) et robustesse (JSON cassé, identifiants inconnus) ;
4. **mesurer** deux qualités non fonctionnelles : le temps de réponse de l'API et l'absence d'écriture quand une requête est refusée.

Un test qui échoue parce qu'il détecte un défaut est un **résultat attendu**, pas une erreur de conception : il alimente le §7.

### 4.2 Périmètre et exclusions

**Testé** : les quatre routes CRUD `/api/tasks`, la validation, les dates, les messages d'erreur, l'interface (libellés, couleurs, police, états vide et erreur), la performance de l'API et la sécurité de la validation.

**Exclu, avec justification** :

| Exclusion | Raison |
|---|---|
| Authentification, `GET /:id`, `dueDate` | hors contrat (CR-1 à CR-6) |
| Déploiement, mobile, accessibilité avancée | hors mandat (§1.4) |
| Charge au-delà de 100 tâches / 200 requêtes | aucun objectif de montée en charge au cahier des charges |
| Tests d'intrusion | seule la validation applicative est vérifiée (§6.7) |

### 4.3 Types et niveaux de tests

| Niveau | Objet testé | Ce que le test prouve | Cas |
|---|---|---|---|
| **Unitaire** | `validateTaskPayload`, conversion de priorité, dates | la fonction isolée respecte le contrat | TC-01 → TC-08 (8) |
| **Intégration API** | les 4 routes + Mongoose sur base jetable | code HTTP, corps **et** état en base sont cohérents | TC-09 → TC-21 (13) |
| **End-to-end** | UI Vue + API dans un vrai navigateur | l'affichage ne ment pas : ce qui est vu est enregistré | TC-22 → TC-27 (6) |
| **Performance** | `GET` et `POST` sous charge modérée | latence p95 sous un seuil fixé **avant** mesure | TC-28 → TC-29 (2) |
| **Sécurité** | entrées hostiles (NoSQL, XSS, corps volumineux) | refus sans écriture ni exécution | TC-30 → TC-33 (4) |

**33 cas au total** : chaque cas référence l'exigence (CR-x) et l'anomalie qu'il vise.

### 4.4 Risques, impacts et liens avec les anomalies

| # | Risque | Impact utilisateur | Impact données | Anomalies | Cas |
|---|---|---|---|---|---|
| R1 | L'interface annonce un succès qui n'a pas eu lieu | perte de saisie, fausse confiance | rien n'est enregistré | B-01, B-28 → B-30 | TC-22, TC-23, TC-24, TC-25 |
| R2 | Données invalides acceptées | liste inutilisable | base polluée | B-02, B-03, B-08, B-15 | TC-01, TC-02, TC-10, TC-11, TC-13 |
| R3 | Dates serveur fausses | tri et historique incohérents | traçabilité perdue | B-04, B-05, B-06 | TC-04, TC-05, TC-12, TC-19 |
| R4 | Suppression non effective | la tâche revient après rechargement | données « fantômes » | B-10, B-11, B-30 | TC-14, TC-15, TC-25, TC-33 |
| R5 | Erreurs masquées par un `200` | diagnostic impossible | erreurs silencieuses | B-12, B-13, B-14 | TC-16, TC-17, TC-27 |
| R6 | Charte non respectée | livrable non conforme | — | B-22 → B-27 | TC-26, TC-27 |

Ces six risques sont la base de la priorisation du §5.1.

### 4.5 Ressources, données et environnement de test

Le poste et les versions sont ceux du §2.1. Les tests s'exécutent sur une **base dédiée et jetable** (`tasktimer_test` ou instance en mémoire), jamais sur `tasktimer` (§2.3). Jeux de données :

| Jeu | Contenu | Sert à |
|---|---|---|
| J1 | `{title:"Acheter du pain", priority:"medium", description:""}` | parcours nominal |
| J2 | corps vide, `{}`, titre `""`, titre `12345` | validation (R2) |
| J3 | `priority` : `"urgent"`, `999`, `null`, `"high"` | énumération et conversion |
| J4 | titre de 500 caractères, caractères accentués et spéciaux | limites d'affichage |
| J5 | `{"$ne":null}`, `<script>alert(1)</script>` | sécurité |
| J6 | 100 tâches générées, priorités variées | performance et tri |

Chaque exécution recrée la base et recharge les jeux : les résultats sont reproductibles, sans état résiduel.

### 4.6 Critères d'entrée et de sortie mesurables

**Entrée** (les tests ne commencent que si tout est vrai) :

- `npm install` terminé côté backend et frontend, application démarrable ;
- base de test accessible et vide ;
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

Un cas non exécuté est écrit « non réalisé » avec sa raison, jamais supprimé.

---

## 5. Stratégie et plan de test

### 5.1 Approche basée sur les risques et priorisation justifiée

Les tests sont ordonnés par **impact utilisateur et impact données**, pas par ordre des routes. La priorité découle du §4.4 :

| Priorité | Anomalies visées | Pourquoi d'abord |
|---|---|---|
| **P1 — bloquante** | B-01, B-02, B-07 | sans elles, aucun parcours nominal ne fonctionne |
| **P2 — haute** | B-12, B-13, B-28 → B-30 | un échec silencieux est plus dangereux qu'un échec visible |
| **P3 — haute** | B-03, B-05, B-06, B-08 | intégrité des données et des dates |
| **P4 — moyenne** | B-09, B-10, B-22 → B-27, B-31 | contrat et charte |
| **P5 — basse** | B-14 → B-21, B-32 → B-34 | propreté du contrat, robustesse |

Règle appliquée : un cas P1 ou P2 en échec **bloque** la validation des suivants sur le même parcours, car un défaut amont rend le résultat aval ininterprétable.

### 5.2 Outils et justification

| Outil | Usage | Justification |
|---|---|---|
| `node --test` (runner natif de Node 24) | unitaire + intégration | aucune dépendance de framework, sortie TAP lisible |
| **supertest** | appels HTTP sans ouvrir de port | `server.js` exporte `app` : on teste l'application réelle, pas une copie |
| **mongodb-memory-server** | base jetable | MongoDB n'est pas installé sur le poste (§2.5) et aucune donnée réelle n'est touchée |
| **Playwright** (Chromium) | end-to-end | vrai navigateur : réseau, rendu et styles calculés observables |
| **autocannon** | performance | 200 requêtes, percentiles p50/p95/p99 directement exploitables |
| script Node + `getComputedStyle` | sécurité et charte | pas d'outil externe ; mesure objective des couleurs et de la police (méthode déjà employée en P-13) |

Ces paquets sont ajoutés en `devDependencies` au §6 : les dépendances de production de l'application ne changent pas.

### 5.3 Ordre d'exécution et justification

1. **Unitaires** — rapides, ils isolent la cause avant tout appel réseau.
2. **Intégration API** — ils prouvent le contrat (code, corps, base) indépendamment de l'interface.
3. **End-to-end** — ils prouvent que l'utilisateur voit la vérité ; ils viennent après l'API, dont ils dépendent.
4. **Performance** — sur une application dont le parcours nominal fonctionne déjà.
5. **Sécurité** — en dernier sur la version initiale, puis rejouée après correction.
6. **Non-régression** — les 33 cas rejoués après chaque correction (P1 → P5).

Justification : du plus proche du code au plus proche de l'utilisateur. Un échec unitaire explique les échecs d'intégration ; l'inverse n'est pas vrai.

### 5.4 Scénarios couvrant CRUD, erreurs et limites

| # | Scénario | Exigence | Cas |
|---|---|---|---|
| S1 | CRUD nominal complet : créer, lister, modifier, supprimer | CR-1 | TC-09, TC-15, TC-18, TC-22 → TC-25 |
| S2 | Validation de la création : titre vide, priorité hors liste, types incorrects | CR-2 | TC-01, TC-02, TC-06, TC-10, TC-11 |
| S3 | Erreurs et statuts : JSON cassé, id inconnu, route inconnue | CR-4 | TC-14, TC-16, TC-17 |
| S4 | Dates serveur : `createdAt` stable, `updatedAt` actualisé, date client ignorée | CR-5 | TC-04, TC-05, TC-12, TC-19 |
| S5 | Charte et libellés : français, bleu `#007BFF`, Arial 14 px, état vide rédigé | CR-3, CR-6 | TC-26 |
| S6 | Cohérence interface / base : création optimiste, édition par index, suppression en `GET` | CR-1, CR-4 | TC-23, TC-24, TC-25 |
| S7 | Limites : titre de 500 caractères, accents, 0 et 100 tâches | CR-1, CR-2 | TC-07, TC-08, TC-18, TC-28 |
| S8 | Performance : 200 `GET` sur 100 tâches, 200 `POST` | — | TC-28, TC-29 |
| S9 | Sécurité : injection NoSQL, XSS, corps volumineux, refus sans écriture | CR-2 | TC-30 → TC-33 |

### 5.5 Cas de test détaillés et conditions de réussite

Extrait représentatif ; les 33 cas suivent le même format (préconditions, données, étapes, attendu, observé, statut, preuve) et sont produits avec les tests au §6.

| ID | Niveau | Données et étapes | Attendu = condition de réussite | Anomalie |
|---|---|---|---|---|
| TC-01 | Unitaire | `validateTaskPayload({priority:"medium"})` | rejet : titre obligatoire | B-02 |
| TC-02 | Unitaire | `validateTaskPayload({title:"T", priority:"urgent"})` | rejet : priorité hors `low/medium/high` | B-03 |
| TC-04 | Unitaire | créer un document avec `createdAt:"2000-01-01"` | la date stockée est celle du serveur | B-04 |
| TC-05 | Unitaire | modifier un document | `updatedAt` strictement postérieur à `createdAt` | B-06 |
| TC-09 | Intégration | `POST /api/tasks` avec J1 | `201`, corps avec `_id`, **1** document en base | B-01 |
| TC-10 | Intégration | `POST` sans corps | `400`, **0** document créé | B-02 |
| TC-12 | Intégration | `PUT /:id` avec J1 modifié | `200`, titre et priorité mis à jour, `createdAt` inchangé | B-05, B-07 |
| TC-14 | Intégration | `PUT` puis `DELETE` sur un id inexistant | `404` dans les deux cas | B-09, B-10 |
| TC-16 | Intégration | `POST` corps tronqué `{"title":` | `400` avec un corps JSON, pas `200` | B-13 |
| TC-18 | Intégration | `GET` sur 3 tâches créées dans un ordre connu | ordre stable et documenté | B-20 |
| TC-22 | E2E | saisir J1, cliquer « + Ajouter une tâche », recharger | la ligne reste après rechargement | B-28 |
| TC-23 | E2E | cliquer sur le bouton d'ajout avec un titre vide | message d'erreur visible, saisie conservée, aucune ligne | B-31 |
| TC-24 | E2E | modifier une tâche, recharger | le nouveau titre est en base, requête portant sur `_id` | B-29 |
| TC-25 | E2E | supprimer une tâche, recharger | la ligne ne revient pas | B-30 |
| TC-26 | E2E | ouvrir l'interface, mesurer libellés, couleurs et police | libellés FR, boutons `#007BFF`, Arial 14 px | B-22 → B-27 |
| TC-28 | Performance | 200 `GET` sur J6, 10 connexions | p95 < **200 ms**, 0 erreur `5xx` | — |
| TC-29 | Performance | 200 `POST` J1 | p95 < **300 ms**, 200 créations exactement | — |
| TC-30 | Sécurité | `POST {title:{"$ne":null}}` | `400`, 0 document, aucune erreur serveur | CR-2 |
| TC-31 | Sécurité | `POST {title:"<script>alert(1)</script>"}` | stocké comme texte, affiché échappé, script non exécuté | CR-2 |
| TC-32 | Sécurité | `POST` corps de 200 ko | `413` ou `400`, processus toujours en vie | CR-2 |
| TC-33 | Sécurité | `DELETE` sur id inconnu | `404` et **aucune** suppression en base | B-10 |

Les conditions de réussite sont vérifiées sur trois plans à la fois : **code HTTP**, **corps de la réponse** et **état de la base**. Un cas n'est déclaré réussi que si les trois concordent.

---

_Sections 6 à 10 : à rédiger._
