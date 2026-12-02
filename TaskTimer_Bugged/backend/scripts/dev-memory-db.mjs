// Base MongoDB en mémoire pour les démonstrations locales (port 27017).
// Usage : node scripts/dev-memory-db.mjs   (depuis backend/, dans un terminal dédié)
// Le backend se connecte ensuite normalement via MONGODB_URI (127.0.0.1:27017/tasktimer).
// Aucune donnée n'est écrite sur le disque : la base disparaît à l'arrêt (Ctrl+C).

import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create({
  instance: { port: 27017, dbName: 'tasktimer' }
});

console.log(`[MongoDB mémoire] prêt sur ${mongod.getUri('tasktimer')}`);
console.log('[MongoDB mémoire] Ctrl+C pour arrêter et tout effacer');

const stop = async () => {
  await mongod.stop();
  console.log('[MongoDB mémoire] arrêté, données effacées');
  process.exit(0);
};

process.on('SIGINT', stop);
process.on('SIGTERM', stop);

await new Promise(() => {});
