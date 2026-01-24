<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { createAppointment } from "../services/appointments";

const router = useRouter();
const authStore = useAuthStore();

const name = ref("");
const phone = ref("");
const carBrand = ref("");
const carModel = ref("");
const plateNumber = ref("");
const serviceType = ref("Revizie");
const dateTime = ref("");
const notes = ref("");

const loading = ref(false);
const error = ref("");

function isPhoneValid(value) {
  return /^[0-9 +()-]{6,20}$/.test(String(value || ""));
}

function isFutureDateTime(value) {
  // value e de forma "YYYY-MM-DDTHH:mm"
  if (!value) return false;
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return false;
  return dt.getTime() > Date.now();
}

async function submit() {
  error.value = "";

  if (!authStore.uid) {
    error.value = "Trebuie să fii logat.";
    return;
  }

  if (!name.value || !phone.value || !carBrand.value || !carModel.value || !plateNumber.value || !dateTime.value) {
    error.value = "Completează toate câmpurile obligatorii.";
    return;
  }

  if (!isPhoneValid(phone.value)) {
    error.value = "Telefon invalid (folosește doar cifre/spații/+/-/() ).";
    return;
  }

  if (!isFutureDateTime(dateTime.value)) {
    error.value = "Alege o dată/oră validă în viitor.";
    return;
  }

  loading.value = true;
  try {
    await createAppointment({
      userId: authStore.uid,
      name: name.value.trim(),
      phone: phone.value.trim(),
      carBrand: carBrand.value.trim(),
      carModel: carModel.value.trim(),
      plateNumber: plateNumber.value.trim().toUpperCase(),
      serviceType: serviceType.value,
      dateTime: dateTime.value,
      notes: notes.value.trim(),
    });

    router.push("/appointments");
  } catch (e) {
    console.error(e);
    error.value = e?.message || "Eroare la salvare.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main style="max-width:700px;margin:40px auto;padding:0 16px;">
    <h1>Programare nouă</h1>

    <p v-if="!authStore.isLoggedIn">
      Trebuie să fii logat. <RouterLink to="/auth">Auth</RouterLink>
    </p>

    <div style="margin:10px 0;">
      <RouterLink to="/appointments">← Înapoi la programări</RouterLink>
    </div>

    <p v-if="error" style="color:#c62828;margin:10px 0;">
      {{ error }}
    </p>

    <form v-if="authStore.isLoggedIn" @submit.prevent="submit" style="display:grid;gap:10px;">
      <input v-model="name" placeholder="Nume" required />
      <input v-model="phone" placeholder="Telefon" required />
      <input v-model="carBrand" placeholder="Marca" required />
      <input v-model="carModel" placeholder="Model" required />
      <input v-model="plateNumber" placeholder="Număr înmatriculare" required />

      <select v-model="serviceType">
        <option>Revizie</option>
        <option>Diagnoză</option>
        <option>Frâne</option>
        <option>Schimb ulei</option>
        <option>Altul</option>
      </select>

      <input v-model="dateTime" type="datetime-local" required />
      <textarea v-model="notes" placeholder="Observații (opțional)"></textarea>

      <button type="submit" :disabled="loading">
        {{ loading ? "Se salvează..." : "Creează programarea" }}
      </button>
    </form>
  </main>
</template>
