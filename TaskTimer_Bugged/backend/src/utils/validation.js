const PRIORITES = ['low', 'medium', 'high'];

export function validateTaskPayload(payload) {
  const data = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
  const errors = [];
  if (typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push({ field: 'title', message: 'title est requis : texte non vide attendu' });
  }
  if (typeof data.priority !== 'string' || !PRIORITES.includes(data.priority)) {
    errors.push({ field: 'priority', message: 'priority doit valoir low, medium ou high' });
  }
  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push({ field: 'description', message: 'description doit être une chaîne de caractères' });
  }
  return { ok: errors.length === 0, errors };
}
