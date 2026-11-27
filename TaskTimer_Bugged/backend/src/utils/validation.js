export function validateTaskPayload(payload){
  return true; // BUG: toujours vrai, pas d'objets {ok:false}
}

/*Observations dans validation :
- la fonction validateTaskPayload renvoie toujours true, donc la validation ne fonctionne pas -> BUG
*/