<template>
  <h3 class="text-2xl font-bold">Appointments</h3>
  <button class="btn mt-2" type="button" @click="showAppointmentForm = true">New Appointment</button>
  <Calendar
    v-if="showAppointmentForm"
    @cancel="showAppointmentForm = false"
    @created="handleCalendarCreated"
  />
  <p v-if="errorMessage" class="mt-4" role="alert">{{ errorMessage }}</p>
  <p v-else-if="isLoading" class="mt-4">Loading appointments...</p>
  <div v-else class="mt-4 overflow-x-auto">
    <table class="w-full border-collapse text-left">
      <caption class="sr-only">Appointments</caption>
      <thead>
        <tr class="border-b">
          <th class="px-4 py-2" scope="col">Title</th>
          <th class="px-4 py-2" scope="col">Datetime</th>
          <th class="px-4 py-2" scope="col">Duration</th>
          <th class="px-4 py-2" scope="col">Info</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="appointments.length === 0">
          <td class="px-4 py-3 text-center" colspan="4">No appointments yet.</td>
        </tr>
        <tr v-for="appointment in appointments" :key="appointment._id" class="border-b">
          <td class="px-4 py-2">{{ appointment.title }}</td>
          <td class="px-4 py-2">{{ appointment.datetime }}</td>
          <td class="px-4 py-2">{{ appointment.duration }}</td>
          <td class="px-4 py-2">{{ appointment.info }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Appointment from './Appointment.vue'
import { getAppointments, type AppointmentEntry } from './api/kalendarius'

const appointments = ref<AppointmentEntry[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)
const showAppointmentForm = ref(false)

async function loadAppointments() {
  errorMessage.value = null
  isLoading.value = true
  try {
    appointments.value = await getAppointments()
  } catch (error) {
    console.error('Failed to load appointments', error)
    errorMessage.value = 'Unable to load appointments.'
  } finally {
    isLoading.value = false
  }
}

function handleCalendarCreated() {
  showAppointmentForm.value = false
  void loadAppointments()
}

onMounted(loadAppointments)
</script>