<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const authStore = useAuthStore();

const isLogin = ref(true);
const email = ref("");
const password = ref("");
let errorTimer = null;

async function handleSubmit() {
  if (errorTimer) clearTimeout(errorTimer);
  try {
    if (isLogin.value) {
      await authStore.login(email.value, password.value);
    } else {
      await authStore.register(email.value, password.value);
    }
    // Redirect after success
    router.push("/appointments");
  } catch (e) {
    errorTimer = setTimeout(() => {
      authStore.error = null;
    }, 20000);
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card content-glass stagger-enter">
      <div class="auth-header">
         <h1>{{ isLogin ? "Bine ai venit" : "Creează Cont" }}</h1>
         <p>Gestionează programările mașinii tale.</p>
      </div>
      
      <div v-if="authStore.error" class="toast toast-error">{{ authStore.error }}</div>
      
      <form @submit.prevent="handleSubmit">
         <div class="form-group">
            <label>Email</label>
            <input type="email" v-model="email" required placeholder="nume@email.com" />
         </div>
         <div class="form-group">
            <label>Parolă</label>
            <input type="password" v-model="password" required placeholder="••••••••" />
         </div>
         
         <button type="submit" class="btn btn-primary full-width" :disabled="authStore.loading">
            {{ authStore.loading ? 'Se încarcă...' : (isLogin ? 'Autentificare' : 'Înregistrare') }}
         </button>
      </form>
      
      <div class="auth-footer">
         <p>
            {{ isLogin ? "Nu ai cont?" : "Ai deja cont?" }}
            <a href="#" @click.prevent="isLogin = !isLogin">{{ isLogin ? "Înregistrează-te" : "Loghează-te" }}</a>
         </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  padding: 40px;
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-header h1 {
  margin-bottom: 5px;
  font-size: 24px;
}

.auth-header p {
  color: var(--secondary-color);
}

.full-width {
  width: 100%;
  padding: 12px;
  font-size: 16px;
}

.auth-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
}

.auth-footer a {
  color: var(--accent-color);
  font-weight: 600;
}

</style>