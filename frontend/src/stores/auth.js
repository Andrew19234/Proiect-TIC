import { defineStore } from "pinia";
import { auth } from "../firebase";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

function mapAuthError(errCode) {
  switch (errCode) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email sau parolă incorectă.";
    case "auth/email-already-in-use":
      return "Acest email este deja folosit.";
    case "auth/weak-password":
      return "Parola trebuie să aibă minim 6 caractere.";
    case "auth/invalid-email":
      return "Formatul email-ului este invalid.";
    case "auth/too-many-requests":
      return "Prea multe încercări. Încearcă mai târziu.";
    default:
      return "A apărut o eroare. Încearcă din nou.";
  }
}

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
    isAdmin: (state) => state.user?.email === "admin@service.ro",
  },

  actions: {
    init() {
      if (this._initialized) return;
      this._initialized = true;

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
          this.error = "Eroare de conexiune la autentificare.";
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
        this.error = mapAuthError(e.code);
        throw e;
      }
    },

    async login(email, password) {
      this.error = null;
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (e) {
        this.error = mapAuthError(e.code);
        throw e;
      }
    },

    async logout() {
      this.error = null;
      try {
        await signOut(auth);
      } catch (e) {
        console.error(e);
      }
    },
  },
});
