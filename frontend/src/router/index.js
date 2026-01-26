import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import("../views/HomeView.vue"),
    },
    {
      path: "/auth",
      name: "auth",
      component: () => import("../views/AuthView.vue"),
    },
    {
      path: "/appointments",
      name: "appointments",
      component: () => import("../views/MyAppointmentsView.vue"),
    },
    {
      path: "/appointments/new",
      name: "appointment-new",
      component: () => import("../views/NewAppointmentView.vue"),
    },
    {
      path: "/my-cars",
      name: "my-cars",
      component: () => import("../views/MyCarsView.vue"),
    },
    {
      path: "/admin",
      name: "admin",
      component: () => import("../views/AdminDashboardView.vue"),
    },
  ],
})

export default router
