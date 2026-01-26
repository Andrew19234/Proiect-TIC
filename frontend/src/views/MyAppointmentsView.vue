<script setup>
import { onMounted, ref, computed, watch } from "vue";
import { useAuthStore } from "../stores/auth";
import { getMyAppointments, cancelAppointment, deleteAppointment } from "../services/appointments";

const authStore = useAuthStore();
const appointments = ref([]);
const loading = ref(false);
const error = ref("");

const showConfirm = ref(false);
const confirmId = ref(null);
const actionType = ref(""); // 'cancel' or 'delete'

async function fetchData() {
  if (!authStore.isLoggedIn || !authStore.uid) return;
  
  loading.value = true;
  error.value = "";
  try {
    appointments.value = await getMyAppointments();
  } catch (e) {
    console.error(e);
    error.value = e.message || "Eroare la incarcare.";
  } finally {
    loading.value = false;
  }
}

const sorted = computed(() => {
  const rank = (s) => (s === "pending" ? 0 : s === "confirmed" ? 1 : s === "done" ? 2 : 3);
  return [...appointments.value].sort((a, b) => {
    const r = rank(a.status) - rank(b.status);
    if (r !== 0) return r;
    if (a.dateTime === b.dateTime) return 0;
    return a.dateTime < b.dateTime ? -1 : 1;
  });
});

function promptAction(id, type) {
  confirmId.value = id;
  actionType.value = type;
  showConfirm.value = true;
}

async function confirmAction() {
  if (!confirmId.value) return;
  showConfirm.value = false;
  
  try {
    error.value = "";
    if (actionType.value === 'cancel') {
        await cancelAppointment(confirmId.value);
    } else {
        await deleteAppointment(confirmId.value);
    }
    await fetchData();
  } catch (e) {
    error.value = e?.message || "Eroare la procesare.";
  } finally {
    confirmId.value = null;
    actionType.value = "";
  }
}

function formatDate(isoStr) {
    if(!isoStr) return "";
    const [date, time] = isoStr.split("T");
    const [y,m,d] = date.split("-");
    return `${d}.${m}.${y} la ${time}`;
}

onMounted(() => {
  if (authStore.isLoggedIn) fetchData();
});

watch(() => authStore.uid, () => fetchData());
</script>

<template>
  <div class="appointments-page container">
    <div class="content-glass stagger-enter">
      <div class="page-header">
        <h1>Istoric Programări</h1>
        <div class="header-actions">
             <RouterLink to="/appointments/new" class="btn btn-primary">+ Programare Nouă</RouterLink>
        </div>
      </div>

      <div v-if="error" class="alert-error">{{ error }}</div>
      
      <div v-if="loading" class="loading-state">Se încarcă istoricul...</div>

      <div v-else-if="sorted.length === 0" class="empty-state">
        <p>Nu ai nicio programare activă.</p>
      </div>

      <div v-else class="timeline-list">
        <div 
          v-for="(a, index) in sorted" 
          :key="a.id" 
          class="card appointment-card"
          :class="'border-' + a.status"
          :style="{ animationDelay: index * 0.1 + 's' }"
        >
          <div class="card-left">
             <div class="date-badge">
                <span class="day">{{ a.dateTime.split("T")[0].split("-")[2] }}</span>
                <span class="month">{{ ["Ian","Feb","Mar","Apr","Mai","Iun","Iul","Aug","Sep","Oct","Noi","Dec"][parseInt(a.dateTime.split("T")[0].split("-")[1])-1] }}</span>
                <span class="time">{{ a.dateTime.split("T")[1] }}</span>
             </div>
          </div>
          
          <div class="card-content">
             <div class="status-row">
                <span class="service-title">{{ a.serviceType }}</span>
                <span class="badge" :class="'status-' + a.status">{{ a.status.toUpperCase() }}</span>
             </div>
             
             <div class="car-info">
                🚗 {{ a.carSnapshot?.brand || a.carBrand }} {{ a.carSnapshot?.model || a.carModel }} 
                <span class="plate">{{ a.carSnapshot?.plateNumber || a.plateNumber }}</span>
             </div>
             
             <div class="notes" v-if="a.notes">
                📝 {{ a.notes }}
             </div>
          </div>
          
          <div class="card-actions">
             <button 
               v-if="a.status === 'pending'" 
               @click="promptAction(a.id, 'cancel')" 
               class="btn btn-danger btn-sm"
             >Anulează</button>

             <button 
               v-if="['done', 'canceled'].includes(a.status)" 
               @click="promptAction(a.id, 'delete')" 
               class="btn btn-outline btn-sm"
               style="color: #dc3545; border-color: #dc3545;"
             >Șterge</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal-card">
        <h3>Confirmare</h3>
        <p v-if="actionType === 'cancel'">Sigur dorești să anulezi această programare?</p>
        <p v-else>Sigur dorești să ștergi definitiv această programare din istoric?</p>
        
        <div class="modal-actions">
           <button class="btn btn-outline" @click="showConfirm = false">Nu, păstrează</button>
           <button class="btn btn-danger" @click="confirmAction">
             {{ actionType === 'cancel' ? 'Da, anulează' : 'Da, șterge' }}
           </button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.timeline-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.appointment-card {
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 20px;
  border-left: 5px solid transparent;
}

.border-pending { border-left-color: #ffc107; }
.border-confirmed { border-left-color: #28a745; }
.border-done { border-left-color: #6c757d; }
.border-canceled { border-left-color: #dc3545; }

.status-pending { background: #fff3cd; color: #856404; }
.status-confirmed { background: #d4edda; color: #155724; }
.status-done { background: #e2e3e5; color: #383d41; }
.status-canceled { background: #f8d7da; color: #721c24; }

.card-left {
  text-align: center;
}

.date-badge {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  min-width: 70px;
}

.day { font-size: 20px; font-weight: bold; color: var(--primary-color); line-height: 1; }
.month { font-size: 12px; text-transform: uppercase; color: var(--secondary-color); }
.time { margin-top: 5px; font-size: 12px; font-weight: 600; color: #333; border-top: 1px solid #ddd; padding-top: 4px;}

.card-content {
  flex: 1;
}

.status-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.service-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color);
}

.car-info {
  font-size: 15px;
  color: #333;
  margin-bottom: 5px;
}

.plate {
  background: white;
  border: 1px solid #000;
  border-radius: 4px;
  padding: 1px 4px;
  font-family: monospace;
  font-weight: bold;
  margin-left: 8px;
  font-size: 13px;
}

.notes {
  font-size: 13px;
  font-style: italic;
  color: var(--secondary-color);
}

.card-actions {
  display: flex;
  align-items: center;
}

.alert-error {
  color: red;
  margin-bottom: 20px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
}

.modal-card {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  text-align: center;
  max-width: 400px;
  width: 90%;
  animation: scaleUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.modal-card h3 {
  margin-bottom: 10px;
  color: var(--primary-color);
}

.modal-card p {
  color: var(--secondary-color);
  margin-bottom: 25px;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleUp {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
