<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { SERVICES_LIST } from "../constants/services";

const authStore = useAuthStore();
const showServices = ref(false);

function toggleServices() {
  showServices.value = !showServices.value;
  if (showServices.value) {
     setTimeout(() => {
        document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
     }, 100);
  }
}
</script>

<template>
  <div class="home-container">
    <div class="hero-card card stagger-enter">
      <div class="hero-content">
         <h1>Service Auto Premium</h1>
         <p class="subtitle">Experiență de top pentru mașina ta. Programări rapide, istoric digital și servicii profesioniste.</p>
         
         <div class="cta-group">
            <template v-if="authStore.isLoggedIn">
               <RouterLink to="/appointments/new" class="btn btn-primary btn-lg">Programează-te Acum</RouterLink>
               <RouterLink to="/my-cars" class="btn btn-outline btn-lg">Garajul Meu</RouterLink>
            </template>
            <template v-else>
               <RouterLink to="/auth" class="btn btn-primary btn-lg">Autentificare / Înregistrare</RouterLink>
               <button @click="toggleServices" class="btn btn-outline btn-lg">
                 {{ showServices ? 'Ascunde Servicii' : 'Vezi Servicii' }}
               </button>
            </template>
         </div>
      </div>
    </div>

    <div v-if="showServices" id="services-section" class="features-grid stagger-enter stagger-delay-2">
       <div 
         v-for="srv in SERVICES_LIST" 
         :key="srv.id" 
         class="feature-card"
       >
          <div class="icon">{{ srv.icon }}</div>
          <h3>{{ srv.label }}</h3>
          <p>{{ srv.desc }}</p>
       </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.hero-card {
  text-align: center;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 60px 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hero-content h1 {
  font-size: 3rem;
  margin-bottom: 15px;
  background: -webkit-linear-gradient(45deg, #000, #444);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 1.2rem;
  color: var(--secondary-color);
  margin-bottom: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.cta-group {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-lg {
  padding: 15px 30px;
  font-size: 16px;
  min-width: 200px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  width: 100%;
  max-width: 1000px;
}

.feature-card {
  background: rgba(255, 255, 255, 0.9);
  padding: 25px;
  border-radius: var(--radius-md);
  text-align: center;
  transition: transform 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
  background: #fff;
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
}

.icon {
  font-size: 40px;
  margin-bottom: 15px;
}

.feature-card h3 {
  margin-bottom: 10px;
  font-size: 1.2rem;
}

.feature-card p {
  color: var(--secondary-color);
  font-size: 0.95rem;
}
</style>
