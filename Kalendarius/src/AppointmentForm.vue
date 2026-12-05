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
      <span class="flex gap-2">
        <input v-model.number="duration" class="textbox min-w-0 flex-1" type="number" step="any" required>
        <select :value="durationUnit" class="textbox" aria-label="Duration unit" @change="changeDurationUnit">
          <option value="minutes">Minutes</option>
          <option value="hours">Hours</option>
        </select>
      </span>
    </label>
    <label class="grid gap-1">
      <span>Info</span>
      <textarea v-model.trim="info" class="textbox" rows="3"></textarea>
    </label>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <div class="flex justify-end gap-2">
      <button class="btn-gray" type="button" :disabled="isSaving" @click="emit('cancel')">Cancel</button>
      <button class="btn" type="submit" :disabled="isSaving">
        {{ isSaving ? 'Saving...' : 'Save Appointment' }}
      </button>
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
const datetime = ref(getTomorrowDatetime())
const duration = ref<number>(1)
const durationUnit = ref<'minutes' | 'hours'>('hours')
const info = ref('')
const isSaving = ref(false)
const errorMessage = ref<string | null>(null)

function getTomorrowDatetime() {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const year = tomorrow.getFullYear()
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0')
  const day = String(tomorrow.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}T10:00`
}

function changeDurationUnit(event: Event) {
  const newUnit = (event.target as HTMLSelectElement).value as 'minutes' | 'hours'

  if (newUnit === durationUnit.value) return

  if (durationUnit.value === 'minutes' && newUnit === 'hours') {
    duration.value = Math.ceil(duration.value / 60)
  } else if (durationUnit.value === 'hours' && newUnit === 'minutes') {
    duration.value *= 60
  }

  durationUnit.value = newUnit
}

async function submit() {
  if (duration.value === null || !Number.isFinite(duration.value)) return

  isSaving.value = true
  errorMessage.value = null
  try {
    const response = await createAppointment({
      _id: '',
      title: title.value,
      datetime: datetime.value,
      duration: durationUnit.value === 'hours' ? duration.value * 60 : duration.value,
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
