<template>
  <h3 class="text-2xl font-bold">Tasks</h3>
  <button v-if="!showTaskForm" class="btn mt-2" type="button" @click="showTaskForm = true">New Task</button>
  <form v-if="showTaskForm" class="mt-4 grid max-w-xl grid-cols-1 gap-4" @submit.prevent="submitTask">
    <label class="grid gap-1">
      <span>Name</span>
      <input v-model.trim="name" class="textbox" type="text" required>
    </label>
    <label class="grid gap-1">
      <span>Description</span>
      <textarea v-model.trim="description" class="textbox" rows="3"></textarea>
    </label>
    <label class="flex items-center gap-2">
      <input v-model="hasDeadline" type="checkbox" @change="handleDeadlineToggle">
      <span>Set deadline</span>
    </label>
    <label v-if="hasDeadline" class="grid gap-1">
      <span>Deadline</span>
      <input v-model="deadline" class="textbox" type="date" required>
    </label>
    <label class="grid gap-1">
      <span>Status</span>
      <input v-model.number="status" class="textbox" type="number" step="1" required>
    </label>
    <label class="grid gap-1">
      <span>Priority</span>
      <input v-model.number="priority" class="textbox" type="number" step="1" required>
    </label>
    <p v-if="formErrorMessage" role="alert">{{ formErrorMessage }}</p>
    <div class="flex justify-end gap-2">
      <button class="btn-gray" type="button" :disabled="isSaving" @click="showTaskForm = false">Cancel</button>
      <button class="btn" type="submit" :disabled="isSaving">
        {{ isSaving ? 'Saving...' : 'Save Task' }}
      </button>
    </div>
  </form>
  <p v-if="errorMessage" class="mt-4" role="alert">{{ errorMessage }}</p>
  <p v-else-if="isLoading" class="mt-4">Loading tasks...</p>
  <div v-else class="mt-4 overflow-x-auto">
    <table class="w-full border-collapse text-left">
      <caption class="sr-only">Tasks</caption>
      <thead>
        <tr class="border-b">
          <th class="px-4 py-2" scope="col">Name</th>
          <th class="px-4 py-2" scope="col">Description</th>
          <th class="px-4 py-2" scope="col">Status</th>
          <th class="px-4 py-2" scope="col">Priority</th>
          <th class="px-4 py-2" scope="col">Deadline</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="tasks.length === 0">
          <td class="px-4 py-3 text-center" colspan="6">No tasks yet.</td>
        </tr>
        <tr v-for="task in tasks" :key="task._id" class="border-b">
          <td class="px-4 py-2">{{ task.name }}</td>
          <td class="px-4 py-2">{{ task.description }}</td>
          <td class="px-4 py-2">{{ task.status }}</td>
          <td class="px-4 py-2">{{ task.priority }}</td>
          <td class="px-4 py-2">{{ task.deadline || '-' }}</td>
          <td class="px-4 py-2">
            <button
              type="button"
              :aria-label="`Delete ${task.name}`"
              :disabled="isDeletingTask"
              @click="deleteTask(task._id)"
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
import { createTask, deleteTask as deleteTaskRequest, getTasks, type Task } from './api/kalendarius'
import { faTrashCan as trashIcon } from '@fortawesome/free-solid-svg-icons'

const tasks = ref<Task[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)
const deleteErrorMessage = ref<string | null>(null)
const formErrorMessage = ref<string | null>(null)
const showTaskForm = ref(false)
const name = ref('')
const description = ref('')
const deadline = ref('')
const hasDeadline = ref(false)
const status = ref<number | null>(null)
const priority = ref<number | null>(null)
const isSaving = ref(false)
const isDeletingTask = ref(false)

async function loadTasks() {
  errorMessage.value = null
  isLoading.value = true
  try {
    tasks.value = await getTasks()
  } catch (error) {
    console.error('Failed to load tasks', error)
    errorMessage.value = 'Unable to load tasks.'
  } finally {
    isLoading.value = false
  }
}

async function submitTask() {
  if (
    status.value === null || !Number.isInteger(status.value)
    || priority.value === null || !Number.isInteger(priority.value)
  ) return

  isSaving.value = true
  formErrorMessage.value = null
  try {
    const response = await createTask({
      _id: '',
      name: name.value,
      description: description.value,
      deadline: deadline.value,
      status: status.value,
      priority: priority.value
    })
    if (response.status !== 'success') {
      formErrorMessage.value = 'Unable to save task.'
      return
    }

    showTaskForm.value = false
    name.value = ''
    description.value = ''
    deadline.value = ''
    hasDeadline.value = false
    status.value = null
    priority.value = null
    await loadTasks()
  } catch (error) {
    console.error('Failed to create task', error)
    formErrorMessage.value = 'Unable to save task.'
  } finally {
    isSaving.value = false
  }
}

function handleDeadlineToggle() {
  if (!hasDeadline.value) deadline.value = ''
}

async function deleteTask(id: string) {
  isDeletingTask.value = true
  deleteErrorMessage.value = null
  try {
    const response = await deleteTaskRequest(id)
    if (response.status !== 'success') {
      deleteErrorMessage.value = 'Unable to delete task.'
      return
    }
    tasks.value = tasks.value.filter(task => task._id !== id)
  } catch (error) {
    console.error('Failed to delete task', error)
    deleteErrorMessage.value = 'Unable to delete task.'
  } finally {
    isDeletingTask.value = false
  }
}

onMounted(loadTasks)
</script>