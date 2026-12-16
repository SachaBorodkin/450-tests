// Tests d'intégration TaskTimer — TC-09 à TC-21, TC-30 à TC-34 (cf. rapport §5.5).
// Exécution : node --test tests/integration   (depuis backend/)
// Base MongoDB jetable (mongodb-memory-server), application importée depuis server.js :
// on teste l'application réelle, sans ouvrir de port ni toucher à une donnée existante.
// Chaque test vérifie le comportement ATTENDU (contrat) et l'état de la base après l'appel.

import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/server.js';
import Task from '../../src/models/task.js';

const ID_INCONNU = '0123456789abcdef01234567';
const J1 = { title: 'Acheter du pain', priority: 'medium' };

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri('tasktimer_test'));
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

const compter = () => Task.countDocuments();

// Crée une tâche de référence avec les données valides du contrat (priorité texte).
async function creerReference(surcharge = {}) {
  const res = await request(app).post('/api/tasks').send({ title: 'Référence', priority: 'medium', ...surcharge });
  return res.body;
}

describe('Création — POST /api/tasks', () => {
  test('TC-09 — création nominale avec la priorité du contrat', async () => {
    const res = await request(app).post('/api/tasks').send(J1);
    assert.equal(res.status, 201, `attendu 201, obtenu ${res.status} — ${JSON.stringify(res.body)}`);
    assert.ok(res.body._id, 'la réponse doit contenir _id');
    assert.equal(res.body.priority, 'medium', 'la priorité doit être restituée telle quelle');
    assert.equal(await compter(), 1, 'exactement 1 document en base');
  });

  test('TC-10 — un corps absent est refusé (400) sans écriture', async () => {
    const res = await request(app).post('/api/tasks').send();
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    assert.ok(res.body.error, 'la réponse doit contenir error');
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
  });

  test('TC-20 — un titre composé d’espaces est refusé (400)', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ', priority: 'medium' });
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
  });

  test('TC-11 — une priorité hors liste est refusée (400)', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'T', priority: 999 });
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
  });

  test('TC-19 — createdAt fourni par le client est ignoré', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Date client', priority: 'medium', createdAt: '2000-01-01' });
    assert.equal(res.status, 201);
    const lue = await request(app).get('/api/tasks');
    const doc = lue.body.find((t) => t._id === res.body._id);
    assert.ok(doc, 'la tâche créée doit être listée');
    assert.notEqual(
      new Date(doc.createdAt).getFullYear(),
      2000,
      'la date du serveur doit primer sur createdAt envoyé par le client'
    );
  });
});

describe('Lecture — GET /api/tasks', () => {
  test('TC-18 — la liste renvoie exactement les tâches existantes', async () => {
    const attendus = [];
    for (const titre of ['A', 'B', 'C']) {
      const cree = await creerReference({ title: titre });
      attendus.push(cree._id);
    }
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 3, '3 tâches attendues');
    assert.deepEqual(
      res.body.map((t) => t._id).sort(),
      attendus.sort(),
      'les _id renvoyés doivent être exactement ceux créés (ordre indifférent)'
    );
  });
});

describe('Modification — PUT /api/tasks/:id', () => {
  test('TC-12 — mise à jour valide : titre modifié, createdAt stable, updatedAt actualisé', async () => {
    const cree = await creerReference({ title: 'Acheter du pain' });
    const avant = await Task.findById(cree._id).lean();
    await new Promise((r) => setTimeout(r, 15));

    const res = await request(app)
      .put(`/api/tasks/${cree._id}`)
      .send({ title: 'Acheter du lait', priority: 'high' });
    assert.equal(res.status, 200, `attendu 200, obtenu ${res.status}`);

    const apres = await Task.findById(cree._id).lean();
    assert.equal(apres.title, 'Acheter du lait', 'le titre doit être modifié');
    assert.equal(
      new Date(apres.createdAt).getTime(),
      new Date(avant.createdAt).getTime(),
      'createdAt ne doit pas changer'
    );
    assert.ok(
      new Date(apres.updatedAt).getTime() > new Date(avant.updatedAt).getTime(),
      'updatedAt doit être postérieur à la création'
    );
  });

  test('TC-13 — un titre vide est refusé (400) et le document reste intact', async () => {
    const cree = await creerReference({ title: 'Intact' });
    const res = await request(app).put(`/api/tasks/${cree._id}`).send({ title: '', priority: 'medium' });
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    const apres = await Task.findById(cree._id).lean();
    assert.equal(apres.title, 'Intact', 'le titre ne doit pas être écrasé');
  });

  test('TC-14 — un id valide mais inconnu renvoie 404', async () => {
    const res = await request(app).put(`/api/tasks/${ID_INCONNU}`).send({ title: 'T', priority: 'medium' });
    assert.equal(res.status, 404, `attendu 404, obtenu ${res.status}`);
  });

  test('TC-21 — un id mal formé renvoie 400 en JSON', async () => {
    const res = await request(app).put('/api/tasks/abc').send({ title: 'T', priority: 'medium' });
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    assert.ok(res.body.error, 'la réponse doit contenir error');
    assert.match(res.headers['content-type'] ?? '', /json/, 'réponse JSON attendue');
  });
});

