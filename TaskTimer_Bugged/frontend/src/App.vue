<template>
  <main class="container">
    <header class="header"><h1>TaskTimer</h1></header>
    <div class="toolbar">
      <button class="btn-primary" @click="loadTasks">Afficher les tâches</button>
      <div v-if="error && errorZone === 'load'" id="errors" class="error">Erreur : {{ error }}</div>
    </div>
    <section class="card">
      <h2>Nouvelle tâche</h2>
      <div class="form-row">
        <input v-model="form.title" placeholder="Titre…" />
        <select v-model="form.priority">
          <option value="low">Faible</option>
          <option value="medium">Moyenne</option>
          <option value="high">Élevée</option>
        </select>
      </div>
      <div class="form-row">
        <textarea v-model="form.description" placeholder="Description…" rows="2" style="width:100%"></textarea>
      </div>
      <button class="btn-primary" @click="createTask">+ Ajouter une tâche</button>
      <div v-if="error && errorZone === 'create'" id="errors" class="error">Erreur : {{ error }}</div>
    </section>
    <section class="list">
      <h2>Tâches</h2>
      <ul v-if="tasks.length">
        <li v-for="t in tasks" :key="t._id" class="item">
          <template v-if="editId === t._id">
            <div class="form-row">
              <input v-model="edit.title" />
              <select v-model="edit.priority">
                <option value="low">Faible</option>
                <option value="medium">Moyenne</option>
                <option value="high">Élevée</option>
              </select>
            </div>
            <div class="form-row">
              <textarea v-model="edit.description" rows="2" style="width:100%"></textarea>
            </div>
            <div class="actions">
              <button class="btn-primary" @click="saveEdit">Enregistrer</button>
              <button class="btn-secondary" @click="cancelEdit">Annuler</button>
            </div>
            <div v-if="error && errorZone === 'edit' && errorId === t._id" id="errors" class="error">Erreur : {{ error }}</div>
          </template>
          <template v-else>
            <div>
              <span class="title">{{ t.title }} <small>[{{ priorityLabel(t.priority) }}]</small></span>
              <p v-if="t.description" class="desc">{{ t.description }}</p>
            </div>
            <div class="actions">
              <button class="btn-primary" @click="startEdit(t)">Modifier</button>
              <button class="btn-danger" @click="deleteTask(t)">Supprimer</button>
            </div>
            <div v-if="error && errorZone === 'delete' && errorId === t._id" id="errors" class="error">Erreur : {{ error }}</div>
          </template>
        </li>
      </ul>
      <p v-else class="empty">Aucune tâche pour le moment.</p>
    </section>
  </main>
</template>
<script setup>
import { ref, onMounted } from 'vue'
const API = '/api/tasks'
const tasks = ref([])
const error = ref('')
const errorZone = ref('')
const errorId = ref(null)
const form = ref({ title:'', priority:'medium', description:'' })
const editId = ref(null)
const edit = ref({ title:'', priority:'medium', description:'' })
const LIBELLES = { low: 'Faible', medium: 'Moyenne', high: 'Élevée' }
const priorityLabel = (p) => LIBELLES[p] ?? p

function showError(zone, message, id = null) { error.value = message; errorZone.value = zone; errorId.value = id }
function clearError() { error.value = ''; errorZone.value = ''; errorId.value = null }

async function loadTasks(){
  try {
    const res = await fetch(API)
    if (!res.ok) { showError('load', `chargement impossible (HTTP ${res.status})`); return }
    const data = await res.json()
    if (!Array.isArray(data)) { showError('load', 'réponse invalide du serveur'); return }
    tasks.value = data
    clearError()
  } catch (e) { showError('load', 'serveur injoignable') }
}

async function createTask(){
  if (!form.value.title.trim()) { showError('create', 'le titre est obligatoire.'); return }
  try {
    const res = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form.value) })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      showError('create', data.error || `création refusée (HTTP ${res.status})`)
      return
    }
    form.value = { title:'', priority:'medium', description:'' }
    await loadTasks()
  } catch (e) { showError('create', 'serveur injoignable') }
}

function startEdit(t){ clearError(); editId.value = t._id; edit.value = { title: t.title, priority: t.priority, description: t.description || '' } }
function cancelEdit(){ editId.value = null; edit.value = { title:'', priority:'medium', description:'' } }

async function saveEdit(){
  if (!edit.value.title.trim()) { showError('edit', 'le titre est obligatoire.', editId.value); return }
  try {
    const res = await fetch(`${API}/${editId.value}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(edit.value) })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      showError('edit', data.error || `modification refusée (HTTP ${res.status})`, editId.value)
      return
    }
    editId.value = null
    await loadTasks()
  } catch (e) { showError('edit', 'serveur injoignable', editId.value) }
}

async function deleteTask(t){
  try {
    const res = await fetch(`${API}/${t._id}`, { method:'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      showError('delete', data.error || `suppression refusée (HTTP ${res.status})`, t._id)
      return
    }
    await loadTasks()
  } catch (e) { showError('delete', 'serveur injoignable', t._id) }
}

onMounted(loadTasks)
</script>
<style>
:root { --blue:#007BFF; --blue-hover:#0056b3; --danger:#dc3545; --muted:#6c757d; --bg:#f8fafc; --border:#dee2e6; --error:#c1121f; --error-bg:#ffeef0; }
*{ box-sizing:border-box }
body{ margin:0; background:var(--bg); font-family: Arial, Roboto, sans-serif; font-size:14px; }
button, input, select, textarea{ font-family: inherit; font-size: inherit; }
.container{ max-width:900px; margin:0 auto; padding:24px; font-family: Arial, Roboto, sans-serif; font-size:14px; color:#212529 }
.header{ background:var(--blue); color:#fff; padding:16px; border-radius:12px; margin-bottom:16px }
.card{ background:#fff; border:1px solid var(--border); border-radius:12px; padding:16px; margin:16px 0 }
.toolbar{ margin:8px 0 16px }
.form-row{ display:flex; gap:12px; align-items:center; margin-bottom:8px; width:100% }
.form-row input, .form-row select, .form-row textarea{ padding:10px 12px; border:1px solid var(--border); border-radius:8px; width:100% }
.btn-primary{ background:#007BFF; color:#fff; border:0; border-radius:8px; padding:10px 14px; cursor:pointer }
.btn-primary:hover{ background:#0056b3 }
.btn-secondary{ background:#e9ecef; color:#212529; border:1px solid var(--border); border-radius:8px; padding:8px 12px; cursor:pointer }
.btn-danger{ background:transparent; color:var(--danger); border:1px solid var(--danger); border-radius:8px; padding:8px 12px; cursor:pointer }
.error{ color:#c1121f; background:#ffeef0; border-radius:8px; padding:8px 12px; margin-top:8px }
.list{ background:#fff; color:#000; border-radius:12px; padding:16px }
.list .item{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; background:#fff; color:#000; border:1px solid var(--border); border-radius:10px; padding:10px 12px; margin-bottom:10px }
.list .item .error{ flex-basis:100% }
.title{ font-weight:600 } .actions{ display:flex; gap:8px } .empty{ color:var(--muted); font-style:italic }
.desc { margin: 6px 0 0; color:#495057; font-size: 0.95em; }
</style>
