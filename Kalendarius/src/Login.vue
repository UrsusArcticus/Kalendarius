<template>
  <div class="h-40"></div>
  <div class="flex justify-center w-full">
  	<div class="grid grid-cols-1 w-100 gap-4">
  		<div>
  			<h1 class="text-3xl font-bold">Kalendarius</h1>
  		</div>
  		<form class="grid grid-cols-1 gap-4" @submit.prevent="login">
  			<input class="textbox" type="text" name="user" v-model="username">
  			<input class="textbox" type="password" name="password" v-model="password">
  			<button class="btn" type="submit">Login <font-awesome-icon :icon="loginIcon" /></button>
  		</form>
  		<div class="h-5"></div>
  		<div>Don't have an account?</div><router-link :to="{ name: 'Signup' }"><a class="link">Signup here</a></router-link>
  	</div>
  </div>
</template>

<script lang="ts">
	import axios from "axios";
	import { faRightToBracket } from "@fortawesome/free-solid-svg-icons";
	import { login } from "@/api/kalendarius"

	export default {
		name: "Login",
		setup() {
			return { loginIcon: faRightToBracket }
		},
		data() {
			return {
				username: "",
				password: ""
			}
		},
		methods: {
			login: async function() {
				try {
					const response = await login(this.username, this.password);
					if (response.status !== "success") {
						Nuntius.showError("Username or password invalid");
						return;
					}
					this.$router.push({ name: "Home" });
				} catch (error) {
					if (axios.isAxiosError(error) && error.response?.status === 401) {
						Nuntius.showError("Username or password invalid");
						return;
					}
					throw error;
				}
			}
		}
	};
</script>