describe('Suppression — DELETE /api/tasks/:id', () => {
  test('TC-15 — suppression d’une tâche connue : 204, plus aucun document', async () => {
    const cree = await creerReference();
    const res = await request(app).delete(`/api/tasks/${cree._id}`);
    assert.equal(res.status, 204, `attendu 204, obtenu ${res.status}`);
    assert.equal(await compter(), 0, 'la tâche doit être supprimée');
  });

  test('TC-33 — suppression d’un id inconnu : 404 et aucune suppression', async () => {
    await creerReference();
    const avant = await compter();
    const res = await request(app).delete(`/api/tasks/${ID_INCONNU}`);
    assert.equal(res.status, 404, `attendu 404, obtenu ${res.status}`);
    assert.equal(await compter(), avant, 'aucun document ne doit être supprimé');
  });

  test('TC-14b — suppression d’un id mal formé : 400', async () => {
    const res = await request(app).delete('/api/tasks/abc');
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
  });

  test('TC-34 — une erreur de suppression renvoie 500, pas un faux succès', async (t) => {
    const cree = await creerReference({ title: 'Panne' });
    // Panne simulée de la couche d’accès : la seule façon de forcer le chemin d’erreur.
    t.mock.method(Task, 'findByIdAndDelete', async () => {
      throw new Error('panne simulée');
    });
    const res = await request(app).delete(`/api/tasks/${cree._id}`);
    assert.equal(res.status, 500, `attendu 500, obtenu ${res.status} — succès mensonger`);
    assert.ok(res.body.error, 'la réponse doit contenir error');
    assert.equal(await compter(), 1, 'la tâche doit toujours exister : rien n’a été supprimé');
  });
});

describe('Erreurs et robustesse', () => {
  test('TC-16 — un JSON tronqué renvoie 400 en JSON sans écriture', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('content-type', 'application/json')
      .send('{"title":');
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status} — ${JSON.stringify(res.body)}`);
    assert.ok(res.body.error, 'la réponse doit contenir error');
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
  });

  test('TC-17 — une route inconnue renvoie 404 en JSON', async () => {
    const res = await request(app).get('/api/route-inconnue');
    assert.equal(res.status, 404, `attendu 404, obtenu ${res.status}`);
    assert.match(res.headers['content-type'] ?? '', /json/, 'réponse JSON attendue, pas du HTML');
    assert.ok(res.body.error, 'la réponse doit contenir error');
  });

  test('TC-32 — un corps de 200 ko est refusé sans tuer le processus', async () => {
    const gros = JSON.stringify({ title: 'Gros', priority: 'medium', description: 'x'.repeat(200_000) });
    const res = await request(app).post('/api/tasks').set('content-type', 'application/json').send(gros);
    assert.ok([413, 400].includes(res.status), `attendu 413 ou 400, obtenu ${res.status}`);
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
    const vivant = await request(app).get('/api/tasks');
    assert.equal(vivant.status, 200, 'le serveur doit rester disponible après le refus');
  });
});

describe('Sécurité — entrées hostiles', () => {
  test('TC-30 — injection NoSQL dans title : 400 et aucune écriture', async () => {
    // priorité valide du contrat : seule l’injection dans title est testée
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: { $ne: null }, priority: 'medium' });
    assert.equal(res.status, 400, `attendu 400, obtenu ${res.status}`);
    assert.equal(await compter(), 0, 'aucune tâche ne doit être créée');
  });

  test('TC-31 — un titre HTML est stocké tel quel, sans interprétation côté API', async () => {
    const titre = '<script>alert(1)</script>';
    const res = await request(app).post('/api/tasks').send({ title: titre, priority: 'medium' });
    assert.equal(res.status, 201, `attendu 201, obtenu ${res.status}`);
    const lue = await request(app).get('/api/tasks');
    assert.equal(lue.body[0].title, titre, 'le titre doit être conservé à l’identique (échappement à l’affichage)');
  });
});
