<script setup>
import { ref, onMounted } from "vue";
import { useCarsStore } from "../stores/cars";

const carsStore = useCarsStore();
const showForm = ref(false);
const editMode = ref(false);
const editingId = ref(null);
let errorTimer = null;
const form = ref({
  brand: "", model: "", year: new Date().getFullYear(), plateNumber: "", vin: ""
});

onMounted(() => {
  carsStore.fetchCars();
});

async function handleSubmit() {
  if (!form.value.brand || !form.value.model || !form.value.plateNumber) {
    alert("Completează câmpurile obligatorii");
    return;
  }
  try {
    if (errorTimer) clearTimeout(errorTimer);
    
    if (editMode.value) {
        await carsStore.updateCar(editingId.value, form.value);
    } else {
        await carsStore.addCar(form.value);
    }

    resetForm();
  } catch (e) {
    errorTimer = setTimeout(() => {
      carsStore.error = null;
    }, 20000);
  }
}

function handleEdit(car) {
    form.value = { ...car }; // Copy values
    editMode.value = true;
    editingId.value = car.id;
    showForm.value = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
    form.value = { brand: "", model: "", year: new Date().getFullYear(), plateNumber: "", vin: "" };
    showForm.value = false;
    editMode.value = false;
    editingId.value = null;
}

function handleDelete(id) {
  if (confirm("Sigur ștergi această mașină? Istoricul programărilor se va păstra.")) {
    carsStore.removeCar(id);
  }
}
</script>

<template>
  <div class="garage-page container">
    <div class="content-glass stagger-enter">
      <div class="page-header">
        <h1>Garajul Meu</h1>
        <button @click="()=>{ showForm = !showForm; if(!showForm) resetForm(); }" class="btn btn-primary">
          {{ showForm ? 'Anulează' : '+ Adaugă Mașină' }}
        </button>
      </div>

      <!-- ADD FORM -->
      <transition name="fade">
        <div v-if="showForm" class="add-car-panel card">
          <h3>{{ editMode ? 'Editează Vehicul' : 'Adaugă un vehicul nou' }}</h3>
          <form @submit.prevent="handleSubmit" class="car-form-grid">
             <div class="form-group">
              <label>Marca</label>
              <input v-model="form.brand" placeholder="Ex: Audi" required />
             </div>
             <div class="form-group">
              <label>Model</label>
              <input v-model="form.model" placeholder="Ex: A4" required />
             </div>
             <div class="form-group">
              <label>An</label>
              <input type="number" v-model="form.year" required />
             </div>
             <div class="form-group">
              <label>Nr. Înmatriculare</label>
              <input v-model="form.plateNumber" placeholder="B 123 PRO" required />
             </div>
             <div class="form-group full-width">
              <label>Serie Șasiu (VIN) - Opțional</label>
              <input v-model="form.vin" />
             </div>
             <div class="form-actions full-width">
               <button type="submit" class="btn btn-accent">{{ editMode ? 'Actualizează' : 'Salvează Vehicul' }}</button>
             </div>
          </form>
        </div>
      </transition>

      <div v-if="carsStore.loading">Se încarcă...</div>
      <div v-if="carsStore.error" class="toast toast-error">{{ carsStore.error }}</div>

      <!-- CARS LIST -->
      <div class="garage-grid" v-if="!carsStore.loading">
         <div v-if="carsStore.cars.length === 0 && !showForm" class="empty-state">
           <p>Nu ai niciun vehicul înregistrat.</p>
         </div>

         <div 
          v-for="(car, index) in carsStore.cars" 
          :key="car.id" 
          class="car-card-display card stagger-enter"
          :style="{ animationDelay: index * 0.1 + 's' }"
         >
            <div class="car-card-header">
              <div class="icon-circle">🚗</div>
              <div class="meta">
                 <h2>{{ car.brand }} {{ car.model }}</h2>
                 <span class="year-badge">{{ car.year }}</span>
              </div>
            </div>
            <div class="car-details">
               <div class="detail-row">
                 <span>Nr:</span> <strong>{{ car.plateNumber }}</strong>
               </div>
               <div class="detail-row" v-if="car.vin">
                 <span>VIN:</span> <span class="mono">{{ car.vin }}</span>
               </div>
            </div>
            <div class="car-actions">
               <button @click="handleEdit(car)" class="btn btn-outline btn-sm me-2">Editează</button>
               <button @click="handleDelete(car.id)" class="btn btn-danger btn-sm">Șterge</button>
            </div>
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

.add-car-panel {
  margin-bottom: 30px;
  background: #f9fafb;
}

.car-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.full-width {
  grid-column: 1 / -1;
}

.garage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.car-card-display {
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.car-card-header {
  background: var(--primary-color);
  color: white;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.icon-circle {
  background: rgba(255,255,255,0.2);
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 20px;
}

.car-card-header h2 {
  color: white;
  margin: 0;
  font-size: 18px;
}

.year-badge {
  font-size: 12px;
  opacity: 0.8;
}

.car-details {
  padding: 20px;
  flex: 1;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
}

.mono {
  font-family: monospace;
  color: var(--secondary-color);
}

.car-actions {
  padding: 15px 20px;
  background: #f5f5f5;
  text-align: right;
  border-top: 1px solid var(--border-color);
}

</style>
