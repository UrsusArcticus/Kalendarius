import { createRouter, createWebHistory } from 'vue-router'
import Login from "../Login.vue"
import Signup from "../Signup.vue"
import CreateAccount from "../CreateAccount.vue"
import Home from "../Home.vue"
import { validateAuthToken } from "../api/apiClient"

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "Home",
      component: Home
    },
    {
      path: "/login",
      name: "Login",
      component: Login
    },
    {
      path: "/signup",
      name: "Signup",
      component: Signup
    },
    {
      path: "/create-account",
      name: "CreateAccount",
      component: CreateAccount
    }
  ],
})

const publicRoutes = new Set(["Login", "Signup", "CreateAccount"])

router.beforeEach(async (to) => {
  if (typeof to.name === "string" && publicRoutes.has(to.name)) return true
  if (await validateAuthToken()) return true
  return { name: "Login" }
})

export default router
