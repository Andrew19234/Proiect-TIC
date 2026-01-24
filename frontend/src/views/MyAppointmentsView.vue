<script setup>
import { onMounted, onUnmounted, ref, computed, watch } from "vue";
import { useAuthStore } from "../stores/auth";
import { listenMyAppointments, cancelAppointment } from "../services/appointments";

const authStore = useAuthStore();
const appointments = ref([]);
const loading = ref(false);
const error = ref("");

let unsub = null;

function startListener() {
  if (unsub) unsub();
  unsub = null;

  if (!authStore.isLoggedIn || !authStore.uid) return;

  unsub = listenMyAppointments(authStore.uid, (items) => {
    appointments.value = items;
  });
}

// Sortare “mai umană”:
// 1) pending primul
// 2) apoi după dateTime (crescător)
const sorted = computed(() => {
  const rank = (s) => (s === "pending" ? 0 : s === "confirmed" ? 1 : s === "done" ? 2 : 3);

  return [...appointments.value].sort((a, b) => {
    const r = rank(a.status) - rank(b.status);
    if (r !== 0) return r;

    // dateTime e string "YYYY-MM-DDTHH:mm", lexicografic e ok
    if (a.dateTime === b.dateTime) return 0;
    return a.dateTime < b.dateTime ? -1 : 1;
  });
});

async function onCancel(id) {
  try {
    error.value = "";
    loading.value = true;
    await cancelAppointment(id);
  } catch (e) {
    console.error(e);
    error.value = e?.message || "A apărut o eroare la anulare.";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  startListener();
});

// dacă userul se loghează după ce a intrat pe pagină
watch(
  () => authStore.uid,
  () => startListener()
);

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

    <div v-else style="margin:12px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
      <RouterLink to="/appointments/new">+ Programare nouă</RouterLink>
      <span v-if="loading" style="opacity:0.7;">Se procesează...</span>
    </div>

    <p v-if="error" style="color:#c62828;margin:10px 0;">
      {{ error }}
    </p>

    <div v-if="authStore.isLoggedIn && sorted.length === 0">
      Nu ai programări încă.
    </div>

    <div style="display:grid;gap:12px;margin-top:12px;">
      <div
        v-for="a in sorted"
        :key="a.id"
        style="border:1px solid #ddd;border-radius:10px;padding:12px;"
      >
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <b>{{ a.serviceType }}</b>
          <span>Status: <b>{{ a.status }}</b></span>
        </div>

        <div style="margin-top:6px;">
          <div>{{ a.carBrand }} {{ a.carModel }} — {{ a.plateNumber }}</div>
          <div>Data/Ora: <b>{{ a.dateTime }}</b></div>
          <div v-if="a.notes">Note: {{ a.notes }}</div>
        </div>

        <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;">
          <button
            v-if="a.status === 'pending'"
            :disabled="loading"
            @click="onCancel(a.id)"
            style="padding:8px 10px;border-radius:8px;border:1px solid #999;background:#fff;cursor:pointer;"
          >
            Anulează
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
