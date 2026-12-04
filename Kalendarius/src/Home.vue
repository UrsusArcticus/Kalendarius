<template>
  <main class="mx-auto w-3/5 py-8">
    <div class="flex items-center justify-between gap-4">
      <h1 class="text-3xl font-bold">
        Welcome to Kalendarius<span v-if="givenName">, {{ givenName }}</span>
      </h1>
      <button class="btn" aria-label="Logout" title="Logout" @click="handleLogout">
        <img src="/logout.svg" alt="" class="h-5 w-5 brightness-0 invert" />
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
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
