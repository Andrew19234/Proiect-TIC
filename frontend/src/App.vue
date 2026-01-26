<script setup>
import { RouterLink, RouterView, useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth";
import { onMounted } from "vue";

const authStore = useAuthStore();
const router = useRouter();

onMounted(() => {
  authStore.init();
});

async function handleLogout() {
  await authStore.logout();
  router.push("/auth");
}
</script>

<template>
  <div class="app-layout">
    <header class="main-header">
      <div class="container header-container">
        <div class="logo">
          <RouterLink to="/">
            <span class="brand-text">Service<span class="accent">Auto</span></span>
          </RouterLink>
        </div>

        <nav v-if="authStore.isLoggedIn" class="main-nav">
           <RouterLink to="/appointments" active-class="active">Programări</RouterLink>
           <RouterLink to="/my-cars" active-class="active">Garajul Meu</RouterLink>
           <RouterLink v-if="authStore.isAdmin" to="/admin" active-class="active" class="admin-link">Panou Admin</RouterLink>
           <a @click.prevent="handleLogout()" class="logout-link">Log Out</a>
        </nav>
        
        <nav v-else class="main-nav">
        </nav>
      </div>
    </header>

    <main class="main-content">
      <div class="container">
        <RouterView v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </RouterView>
      </div>
    </main>

    <footer class="main-footer">
      <div class="container">
        <p>&copy; 2026 Programari Service Auto</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-header {
  background: transparent;
  border-bottom: none;
  padding: 0;
  height: 70px;
  display: flex;
  align-items: center;
  box-shadow: none;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.logo {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  padding: 5px 15px;
  border-radius: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.brand-text {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
}

.accent {
  color: var(--accent-color);
}

.main-nav {
  display: flex;
  gap: 20px;
  align-items: center;
}

.main-nav a {
  font-weight: 600;
  color: #ffffff;
  padding: 8px 0;
  position: relative;
  text-shadow: 0 2px 4px rgba(0,0,0,0.6);
}

.main-nav a:hover, .main-nav a.active {
  color: #ffcccc;
}

.logo a {
  text-decoration: none;
  transition: opacity 0.2s;
}

.logo a:hover {
  opacity: 0.8;
}

.main-nav a.active::after {
  content: '';
  position: absolute;
  bottom: 0px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--accent-color);
}

.main-content {
  flex: 1;
  padding: 40px 0;
}

.main-footer {
  background: transparent;
  border-top: none;
  padding: 20px 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-top: auto;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
}

.btn-sm {
  padding: 6px 14px;
  font-size: 12px;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.admin-link {
  font-weight: 700 !important;
}

.logout-link {
  cursor: pointer;
}
</style>
