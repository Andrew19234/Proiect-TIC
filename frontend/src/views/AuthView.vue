<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";

const authStore = useAuthStore();

const email = ref("");
const password = ref("");
const mode = ref("login"); // "login" | "register"

async function submit() {
  try {
    if (mode.value === "register") {
      await authStore.register(email.value, password.value);
    } else {
      await authStore.login(email.value, password.value);
    }
  } catch (e) {
    alert(e?.message || "Eroare la autentificare");
  }
}
</script>

<template>
  <main style="max-width:520px;margin:40px auto;padding:0 16px;">
    <h1>{{ mode === "login" ? "Login" : "Register" }}</h1>

    <div style="display:flex;gap:8px;margin:12px 0;">
      <button @click="mode='login'" :disabled="mode==='login'">Login</button>
      <button @click="mode='register'" :disabled="mode==='register'">Register</button>
    </div>

    <form @submit.prevent="submit" style="display:grid;gap:10px;">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Parola (min 6)" required minlength="6" />
      <button type="submit">
        {{ mode === "login" ? "Login" : "Create account" }}
      </button>
    </form>

    <p v-if="authStore.isLoggedIn" style="margin-top:16px;">
      Logat ca: <b>{{ authStore.email }}</b>
    </p>

    <button v-if="authStore.isLoggedIn" @click="authStore.logout()" style="margin-top:10px;">
      Logout
    </button>
  </main>
</template>