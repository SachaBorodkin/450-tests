# TESTING — TaskTimer

Concept, stratégie et plan de test de l'application TaskTimer (module 450).
Détail complet, preuves et registre d'anomalies : `doc/rapport.md`.

## 1. Objectifs

1. Prouver la conformité aux exigences **CR-1 à CR-6** du cahier des charges.
2. Confirmer ou infirmer les **30 anomalies** `B-xx` du registre, avec preuve.
3. Révéler les défauts non encore vus : limites de données, robustesse, sécurité de la validation.
4. Mesurer deux qualités non fonctionnelles : temps de réponse de l'API et absence d'écriture sur requête refusée.

## 2. Périmètre et exclusions

**Inclus** : les 4 routes CRUD `/api/tasks`, validation, dates serveur, messages d'erreur, interface (libellés, couleurs, police, états vide et erreur), performance, sécurité de la validation.

**Exclu** : authentification, `GET /api/tasks/:id`, `dueDate`, CORS, ordre de tri, champ `__v` (hors contrat) ; déploiement, mobile, accessibilité avancée ; charge au-delà de 100 tâches / 200 requêtes ; tests d'intrusion.

## 3. Risques

| # | Risque | Impact utilisateur | Impact données | Anomalies |
|---|---|---|---|---|
| R1 | L'interface annonce un succès qui n'a pas eu lieu | perte de saisie, fausse confiance | rien d'enregistré | B-01, B-28 → B-30, B-35 |
| R2 | Données invalides acceptées | liste inutilisable | base polluée | B-02, B-03, B-08, B-15 |
| R3 | Dates serveur fausses | tri et historique incohérents | traçabilité perdue | B-04, B-05, B-06 |
| R4 | Suppression non effective | la tâche revient | données fantômes | B-10, B-11, B-30 |
| R5 | Erreurs masquées par un `200` | diagnostic impossible | erreurs silencieuses | B-12, B-13, B-14 |
| R6 | Charte non respectée | livrable non conforme | — | B-22 → B-27 |

## 4. Niveaux et types de tests

| Niveau | Persistance | Ce qu'il prouve | Cas |
|---|---|---|---|
| Unitaire | sans base | règle isolée (validation, conversion, dates par défaut) | TC-01 → TC-08 |
| Intégration API | avec base jetable | code HTTP + corps + état en base | TC-09 → TC-21, TC-34 |
| End-to-end | avec base | l'interface reflète la base | TC-22 → TC-27, TC-35, TC-36 |
| Performance | avec base | latence p95 sous seuil justifié | TC-28 → TC-29 |
| Sécurité | avec base | refus sans écriture ni exécution | TC-30 → TC-33 |

## 5. Outils

| Outil | Usage | Justification |
|---|---|---|
| `node --test` | unitaire, intégration | runner natif Node 24, sans framework |
| supertest | appels HTTP sans port | `server.js` exporte `app` : l'application réelle est testée |
| mongodb-memory-server 11.4.0 | base jetable | MongoDB absent du poste ; aucune donnée réelle touchée |
| playwright-core + Chrome du poste | E2E | réseau, rendu et styles calculés observables, sans téléchargement de navigateur |
| script `scripts/perf.mjs` (fetch) | performance | 200 requêtes, 10 simultanées, p50/p95/p99 exacts |
| `scripts/probe-api.mjs` | preuves API | déjà exécuté (P-02 à P-09) |
| `getComputedStyle` | charte | mesure objective couleurs / police |

## 6. Environnement et jeux de données

Node 24.18.0, mongoose 8.24.11, ports **27017** (base), **3000** (API), **5173** (interface).

```bash
cd TaskTimer_Bugged/backend && node scripts/dev-memory-db.mjs   # base en mémoire
cd TaskTimer_Bugged/backend && PORT=3000 node src/index.js      # API
cd TaskTimer_Bugged/frontend && npm run dev -- --host 127.0.0.1 --port 5173
```

Bases séparées : `tasktimer` (démonstration) et `tasktimer_test` (tests, détruite après exécution).

| Jeu | Contenu |
|---|---|
| J1 | `{"title":"Acheter du pain","priority":"medium","description":""}` |
| J2 | corps vide, `{}`, titre `""`, titre `"   "`, titre `12345` |
| J3 | `priority` : `"urgent"`, `999`, `null`, `"high"`, `2` |
| J4 | titre de 500 caractères, accents, caractères spéciaux |
| J5 | `{"$ne":null}`, `<script>alert(1)</script>`, corps de 200 ko |
| J6 | 100 tâches, priorités variées |

## 7. Critères de réussite

**Entrée** : dépendances installées, base de test vide et accessible, 4 routes répondantes, preuves initiales disponibles.

**Sortie** : 36/36 cas exécutés (ou écart justifié) ; chaque cas lié à exigence, anomalie et preuve ; 36/36 en réussite après correction et 0 régression ; p95 mesuré contre le seuil annoncé ; tout défaut résiduel documenté, justifié et daté.

## 8. Priorités et ordre d'exécution

| Priorité | Anomalies |
|---|---|
| P1 | B-01, B-07 (bloquantes : aucun parcours nominal) |
| P2 | B-02 → B-06, B-08 → B-13 (données, dates, erreurs) |
| P3 | B-28 → B-30, B-35 (interface) |
| P4 | B-14, B-21 → B-27, B-31, B-32 |
| P5 | B-33, B-34 |

Ordre : unitaire → intégration → sécurité → E2E → performance → non-régression.
Aucun blocage en cascade : les données peuvent être préparées (priorité numérique ou insertion directe) pour tester les cas indépendants.

## 9. Scénarios et cas

| # | Scénario | Cas |
|---|---|---|
| S1 | CRUD nominal | TC-09, TC-15, TC-18, TC-23 → TC-26 |
| S2 | Validation | TC-01, TC-02, TC-06, TC-10, TC-11, TC-13, TC-20 |
| S3 | Erreurs et statuts | TC-14, TC-16, TC-17, TC-21 |
| S4 | Dates serveur | TC-04, TC-05, TC-12, TC-19 |
| S5 | Charte et libellés | TC-27 |
| S6 | Cohérence interface / base | TC-22 → TC-26, TC-35, TC-36 |
| S7 | Limites | TC-07, TC-08, TC-18, TC-28 |
| S8 | Performance | TC-28, TC-29 |
| S9 | Sécurité | TC-30 → TC-33 |

Les 36 cas détaillés (préconditions, données, étapes, attendu) figurent au §5.5 du rapport ; leurs résultats sont au §6.3 à §6.7. Exécution du 2 décembre 2026 : **38 exécutions, 9 réussies, 29 échouées** (unitaires 2/9, intégration 5/19, E2E 0/8, performance 2/2). Les échecs sont attendus : les cas décrivent le contrat, que l'application buguée ne respecte pas.

## 10. Seuils de performance

| Cas | Charge | Seuil | Justification |
|---|---|---|---|
| TC-28 | 100 tâches, 200 requêtes, 10 connexions | p95 < 200 ms | la liste doit s'afficher en < 1 s ; 200 ms laisse une marge de 5× |
| TC-29 | 200 `POST` uniques | p95 < 300 ms | écriture + journalisation, marge plus large |

Mesure invalide si une réponse `5xx` ou un timeout est observé : l'erreur doit être expliquée avant toute conclusion.
