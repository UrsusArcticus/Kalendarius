<template>
  <form class="mt-4 grid max-w-xl grid-cols-1 gap-4" @submit.prevent="submit">
    <label class="grid gap-1">
      <span>Title</span>
      <input v-model.trim="title" class="textbox" type="text" required>
    </label>
    <label class="grid gap-1">
      <span>Datetime</span>
      <input v-model="datetime" class="textbox" type="datetime-local" required>
    </label>
    <label class="grid gap-1">
      <span>Duration</span>
      <input v-model.number="duration" class="textbox" type="number" step="any" required>
    </label>
    <label class="grid gap-1">
      <span>Info</span>
      <textarea v-model.trim="info" class="textbox" rows="3"></textarea>
    </label>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <div class="flex gap-2">
      <button class="btn" type="submit" :disabled="isSaving">
        {{ isSaving ? 'Saving...' : 'Save Appointment' }}
      </button>
      <button class="btn" type="button" :disabled="isSaving" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { createAppointment } from './api/kalendarius'

const emit = defineEmits<{
  created: []
  cancel: []
}>()

const title = ref('')
const datetime = ref('')
const duration = ref<number | null>(null)
const info = ref('')
const isSaving = ref(false)
const errorMessage = ref<string | null>(null)

async function submit() {
  if (duration.value === null || !Number.isFinite(duration.value)) return

  isSaving.value = true
  errorMessage.value = null
  try {
    const response = await createAppointment({
      title: title.value,
      datetime: datetime.value,
      duration: duration.value,
      info: info.value
    })
    if (response.status !== 'success') {
      errorMessage.value = 'Unable to save appointment.'
      return
    }
    emit('created')
  } catch (error) {
    console.error('Failed to create appointment', error)
    errorMessage.value = 'Unable to save appointment.'
  } finally {
    isSaving.value = false
  }
}
</script>
