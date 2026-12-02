// Sonde de vérification de l'API TaskTimer sur une base isolée.
// Usage : node scripts/probe-api.mjs   (depuis backend/)
// Aucune donnée réelle n'est touchée : la base est créée en mémoire puis détruite.
//
// La priorité texte ("low"/"medium"/"high") étant convertie en Number par le modèle,
// les cas sont rejoués deux fois : avec la priorité du contrat (texte) puis avec une
// priorité numérique, afin d'isoler les autres défauts.

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/server.js';
import Task from '../src/models/task.js';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('tasktimer_test');
await mongoose.connect(uri);

const server = app.listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

console.log(`Node ${process.version} | mongoose ${mongoose.version}`);
console.log(`base isolée : ${uri}`);
console.log('');

async function call(label, method, path, body) {
  const init = { method, headers: { 'content-type': 'application/json' } };
  if (body !== undefined) init.body = typeof body === 'string' ? body : JSON.stringify(body);
  const res = await fetch(base + path, init);
  const text = await res.text();
  const count = await Task.countDocuments();
  console.log(`${label} | ${method} ${path} -> ${res.status} | ${text || '(corps vide)'} | docs=${count}`);
  return { status: res.status, text };
}

// --- Création ---
await Task.deleteMany({});
await call('P-03 POST sans corps', 'POST', '/api/tasks', undefined);

await Task.deleteMany({});
await call('B-02 POST titre vide, priorité texte', 'POST', '/api/tasks', { title: '', priority: 'medium' });

await Task.deleteMany({});
await call('B-01 POST valide, priorité texte', 'POST', '/api/tasks', { title: 'Acheter du pain', priority: 'medium' });

await Task.deleteMany({});
const valid = await call('POST valide, priorité numérique', 'POST', '/api/tasks', { title: 'Pommes', priority: 2 });

await Task.deleteMany({});
await call('B-15 POST titre numérique (isolement)', 'POST', '/api/tasks', { title: 12345, priority: 2 });

await Task.deleteMany({});
await call('B-03 POST priorité 999', 'POST', '/api/tasks', { title: 'Priorité illégale', priority: 999 });

await Task.deleteMany({});
await call('B-04 POST createdAt client', 'POST', '/api/tasks', { title: 'Date client', priority: 2, createdAt: '2000-01-01' });

await Task.deleteMany({});
await call('B-13 JSON mal formé', 'POST', '/api/tasks', '{"title":');

// --- Modification ---
await Task.deleteMany({});
const ref = await call('création de référence', 'POST', '/api/tasks', { title: 'Acheter du pain', priority: 2 });
const id = ref.status === 201 ? JSON.parse(ref.text)._id : '0123456789abcdef01234567';
console.log(`  id de référence : ${id}`);

await call('B-07 PUT valide, priorité texte', 'PUT', `/api/tasks/${id}`, { title: 'Acheter du lait', priority: 'high' });
await call('PUT valide, priorité numérique', 'PUT', `/api/tasks/${id}`, { title: 'Acheter du lait', priority: 3 });
await call('B-05/B-06 relecture après PUT', 'GET', '/api/tasks');

await call('B-08 PUT titre vide', 'PUT', `/api/tasks/${id}`, { title: '', priority: 3 });
await call('B-09 PUT id inconnu (priorité numérique)', 'PUT', '/api/tasks/0123456789abcdef01234567', { title: 'T', priority: 2 });

// --- Suppression ---
await call('B-11 DELETE id inconnu', 'DELETE', '/api/tasks/0123456789abcdef01234567');
const before = await Task.countDocuments();
await call('DELETE existant', 'DELETE', `/api/tasks/${id}`);
console.log(`  documents avant/après suppression : ${before} / ${await Task.countDocuments()}`);

// --- Hors contrat ---
await call('B-14 route inconnue', 'GET', '/api/inconnue');
await call('B-17 GET /:id valide', 'GET', `/api/tasks/0123456789abcdef01234567`);

server.close();
await mongoose.disconnect();
await mongod.stop();
console.log('');
console.log('base isolée arrêtée');
