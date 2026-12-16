// Tests end-to-end TaskTimer — TC-22 à TC-27, TC-35 et TC-36 (cf. rapport §5.5 et §6.5).
// Exécution : node tests/e2e/e2e.mjs   (depuis backend/)
// Préconditions : pile démarrée comme au §2.2 — base sur 27017, API sur 3000, interface Vite sur 5173.
// Navigateur : Chrome installé sur le poste, piloté par playwright-core (aucun téléchargement).
// Les tâches créées par le test sont supprimées à la fin ; les données existantes ne sont pas modifiées.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:5173';
const API = 'http://127.0.0.1:3000/api/tasks';
const CAPTURES = process.env.E2E_CAPTURES
  ? path.resolve(process.env.E2E_CAPTURES)
  : path.resolve(import.meta.dirname, '../../../../doc/e2e');
const PREFIXE = 'E2E ';

fs.mkdirSync(CAPTURES, { recursive: true });

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const lire = async () => (await fetch(API)).json();
const creer = (titre) =>
  fetch(API, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: titre, priority: 'medium' }),
  });
const supprimer = (id) => fetch(`${API}/${id}`, { method: 'DELETE' });

const resultats = [];
function verifier(id, intitule, ok, detail) {
  resultats.push({ id, intitule, ok, detail });
  console.log(`${ok ? 'OK   ' : 'ÉCHEC'} ${id} — ${intitule} :: ${detail}`);
}

// Disponibilité de la pile avant de lancer le navigateur.
for (const url of [BASE, `${API}`]) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
  } catch (e) {
    console.error(`Pile indisponible (${url}) : ${e.message}. Démarrer base, API et interface (§2.2).`);
    process.exit(2);
  }
}

async function nettoyer() {
  const docs = await lire();
  for (const doc of docs) {
    if (/^E2E |^\[E2E\]/.test(doc.title ?? '')) await supprimer(doc._id);
  }
}
await nettoyer();

const navigateur = await chromium.launch({ channel: 'chrome', headless: true });
const page = await navigateur.newPage({ viewport: { width: 1100, height: 800 } });
const ouvrirListe = async () => {
  await page.getByRole('button', { name: 'Afficher les tâches' }).click();
  await pause(600);
};

