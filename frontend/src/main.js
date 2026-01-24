import "./assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";

import "./firebase";

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);
app.use(router);

import { useAuthStore } from "./stores/auth";
useAuthStore(pinia).init();

app.mount("#app");
