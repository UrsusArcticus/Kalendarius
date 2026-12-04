import { ref } from 'vue'
import { defineStore } from 'pinia'

const TOKEN_STORAGE_KEY = 'kalendarius-auth-token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(sessionStorage.getItem(TOKEN_STORAGE_KEY))

  function setToken(value: string) {
    token.value = value
    sessionStorage.setItem(TOKEN_STORAGE_KEY, value)
  }

  function clearToken() {
    token.value = null
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  }

  return { token, setToken, clearToken }
})
