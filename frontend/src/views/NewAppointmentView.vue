<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useCarsStore } from "../stores/cars";
import { createAppointment } from "../services/appointments";
import { SERVICES_LIST } from "../constants/services";

const router = useRouter();
const authStore = useAuthStore();
const carsStore = useCarsStore();

const selectedCarId = ref("");
const selectedService = ref("");
const dateTime = ref("");
const notes = ref("");

const loading = ref(false);
const error = ref("");

const servicesList = SERVICES_LIST;

onMounted(() => {
  if (authStore.isLoggedIn) {
     carsStore.fetchCars();
  }
});

const selectedCarDisplay = computed(() => {
  return carsStore.cars.find(c => c.id === selectedCarId.value);
});

let errorTimer = null;

async function submit() {
  if (errorTimer) clearTimeout(errorTimer);
  error.value = "";
  if (!selectedCarId.value || !selectedService.value || !dateTime.value) {
    error.value = "Te rog completează toate pasii.";
    return;
  }

  loading.value = true;
  try {
    const serviceLabel = servicesList.find(s => s.id === selectedService.value)?.label || selectedService.value;
    
    await createAppointment({
      userId: authStore.uid,
      carId: selectedCarId.value,
      serviceType: serviceLabel,
      dateTime: dateTime.value,
      notes: notes.value.trim(),
    });
    router.push("/appointments");
  } catch (e) {
    if (e.message.toLowerCase().includes("nu avem locuri")) {
         error.value = "Ne pare rău, intervalul este ocupat. Alege altă oră.";
    } else if (e.message.includes("403")) {
         error.value = "Nu ești autorizat.";
    } else {
         error.value = "A apărut o eroare. Încearcă din nou.";
    }
    
    errorTimer = setTimeout(() => {
      error.value = "";
    }, 20000);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="booking-flow container">
    <div class="content-glass stagger-enter">
      <div class="header-section">
        <h1>Programare Service</h1>
        <p class="subtitle">Completează pașii pentru a programa mașina ta.</p>
      </div>

      <div v-if="error" class="toast toast-error">{{ error }}</div>

      <form @submit.prevent="submit" class="wizard-container">
        
        <section class="wizard-step">
          <h2>1. Alege Mașina</h2>
          <div v-if="carsStore.loading">Se încarcă garajul...</div>
          
          <div v-else-if="carsStore.cars.length === 0" class="empty-state">
             <p>Nu ai mașini în garaj.</p>
             <RouterLink to="/my-cars" class="btn btn-primary">Adaugă o mașină</RouterLink>
          </div>

          <div v-else class="cars-grid">
            <div 
              v-for="car in carsStore.cars" 
              :key="car.id" 
              class="selection-card car-card"
              :class="{ active: selectedCarId === car.id }"
              @click="selectedCarId = car.id"
            >
              <div class="car-icon">🚗</div>
              <div class="car-info">
                <h3>{{ car.brand }} {{ car.model }}</h3>
                <span class="badge">{{ car.plateNumber }}</span>
              </div>
              <div class="check-mark" v-if="selectedCarId === car.id">✔</div>
            </div>
          </div>
        </section>

        <section class="wizard-step" v-if="selectedCarId">
          <h2>2. Alege Serviciul</h2>
          <div class="services-grid">
             <div 
              v-for="srv in servicesList" 
              :key="srv.id" 
              class="selection-card service-card"
              :class="{ active: selectedService === srv.id }"
              @click="selectedService = srv.id"
             >
               <div class="srv-icon">{{ srv.icon }}</div>
               <div class="srv-text">
                 <h4>{{ srv.label }}</h4>
                 <p>{{ srv.desc }}</p>
               </div>
               <div class="check-mark" v-if="selectedService === srv.id">✔</div>
             </div>
          </div>
        </section>

        <section class="wizard-step" v-if="selectedService">
          <h2>3. Data și Detalii</h2>
          <div class="form-grid">
            <div class="form-group">
              <label>Data și Ora Preferată</label>
              <input type="datetime-local" v-model="dateTime" required />
            </div>
            <div class="form-group">
              <label>Observații Suplimentare</label>
              <textarea v-model="notes" rows="3" placeholder="Ex: Zgomot la roata stânga..."></textarea>
            </div>
          </div>
        </section>

        <div class="wizard-actions" v-if="selectedCarId && selectedService && dateTime">
          <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
            {{ loading ? 'Se procesează...' : 'Confirmă Programarea' }}
          </button>
        </div>

      </form>
    </div>
  </div>
</template>

<style scoped>
.booking-flow {
  max-width: 900px;
  margin: 0 auto;
}

.header-section {
  text-align: center;
  margin-bottom: 40px;
}

.subtitle {
  color: var(--secondary-color);
}

.wizard-step {
  background: #fff;
  padding: 30px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  margin-bottom: 30px;
}

.wizard-step h2 {
  font-size: 18px;
  border-bottom: 2px solid var(--bg-color);
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.cars-grid, .services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
}

.selection-card {
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 15px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  display: flex;
  align-items: center;
  gap: 15px;
}

.selection-card:hover {
  border-color: #999;
}

.selection-card.active {
  border-color: var(--accent-color);
  background-color: #fff9f9;
}

.check-mark {
  position: absolute;
  top: 10px;
  right: 10px;
  color: var(--accent-color);
  font-weight: bold;
}

.car-icon, .srv-icon {
  font-size: 24px;
}

.car-info h3, .srv-text h4 {
  margin: 0;
  font-size: 16px;
  color: var(--text-color);
}

.srv-text p {
  font-size: 12px;
  color: var(--secondary-color);
  margin: 0;
}

.btn-lg {
  width: 100%;
  padding: 15px;
  font-size: 16px;
}

</style>
