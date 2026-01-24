import { defineStore } from "pinia";
import { auth } from "../firebase";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null,
    loading: true,
    error: null,
    _unsub: null,
    _initialized: false,
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    uid: (state) => state.user?.uid || null,
    email: (state) => state.user?.email || null,
  },

  actions: {
    init() {
      // nu pornim de 2 ori listener-ul
      if (this._initialized) return;
      this._initialized = true;

      // dacă exista deja, închidem
      if (this._unsub) this._unsub();

      this.loading = true;
      this._unsub = onAuthStateChanged(
        auth,
        (user) => {
          this.user = user;
          this.loading = false;
        },
        (err) => {
          console.error("onAuthStateChanged error:", err);
          this.error = err?.message || "Auth state error";
          this.user = null;
          this.loading = false;
        }
      );
    },

    async register(email, password) {
      this.error = null;
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch (e) {
        this.error = e?.message || "Register failed";
        throw e;
      }
    },

    async login(email, password) {
      this.error = null;
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (e) {
        this.error = e?.message || "Login failed";
        throw e;
      }
    },

    async logout() {
      this.error = null;
      try {
        await signOut(auth);
      } catch (e) {
        this.error = e?.message || "Logout failed";
        throw e;
      }
    },
  },
});
