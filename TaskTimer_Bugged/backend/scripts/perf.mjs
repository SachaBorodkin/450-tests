// Mesure de performance TaskTimer — TC-28 (lecture) et TC-29 (écriture), cf. rapport §6.6.
// Exécution : node scripts/perf.mjs   (depuis backend/)
// Protocole figé avant la mesure : 200 requêtes, 10 requêtes simultanées,
// p95 < 200 ms en lecture, p95 < 300 ms en écriture, taux d'erreur nul exigé.
// Les latences sont mesurées requête par requête (fetch natif) : p50/p95/p99 exacts.
// Base mémoire jetable : aucune donnée réelle n'est touchée.

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/server.js';
import Task from '../src/models/task.js';

const N = 200;
const CONCURRENCE = 10;
const SEUIL_LECTURE = 200;
const SEUIL_ECRITURE = 300;

const mongod = await MongoMemoryServer.create();
await mongoose.connect(mongod.getUri('tasktimer_perf'));

const server = app.listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

console.log(`Node ${process.version} | mongoose ${mongoose.version}`);
console.log(`protocole : ${N} requêtes, ${CONCURRENCE} simultanées | seuil p95 < ${SEUIL_LECTURE} ms (GET) / < ${SEUIL_ECRITURE} ms (POST)`);
console.log('');

function percentile(valeurs, p) {
  const triees = [...valeurs].sort((a, b) => a - b);
  const rang = Math.min(triees.length - 1, Math.ceil((p / 100) * triees.length) - 1);
  return Math.round(triees[rang] * 10) / 10;
}

async function charge(method, chemin, corps) {
  const latences = [];
  let non2xx = 0;
  let suivante = 0;
  async function ouvrier() {
    while (suivante < N) {
      const i = suivante++;
      const t0 = performance.now();
      const res = await fetch(base + chemin, {
        method,
        headers: { 'content-type': 'application/json' },
        body: corps ? corps(i) : undefined,
      });
      await res.text();
      latences.push(performance.now() - t0);
      if (res.status >= 300) non2xx += 1;
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCE }, ouvrier));
  return { latences, non2xx };
}

function resume(nom, { latences, non2xx }, seuil) {
  const p50 = percentile(latences, 50);
  const p95 = percentile(latences, 95);
  const p99 = percentile(latences, 99);
  const ok = p95 < seuil && non2xx === 0;
  console.log(
    `${ok ? 'OK   ' : 'ÉCHEC'} ${nom} : ${latences.length} req, p50 ${p50} ms, p95 ${p95} ms, ` +
      `p99 ${p99} ms, non-2xx ${non2xx} (seuil p95 ${seuil} ms)`
  );
  return ok;
}

// --- TC-28 : lecture d'une liste de 100 tâches ---
await Task.deleteMany({});
await Task.insertMany(
  Array.from({ length: 100 }, (_, i) => ({ title: `Tâche ${i + 1}`, priority: ['low', 'medium', 'high'][i % 3], description: '' }))
);
console.log(`jeu de données : ${await Task.countDocuments()} tâches en base`);
const okLecture = resume('TC-28 GET /api/tasks (100 tâches)', await charge('GET', '/api/tasks'), SEUIL_LECTURE);

// --- TC-29 : 200 créations valides, corps uniques ---
await Task.deleteMany({});
const okEcriture = resume(
  'TC-29 POST /api/tasks (200 créations)',
  await charge('POST', '/api/tasks', (i) => JSON.stringify({ title: `Perf ${i}`, priority: 'medium' })),
  SEUIL_ECRITURE
);
const crees = await Task.countDocuments();
const okCompte = crees === N;
console.log(`${okCompte ? 'OK   ' : 'ÉCHEC'} base après écriture : ${crees} / ${N} documents`);
console.log('');
console.log(`TC-28 ${okLecture ? 'réussi' : 'échoué'} | TC-29 ${okEcriture && okCompte ? 'réussi' : 'échoué'}`);

server.close();
await mongoose.disconnect();
await mongod.stop();
process.exit(okLecture && okEcriture && okCompte ? 0 : 1);