try {
  // --- TC-22 : la liste doit s'afficher sans clic ---
  await creer(`${PREFIXE}liste`); // au moins un document pour prouver l'affichage sans clic
  const docs0 = await lire();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await pause(800);
  const lignesSansClic = await page.locator('.item').count();
  await page.screenshot({ path: path.join(CAPTURES, 'TC-22_liste_sans_clic.png') });
  verifier(
    'TC-22',
    'liste affichée au chargement, sans clic',
    docs0.length > 0 && lignesSansClic === docs0.length,
    `${lignesSansClic} ligne(s) affichée(s) pour ${docs0.length} document(s) en base`
  );

  // --- TC-23 : création par l'interface, persistante après rechargement ---
  await ouvrirListe();
  const avantCreation = (await lire()).length;
  const lignesAvant = await page.locator('.item').count();
  await page.getByPlaceholder('Titre…').fill(`${PREFIXE}lait`);
  await page.getByRole('button', { name: '+ Ajouter une tâche', exact: true }).click();
  await pause(800);
  const ligneOptimiste = await page.locator('.item').filter({ hasText: `${PREFIXE}lait` }).count();
  const apresCreation = (await lire()).length;
  await page.screenshot({ path: path.join(CAPTURES, 'TC-23_tache_fantome.png') });
  await page.reload({ waitUntil: 'networkidle' });
  await pause(500);
  await ouvrirListe();
  const apresF5 = await page.locator('.item').filter({ hasText: `${PREFIXE}lait` }).count();
  verifier(
    'TC-23',
    'création visible, persistée en base et après F5',
    ligneOptimiste > 0 && apresCreation === avantCreation + 1 && apresF5 > 0,
    `ligne affichée ${ligneOptimiste}, documents ${avantCreation}→${apresCreation}, après F5 ${apresF5} (lignes UI avant ${lignesAvant})`
  );

  // --- TC-24 : titre vide refusé avec message visible ---
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await ouvrirListe();
  const lignesAvantVide = await page.locator('.item').count();
  const docsAvantVide = (await lire()).length;
  await page.getByPlaceholder('Titre…').fill('');
  await page.getByRole('button', { name: '+ Ajouter une tâche', exact: true }).click();
  await pause(800);
  const erreurVisible = await page.locator('#errors').isVisible().catch(() => false);
  const lignesApresVide = await page.locator('.item').count();
  const docsApresVide = (await lire()).length;
  await page.screenshot({ path: path.join(CAPTURES, 'TC-24_titre_vide.png') });
  verifier(
    'TC-24',
    'titre vide : message d’erreur, aucune ligne, aucun document',
    erreurVisible && lignesApresVide === lignesAvantVide && docsApresVide === docsAvantVide,
    `erreur visible ${erreurVisible}, lignes ${lignesAvantVide}→${lignesApresVide}, documents ${docsAvantVide}→${docsApresVide}`
  );

  // --- TC-25 : modification persistante ---
  const creeModif = await (await creer(`${PREFIXE}à modifier`)).json();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await ouvrirListe();
  const rangModif = await page
    .locator('.item .title')
    .evaluateAll((els, t) => els.findIndex((e) => e.textContent.includes(t)), `${PREFIXE}à modifier`);
  const ligneModif = page.locator('.item').nth(rangModif);
  await ligneModif.getByRole('button', { name: 'Modifier' }).click();
  await pause(300);
  await ligneModif.locator('input').first().fill('[E2E] modifié');
  await ligneModif.getByRole('button', { name: 'Enregistrer' }).click();
  await pause(800);
  let docsModif = await lire();
  const enBase = docsModif.find((d) => d._id === creeModif._id);
  await page.reload({ waitUntil: 'networkidle' });
  await ouvrirListe();
  const apresF5Modif = await page.locator('.item').filter({ hasText: '[E2E] modifié' }).count();
  verifier(
    'TC-25',
    'modification enregistrée en base et affichée après F5',
    enBase?.title === '[E2E] modifié' && apresF5Modif > 0,
    `titre en base « ${enBase?.title} », ligne après F5 ${apresF5Modif}`
  );

  // --- TC-26 : suppression persistante ---
  await creer(`${PREFIXE}à supprimer`);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await ouvrirListe();
  const ligneSupp = page.locator('.item').filter({ hasText: `${PREFIXE}à supprimer` }).first();
  await ligneSupp.getByRole('button', { name: 'Supprimer' }).click();
  await pause(800);
  const encoreEnBase = (await lire()).some((d) => d.title === `${PREFIXE}à supprimer`);
  await page.reload({ waitUntil: 'networkidle' });
  await ouvrirListe();
  const ligneRestante = await page.locator('.item').filter({ hasText: `${PREFIXE}à supprimer` }).count();
  verifier(
    'TC-26',
    'suppression effective en base et après F5',
    encoreEnBase === false && ligneRestante === 0,
    `document encore en base ${encoreEnBase}, ligne après F5 ${ligneRestante}`
  );

  // --- TC-27 : charte graphique mesurée ---
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await ouvrirListe();
  await page.mouse.move(0, 0); // sortir le curseur : mesurer l'état normal, pas le survol
  await pause(150);
  const mesures = await page.evaluate(() => {
    const conteneur = getComputedStyle(document.querySelector('.container'));
    const bouton = getComputedStyle(document.querySelector('.btn-primary'));
    const libelles = [...document.querySelectorAll('button')].map((b) => b.textContent.trim());
    return {
      police: conteneur.fontFamily,
      taille: conteneur.fontSize,
      fondBouton: bouton.backgroundColor,
      libelles,
    };
  });
  await page.screenshot({ path: path.join(CAPTURES, 'TC-27_styles.png') });
  const fondConforme = mesures.fondBouton === 'rgb(0, 123, 255)';
  const policeConforme = /Arial|Roboto/i.test(mesures.police) && mesures.taille === '14px';
  verifier(
    'TC-27',
    'charte : famille Arial/Roboto 14 px, bouton #007BFF',
    fondConforme && policeConforme,
    `police ${mesures.police} ${mesures.taille}, fond bouton ${mesures.fondBouton}, libellés ${JSON.stringify(mesures.libelles)}`
  );
  // --- TC-35 : une erreur de chargement ne doit pas devenir la liste ---
  await creer(`${PREFIXE}chargement`);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await ouvrirListe(); // chargement réussi : la liste est peuplée
  const lignesChargees = await page.locator('.item').count();
  await page.route(/\/api\/tasks$/, (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'base indisponible' }),
        })
      : route.continue()
  );
  await ouvrirListe(); // chargement en erreur (500)
  const lignesApresErreur = await page.locator('.item').count();
  const erreurChargee = await page.locator('#errors').isVisible().catch(() => false);
  await page.screenshot({ path: path.join(CAPTURES, 'TC-35_erreur_chargement.png') });
  await page.unroute(/\/api\/tasks$/);
  verifier(
    'TC-35',
    'erreur de chargement : message visible, liste conservée',
    lignesChargees > 0 && lignesApresErreur === lignesChargees && erreurChargee,
    `lignes ${lignesChargees}→${lignesApresErreur}, message d’erreur visible ${erreurChargee}`
  );

  // --- TC-36 : le message d’erreur doit disparaître après une action réussie ---
  await page.route(/\/api\/tasks$/, (route) =>
    route.request().method() === 'GET' ? route.abort('failed') : route.continue()
  );
  await page.getByRole('button', { name: 'Afficher les tâches' }).click(); // échec réseau simulé
  await pause(600);
  const erreurReseau = await page.locator('#errors').isVisible().catch(() => false);
  const texteErreur = await page.locator('#errors').innerText().catch(() => '');
  await page.unroute(/\/api\/tasks$/);
  await ouvrirListe(); // chargement réussi
  const erreurApresSucces = await page.locator('#errors').isVisible().catch(() => false);
  await page.screenshot({ path: path.join(CAPTURES, 'TC-36_erreur_persistante.png') });
  verifier(
    'TC-36',
    'message d’erreur effacé après un chargement réussi',
    erreurReseau && !erreurApresSucces,
    `message après échec « ${texteErreur.trim()} », encore visible après succès ${erreurApresSucces}`
  );
} finally {
  await page.close();
  await navigateur.close();
  await nettoyer();
}

const reussis = resultats.filter((r) => r.ok).length;
console.log('');
console.log(`E2E : ${reussis}/${resultats.length} réussi(s) — captures dans ${CAPTURES}`);
process.exit(reussis === resultats.length ? 0 : 1);
