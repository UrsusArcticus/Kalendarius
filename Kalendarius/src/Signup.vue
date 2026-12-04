<template>
	<div class="h-40"></div>
	<div class="flex justify-center" v-if="!sent && !exists">
		<div class="w-100">	
			<div class="grid grid-cols-1 gap-5">
				<h1 class="text-2xl font-bold">Signup for Kalendarius</h1>
				<div class="grid grid-cols-1">
					<label for="givenname">Given Name</label>
					<input id="givenname" type="text" name="gn" class="textbox" v-model="gn">
				</div>
				<div class="grid grid-cols-1">
					<label for="surname" class="w-full">Surname</label>
					<input id="surname" type="text" name="sn" class="textbox w-full" v-model="sn">
				</div>
				<div class="grid grid-cols-1">
					<label for="email">Email</label>
					<input id="email" type="email" name="email" class="textbox" v-model="email">
				</div>
				<button class="btn" @click="signup">Signup</button>
			</div>
		</div>


		<div v-if="sent">
			<div class="panel info">An E-mail has been sent to {{ email }}. Please go to your account to complete the registration process.</div>
		</div>
		<div v-if="exists">
			<div class="panel warning">The E-mail {{ email }} has already been registered. Go to your E-Mail account to complete the registration process.</div>
		</div>
	</div>
</template>

<script lang="ts">
	import { signup } from "@/api/kalendarius"

	export default {
		name: "Signup",
		data() {
			return {
				email: "",
				sn: "",
				gn: "",
				sent: false,
				exists: false
			}
		},
		methods: {
			async signup() {
				if(!(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(this.email))) {
					Nuntius.showError(`The mail '${this.email}' is not a valid email`);
					return;
				}
				let res = await signup(this.email, this.gn, this.sn);
				if ( res.status == "error" && res.info == "exists") {
					this.exists = true;
				} else {
					this.sent = true;
				}
			}
		}
	}
</script>