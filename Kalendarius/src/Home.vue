<template>
  <main class="mx-auto w-3/5 py-8">
    <div class="flex items-center justify-between gap-4">
      <h1 class="text-3xl font-bold">
        Welcome to Kalendarius<span v-if="givenName">, {{ givenName }}</span>
      </h1>
      <button class="btn" aria-label="Logout" title="Logout" @click="handleLogout">
        <font-awesome-icon :icon="logoutIcon" />
      </button>
    </div>
    <div class="mt-8">
      <Appointments />
    </div>
    <div class="mt-8">
      <Tasks />
    </div>
  </main>
</template>

<script setup lang="ts">
import Appointments from './Calendar.vue'
import Tasks from './Tasks.vue'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { faRightFromBracket as logoutIcon } from '@fortawesome/free-solid-svg-icons'
import { getUserData, logout } from './api/kalendarius'

const router = useRouter()
const givenName = ref<string | null>(null)

function handleLogout() {
  logout()
  router.push({ name: 'Login' })
}

onMounted(async () => {
  const user = await getUserData()
  givenName.value = user.gn
})
</script>
