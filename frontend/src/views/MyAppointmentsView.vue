<script setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import { useAuthStore } from "../stores/auth";
import { listenMyAppointments } from "../services/appointments";

const authStore = useAuthStore();
const appointments = ref([]);
let unsub = null;

const sorted = computed(() =>
  [...appointments.value].sort((a, b) => (a.dateTime < b.dateTime ? 1 : -1))
);

onMounted(() => {
  if (!authStore.uid) return;
  unsub = listenMyAppointments(authStore.uid, (items) => {
    appointments.value = items;
  });
});

onUnmounted(() => {
  if (unsub) unsub();
});
</script>

<template>
  <main style="max-width:900px;margin:40px auto;padding:0 16px;">
    <h1>Programările mele</h1>

    <p v-if="!authStore.isLoggedIn">
      Trebuie să fii logat. Mergi la <RouterLink to="/auth">Auth</RouterLink>.
    </p>

    <div v-else style="margin:12px 0;">
      <RouterLink to="/appointments/new">+ Programare nouă</RouterLink>
    </div>

    <div v-if="authStore.isLoggedIn && sorted.length === 0">
      Nu ai programări încă.
    </div>

    <div style="display:grid;gap:12px;margin-top:12px;">
      <div v-for="a in sorted" :key="a.id" style="border:1px solid #ddd;border-radius:10px;padding:12px;">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <b>{{ a.serviceType }}</b>
          <span>Status: <b>{{ a.status }}</b></span>
        </div>
        <div style="margin-top:6px;">
          <div>{{ a.carBrand }} {{ a.carModel }} — {{ a.plateNumber }}</div>
          <div>Data/Ora: <b>{{ a.dateTime }}</b></div>
          <div v-if="a.notes">Note: {{ a.notes }}</div>
        </div>
      </div>
    </div>
  </main>
</template>
