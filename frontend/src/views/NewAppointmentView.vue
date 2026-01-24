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

async function submit() {
  if (!authStore.uid) return alert("Trebuie să fii logat.");

  if (!name.value || !phone.value || !carBrand.value || !carModel.value || !plateNumber.value || !dateTime.value) {
    return alert("Completează toate câmpurile obligatorii.");
  }

  loading.value = true;
  try {
    await createAppointment({
      userId: authStore.uid,
      name: name.value,
      phone: phone.value,
      carBrand: carBrand.value,
      carModel: carModel.value,
      plateNumber: plateNumber.value,
      serviceType: serviceType.value,
      dateTime: dateTime.value,
      notes: notes.value,
    });

    router.push("/appointments");
  } catch (e) {
    alert(e?.message || "Eroare la salvare");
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

    <form v-else @submit.prevent="submit" style="display:grid;gap:10px;">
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
