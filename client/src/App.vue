<script setup>
import { ref, onMounted } from 'vue'

const API_URL = '/api/notes'

const notes = ref([])
const loading = ref(false)
const saving = ref(false)
const editingNote = ref(null)
const form = ref({ title: '', content: '' })
const showForm = ref(false)

async function fetchNotes() {
  loading.value = true
  try {
    const res = await fetch(API_URL)
    notes.value = await res.json()
  } finally {
    loading.value = false
  }
}

async function createNote() {
  saving.value = true
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
    const newNote = await res.json()
    notes.value.unshift(newNote)
    closeForm()
  } finally {
    saving.value = false
  }
}

async function updateNote() {
  if (!editingNote.value) return
  saving.value = true
  try {
    const res = await fetch(`${API_URL}/${editingNote.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
    const updated = await res.json()
    const idx = notes.value.findIndex(n => n.id === updated.id)
    if (idx !== -1) notes.value[idx] = updated
    closeForm()
  } finally {
    saving.value = false
  }
}

async function deleteNote(id) {
  loading.value = true
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    notes.value = notes.value.filter(n => n.id !== id)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingNote.value = null
  form.value = { title: '', content: '' }
  showForm.value = true
}

function openEdit(note) {
  editingNote.value = note
  form.value = { title: note.title, content: note.content }
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingNote.value = null
  form.value = { title: '', content: '' }
}

function submit() {
  if (editingNote.value) {
    updateNote()
  } else {
    createNote()
  }
}

onMounted(fetchNotes)
</script>

<template>
  <div class="container">
    <header>
      <h1>Notes</h1>
      <button @click="openCreate" :disabled="loading" class="btn-primary">
        + New Note
      </button>
    </header>

    <div v-if="loading && !notes.length" class="loading">Loading...</div>

    <div v-else-if="!notes.length" class="empty">No notes yet</div>

    <div v-else class="notes-grid">
      <div v-for="note in notes" :key="note.id" class="note-card">
        <h3>{{ note.title || 'Untitled' }}</h3>
        <p>{{ note.content }}</p>
        <div class="actions">
          <button @click="openEdit(note)" :disabled="loading">Edit</button>
          <button @click="deleteNote(note.id)" :disabled="loading" class="btn-danger">
            Delete
          </button>
        </div>
      </div>
    </div>

    <div v-if="showForm" class="modal-overlay" @click.self="closeForm">
      <div class="modal">
        <h2>{{ editingNote ? 'Edit Note' : 'New Note' }}</h2>
        <form @submit.prevent="submit">
          <input
            v-model="form.title"
            placeholder="Title"
            :disabled="saving"
          />
          <textarea
            v-model="form.content"
            placeholder="Content"
            rows="5"
            :disabled="saving"
          ></textarea>
          <div class="modal-actions">
            <button type="button" @click="closeForm" :disabled="saving">
              Cancel
            </button>
            <button type="submit" :disabled="saving" class="btn-primary">
              {{ saving ? 'Saving...' : (editingNote ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  min-height: 100vh;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

h1 {
  color: #333;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  background: #e0e0e0;
  transition: background 0.2s;
}

button:hover:not(:disabled) {
  background: #d0d0d0;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #4a90d9;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #3a7bc8;
}

.btn-danger {
  background: #d94a4a;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c83a3a;
}

.loading, .empty {
  text-align: center;
  padding: 40px;
  color: #666;
}

.notes-grid {
  display: grid;
  gap: 16px;
}

.note-card {
  background: white;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.note-card h3 {
  margin-bottom: 8px;
  color: #333;
}

.note-card p {
  color: #666;
  margin-bottom: 12px;
  white-space: pre-wrap;
}

.actions {
  display: flex;
  gap: 8px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
}

.modal h2 {
  margin-bottom: 16px;
}

.modal input, .modal textarea {
  width: 100%;
  padding: 10px;
  margin-bottom: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.modal input:focus, .modal textarea:focus {
  outline: none;
  border-color: #4a90d9;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
