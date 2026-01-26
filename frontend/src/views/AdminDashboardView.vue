<script setup>
import { ref, onMounted, computed } from "vue";
import { useAuthStore } from "../stores/auth";
import { getAllAppointments } from "../services/appointments";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

const appointments = ref([]);
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  if (!authStore.isAdmin) {
    router.push("/");
    return;
  }
  
  try {
    appointments.value = await getAllAppointments();
  } catch (e) {
    error.value = "Eroare la încărcarea datelor admin.";
    console.error(e);
  } finally {
    loading.value = false;
  }
});

function formatDate(isoStr) {
  if(!isoStr) return "-";
  return isoStr.replace("T", " ");
}
</script>

<template>
  <div class="admin-page container">
    <div class="content-glass stagger-enter">
      <div class="header">
        <h1>Panou Administrare</h1>
        <p class="subtitle">Vizualizare globală a programărilor.</p>
      </div>

      <div v-if="loading" class="loading">Se încarcă datele...</div>
      <div v-if="error" class="error">{{ error }}</div>

      <div v-if="!loading && appointments.length === 0" class="empty">
        Nu există programări în sistem.
      </div>

      <div v-else class="table-container">
         <table class="admin-table">
            <thead>
               <tr>
                  <th>Data & Ora</th>
                  <th>Client ID</th>
                  <th>Mașina</th>
                  <th>Număr</th>
                  <th>Serviciu</th>
                  <th>Status</th>
               </tr>
            </thead>
            <tbody>
               <tr v-for="a in appointments" :key="a.id">
                  <td>{{ formatDate(a.dateTime) }}</td>
                  <td class="small-text" :title="a.userId">{{ a.userId.substring(0,8) }}...</td>
                  <td>{{ a.carSnapshot?.brand }} {{ a.carSnapshot?.model }}</td>
                  <td><span class="badge">{{ a.carSnapshot?.plateNumber }}</span></td>
                  <td>{{ a.serviceType }}</td>
                  <td>
                     <span class="status-badge" :class="'status-' + a.status">
                        {{ a.status }}
                     </span>
                  </td>
               </tr>
            </tbody>
         </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  margin-bottom: 30px;
}

.subtitle {
  color: var(--secondary-color);
}

.table-container {
  overflow-x: auto;
  background: white;
  border-radius: 8px;
  box-shadow: var(--shadow-sm);
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.admin-table th, .admin-table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.admin-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.admin-table tr:hover {
  background-color: #fcfcfc;
}

.small-text {
  font-family: monospace;
  font-size: 12px;
  color: #666;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  text-transform: uppercase;
  font-weight: bold;
}

.status-pending { background: #fff3cd; color: #856404; }
.status-confirmed { background: #d4edda; color: #155724; }
.status-done { background: #e2e3e5; color: #383d41; }
.status-canceled { background: #f8d7da; color: #721c24; }
</style>
