<template>
  <h3 class="text-2xl font-bold">Appointments</h3>
  <button v-if="!showAppointmentForm" class="btn mt-2" type="button" @click="showAppointmentForm = true">New Appointment</button>
  <AppointmentForm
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
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="appointments.length === 0">
          <td class="px-4 py-3 text-center" colspan="5">No appointments yet.</td>
        </tr>
        <tr v-for="appointment in appointments" :key="appointment._id" class="border-b">
          <td class="px-4 py-2">{{ appointment.title }}</td>
          <td class="px-4 py-2">{{ appointment.datetime }}</td>
          <td class="px-4 py-2">{{ appointment.duration }}</td>
          <td class="px-4 py-2">{{ appointment.info }}</td>
          <td class="px-4 py-2">
            <button
              type="button"
              :aria-label="`Delete ${appointment.title}`"
              :disabled="isDeletingAppointment"
              @click="deleteAppointment(appointment._id)"
            >
              <font-awesome-icon :icon="trashIcon" />
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-if="deleteErrorMessage" class="mt-4" role="alert">{{ deleteErrorMessage }}</p>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppointmentForm from './AppointmentForm.vue'
import { deleteAppointment as deleteAppointmentRequest, getAppointments, type Appointment } from './api/kalendarius'
import { faTrashCan as trashIcon } from '@fortawesome/free-solid-svg-icons'

const appointments = ref<Appointment[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)
const deleteErrorMessage = ref<string | null>(null)
const showAppointmentForm = ref(false)
const isDeletingAppointment = ref(false)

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

async function deleteAppointment(id: string) {
  isDeletingAppointment.value = true
  deleteErrorMessage.value = null
  try {
    const response = await deleteAppointmentRequest(id)
    if (response.status !== 'success') {
      deleteErrorMessage.value = 'Unable to delete appointment.'
      return
    }
    appointments.value = appointments.value.filter(appointment => appointment._id !== id)
  } catch (error) {
    console.error('Failed to delete appointment', error)
    deleteErrorMessage.value = 'Unable to delete appointment.'
  } finally {
    isDeletingAppointment.value = false
  }
}

onMounted(loadAppointments)
</script>