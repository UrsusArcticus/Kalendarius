<template>
  <h3 class="text-2xl font-bold">Tasks</h3>
  <button class="btn mt-2" type="button">New Task</button>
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
        </tr>
      </thead>
      <tbody>
        <tr v-if="tasks.length === 0">
          <td class="px-4 py-3 text-center" colspan="4">No tasks yet.</td>
        </tr>
        <tr v-for="task in tasks" :key="task._id" class="border-b">
          <td class="px-4 py-2">{{ task.name }}</td>
          <td class="px-4 py-2">{{ task.description }}</td>
          <td class="px-4 py-2">{{ task.status }}</td>
          <td class="px-4 py-2">{{ task.priority }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getTasks, type TaskEntry } from './api/kalendarius'

const tasks = ref<TaskEntry[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)

onMounted(async () => {
  try {
    tasks.value = await getTasks()
  } catch (error) {
    console.error('Failed to load tasks', error)
    errorMessage.value = 'Unable to load tasks.'
  } finally {
    isLoading.value = false
  }
})
</script>