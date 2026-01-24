<script setup>
import { ref } from "vue";
import { getHealth } from "../services/api";

const loading = ref(false);
const data = ref(null);
const error = ref(null);

async function checkHealth() {
  loading.value = true;
  data.value = null;
  error.value = null;

  try {
    data.value = await getHealth();
  } catch (e) {
    error.value = e.message || "Eroare la conectare";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main style="max-width:720px;margin:40px auto;padding:0 16px;">
    <h1>Health Check</h1>
    <p>Test conexiune frontend → backend</p>

    <button @click="checkHealth" :disabled="loading">
      {{ loading ? "Se verifică..." : "Verifică API" }}
    </button>

    <p v-if="error" style="color:#b00020;margin-top:12px;">
      {{ error }}
    </p>

    <pre v-if="data" style="margin-top:12px;background:#111;color:#0f0;padding:12px;border-radius:8px;">
{{ JSON.stringify(data, null, 2) }}
    </pre>
  </main>
</template>
