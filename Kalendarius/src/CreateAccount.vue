<template>
	<div class="h-40"></div>
	<div class="flex justify-center">
		<div class="w-100">	
			<div class="grid grid-cols-1 gap-5">
				<div class="grid grid-cols-1">
					<label for="username">User Name</label>
					<input id="username" type="text" name="username" class="textbox" :class="{validationError: usernameValid == 0}" v-model="username" @input="usrInput">
				</div>
				<div class="grid grid-cols-1">
					<label for="password">Password</label>
					<input id="password" type="password" name="password" class="textbox" :class="{validationError: passwordValid == 0}" v-model="password" @input="usrInput">
				</div>
				<button class="btn" @click="complete">Complete Registration</button>
			</div>
		</div>
	</div>
</template>

<script lang="ts">
	import { signupLoad, checkUsername, createAccount } from './api/kalendarius.ts';
	
	export default {
		name: "CreateAccount",
		data() {
			return {
				token: "",
				email: "",
				username: "",
				password: "",
				userNameAvailable: false,
				usernameValid: -1,
				passwordValid: -1,
			}
		},
		async beforeMount() {
			const urlParams = new URLSearchParams(window.location.search);
			this.token = urlParams.get('t') ?? "";
			const data = await signupLoad(this.token);
			this.email = data.email;
		},
		methods: {
			async complete() {
				if (this.username.length < 4) {
					Nuntius.showError("The user name must be at least 4 characters long");
					return;
				}
				if (!(/^[^@]*$/.test(this.username))) {
					Nuntius.showError("The user name contains invalid characters");
					this.usernameValid = 0;
					return;
				}
				this.usernameValid = 1;
				if (this.password.length < 8) {
					Nuntius.showError("The password must at least contain 8 characters");
					this.passwordValid = 0;
					return;
				}
				await createAccount(this.token, this.email, this.username, this.password);
				this.$router.push({path: '/login'})
			},
			async usrInput() {
				if (this.username.length < 4) return;
				const res = await checkUsername(this.username);
				if (res.status == "success") {
					this.userNameAvailable = true;
					return;
				}
				Nuntius.showError(`The username ${this.username} is already taken`);
			}
		}
	}
</script>