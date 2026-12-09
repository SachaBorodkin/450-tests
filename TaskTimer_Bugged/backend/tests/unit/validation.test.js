// Tests unitaires TaskTimer — TC-01 à TC-08 (cf. rapport §5.5).
// Exécution : node --test tests/unit   (depuis backend/)
// Aucune base, aucun réseau : modèle et fonction de validation instanciés en mémoire.
// Chaque test vérifie le comportement ATTENDU (le cahier des charges), pas le comportement observé :
// un échec est donc une anomalie du produit, pas du test.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateTaskPayload } from '../../src/utils/validation.js';
import Task from '../../src/models/task.js';

// Retourne les hooks de schéma dont le code mentionne le champ demandé.
function hooksMentionnant(champ) {
  const pres = Task.schema?.s?.hooks?._pres;
  if (!pres || typeof pres.get !== 'function') return [];
  const trouves = [];
  for (const nom of ['save', 'findOneAndUpdate', 'findByIdAndUpdate', 'updateOne']) {
    for (const hook of pres.get(nom) ?? []) {
      const source = typeof hook.fn === 'function' ? hook.fn.toString() : '';
      if (source.includes(champ)) trouves.push(nom);
    }
  }
  return trouves;
}

describe('Validation du corps de requête', () => {
  test('TC-01 — refuse un corps sans titre', () => {
    const resultat = validateTaskPayload({ priority: 'medium' });
    assert.equal(resultat?.ok, false, 'le corps sans titre doit être refusé (ok:false)');
  });

  test('TC-02 — refuse une priorité hors low/medium/high', () => {
    const resultat = validateTaskPayload({ title: 'T', priority: 'urgent' });
    assert.equal(resultat?.ok, false, 'la priorité « urgent » doit être refusée');
  });

  test('TC-06 — refuse un titre non textuel', () => {
    const resultat = validateTaskPayload({ title: 12345, priority: 'medium' });
    assert.equal(resultat?.ok, false, 'un titre numérique doit être refusé');
  });

  test('TC-08 — le message d’erreur nomme title et priority', () => {
    const resultat = validateTaskPayload({ title: '', priority: 'urgent' });
    assert.equal(resultat?.ok, false, 'le corps doit être refusé');
    const message = JSON.stringify(resultat.errors ?? resultat).toLowerCase();
    assert.ok(message.includes('title'), 'le message doit nommer title');
    assert.ok(message.includes('priority'), 'le message doit nommer priority');
  });

  test('TC-03 (contrôle) — un corps conforme est accepté', () => {
    const resultat = validateTaskPayload({ title: 'T', priority: 'medium' });
    assert.notEqual(resultat?.ok, false, 'un corps conforme ne doit pas être refusé');
  });
});

describe('Schéma et modèle', () => {
  test('TC-03 — la priorité texte du contrat survit à la conversion du schéma', () => {
    // Le contrat (CR-2) et l’interface envoient « low/medium/high » ; le schéma déclare un Number.
    const convertie = Task.schema.path('priority').cast('medium');
    assert.ok(
      convertie === 'medium' || [1, 2, 3].includes(convertie),
      `priorité « medium » attendue, obtenue ${String(convertie)} (cast Number → NaN)`
    );
  });

  test('TC-04 — createdAt fourni par le client est ignoré', () => {
    const doc = new Task({ title: 'T', priority: 1, createdAt: '2000-01-01' });
    assert.notEqual(
      new Date(doc.createdAt).getFullYear(),
      2000,
      'la date du serveur doit primer sur createdAt envoyé par le client'
    );
  });

  test('TC-05 — le modèle met à jour updatedAt à chaque modification', () => {
    const hooks = hooksMentionnant('updatedAt');
    assert.ok(hooks.length > 0, 'aucun hook ne réécrit updatedAt (save / findOneAndUpdate)');
  });

  test('TC-07 — description par défaut vide', () => {
    const doc = new Task({ title: 'T', priority: 1 });
    assert.equal(doc.description, '', 'description doit valoir "" par défaut');
  });
});
