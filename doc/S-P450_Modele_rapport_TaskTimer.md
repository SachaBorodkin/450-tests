**_Projet_** 

ETML 

450 **_Modèle de rapport_** 





## **TaskTimer — Structure obligatoire du rapport** 

Module 450 — Version de travail proposée. Les références entre crochets renvoient aux critères de la grille adaptée. 

### **Consignes générales** 

- Conserver les numéros et titres ci-dessous. 

- Remplacer les indications par votre travail. 

- Rendre le rapport en PDF, les fichiers de test et de configuration, TESTING.md et le journal de travail. 

- Les captures doivent être lisibles et reliées aux identifiants correspondants. Indiquer « non réalisé » avec une explication plutôt que supprimer une section. 

### **Page de garde et sommaire** 

Titre, nom(s), classe, enseignant, date, version du document ; sommaire avec numéros de page. 

### **1. Introduction et contexte** 

Présenter l’application, le mandat, les objectifs du rapport et le périmètre général. [DOC1–DOC4] 

### **2. Mise en place de l’environnement** 

- 2.1 Matériel, système, versions et outils. 

- 2.2 Installation et lancement du backend, du frontend et de MongoDB. 

- 2.3 Variables d’environnement et base de test, sans secrets. 

- 2.4 Vérification du démarrage de l’API et de l’interface, avec preuves. 

- 2.5 Difficultés et solutions. [ENV1–ENV5] 

### **3. Analyse initiale de l’application** 

- 3.1 Description des composants et exploration de l’UI et de l’API. 

- 3.2 Anomalies observées avant les tests automatisés. 

3.3 Hypothèses issues de la lecture de code, distinguées des anomalies reproduites. [ANA1– ANA5] 

**Exemple 1** – Analyse préliminaire du code 

Exemple fictif à adapter et à compléter avec vos propres observations et preuves. 

|**ID**|**Description**|**Type**|**Gravité**|**Priorité**|
|---|---|---|---|---|
|A-01|La validation du titre semble absente : hypothèse à vérifier.|Validation|À évaluer|À évaluer|



Tableau des anomalies : ID B-xx | composant | préconditions et données | étapes de reproduction | attendu | observé | preuve | gravité | priorité et justification | statut. 

Un identifiant reste le même pendant tout le projet. 

ETML 

450 



# **_Projet_** 

### **_Modèle de rapport_** 



#### **Exemple 2** – Anomalie détectée 

Exemple fictif à adapter et à compléter avec vos propres observations et preuves. 

|**ID /**<br>**composant**|**Préconditions et étapes**|**Attendu /**<br>**observé**|**Preuve**|**Gravité / priorité**|**Statut**|
|---|---|---|---|---|---|
|B-01 / API|API démarrée ; créer une<br>tâche avec un titre vide.|Rejet attendu ;<br>création<br>observée.|Capture à<br>référencer|Élevée / haute :<br>données invalides<br>acceptées|Ouvert|



### **4. Concept de test** 

- 4.1 Objectifs. 

- 4.2 Périmètre et exclusions. 

- 4.3 Types et niveaux de tests. 

- 4.4 Risques, impacts et liens avec les anomalies. 

- 4.5 Ressources, données et environnement de test. 

- 4.6 Critères d’entrée et de sortie mesurables. [CT1–CT6] 

### **5. Stratégie et plan de test** 

- 5.1 Approche basée sur les risques et priorisation justifiée. 

- 5.2 Outils et justification. 

- 5.3 Ordre d’exécution et justification. 

- 5.4 Scénarios couvrant CRUD, erreurs et limites pertinentes. 

- 5.5 Cas de test détaillés et conditions de réussite. [STR1–STR4, PT1–PT4] 

Tableau des cas : ID TC-xx | exigence ou risque | anomalie liée | niveau et priorité | préconditions | données | étapes | résultat attendu précis | résultat observé | statut | preuve. Prévoir les tests de performance et de sécurité demandés par le cahier des charges. 

#### **Exemple 3** – Cas de test 

Exemple fictif à adapter et à compléter avec vos propres observations et preuves. 

|**ID /**<br>**risque**|**Niveau /**<br>**priorité**|**Préconditions et**<br>**données**|**étapes**|**Attendu**|**Observé / statut /**<br>**preuve**|
|---|---|---|---|---|---|
|TC-01<br>/ B-01|Intégration<br>API / haute|API disponible ; titre<br>vide, priorité medium.|Envoyer la<br>requête de<br>création.|400 Bad<br>Request ;<br>aucune tâche<br>créée.|201 Created, tâche<br>créée / Échec /<br>capture à référencer|



ETML 450 

# **_Projet Modèle de rapport_** 



### **6. Implémentation et exécution des tests** 

6.1 Architecture et fichiers des tests. 

- 6.2 Commandes, configuration et préparation des données. 

- 6.3 Tests unitaires. 

- 6.4 Tests d’intégration API. 

- 6.5 Tests E2E. 

6.6 Performance : protocole reproductible, seuil justifié avant exécution, mesures, analyse et limites. 

6.7 Sécurité : procédure, données, preuves, résultat et analyse de la validation API et de l’absence de modification des données. 

6.8 Preuves : commande ou procédure, date/version testée, résultat et statut pour chaque type. [AUTO1–AUTO5, PER1–PER2, SEC1–SEC2] 

### **7. Résultats et analyse** 

Présenter les résultats sur la version initiale, le nombre de tests réussis, échoués et non exécutés, et les limites de la couverture. 

Expliquer chaque échec pertinent, avec référence à la preuve. Indiquer les anomalies confirmées, infirmées ou non vérifiées. 

Un test échoué parce qu’il détecte un défaut n’est pas une erreur de conception du test. [RES1– RES3] 

Tableau de traçabilité : exigence | risque | anomalie B-xx | cas TC-xx | résultat initial et preuve | correction | résultat après correction et preuve. 

### **8. Corrections et vérification** 

Pour chaque anomalie traitée : ID, cause probable, correction apportée, fichier ou commit, test de vérification, résultats avant/après et statut. Mentionner les anomalies non corrigées et leur justification. 

Décrire les tests de non-régression et fournir les preuves correspondantes. [COR1–COR3] 

**Exemple 4** – Mesure corrective 

Exemple fictif à adapter et à compléter avec vos propres observations et preuves. 

|**ID**|**Cause identifiée**|**Correction proposée**|**Fichier ou**<br>**commit**|**Vérification et statut**|
|---|---|---|---|---|
|B-|Validation du titre absente dans|Rejeter les titres vides ava|nt la<br>À renseigner|Relancer TC-01 et les tests de non-régression ;|
|01|cet exemple.|création.||statut à renseigner.|



ETML 450 **_Modèle de rapport_** 

# **_Projet_** 



### **9. Conclusion et bilan** 

Synthèse de la qualité observée, risques restants, limites des tests, difficultés et apprentissages. 

### **10. Annexes et fichiers remis** 

Index des captures et rapports, commandes et jeux de données. 

Fournir le code, les scripts npm, TESTING.md et le journal de travail ; citer les chemins et versions ou commits. 

Le journal précise dates, activités, durées, avancement, aides, imprévus et bilan critique. 

