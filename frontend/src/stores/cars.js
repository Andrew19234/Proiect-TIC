import { defineStore } from "pinia";
import { getMyCars, addCar, deleteCar, updateCar } from "../services/cars";

export const useCarsStore = defineStore("cars", {
    state: () => ({
        cars: [],
        loading: false,
        error: null,
    }),

    actions: {
        async fetchCars() {
            this.loading = true;
            this.error = null;
            try {
                this.cars = await getMyCars();
            } catch (e) {
                if (e.message.includes("Failed to fetch")) {
                    this.error = "Serverul nu răspunde. Verifică dacă Backend-ul pornit.";
                } else {
                    this.error = "Nu am putut încărca lista de mașini.";
                }
            } finally {
                this.loading = false;
            }
        },

        async addCar(carData) {
            this.error = null;
            try {
                const newCar = await addCar(carData);
                this.cars.unshift(newCar);
            } catch (e) {
                if (e.message.includes("Failed to fetch")) {
                    this.error = "Eroare de conexiune la server.";
                } else if (e.message.includes("403")) {
                    this.error = "Nu ai permisiunea necesară.";
                } else if (e.message.includes("404")) {
                    this.error = "Resursa nu a fost găsită.";
                } else {
                    this.error = "Eroare la adăugarea mașinii. Verifică datele.";
                }
                throw e;
            }
        },

        async updateCar(id, carData) {
            this.error = null;
            try {
                const updated = await updateCar(id, carData);
                const index = this.cars.findIndex(c => c.id === id);
                if (index !== -1) {
                    this.cars[index] = { ...this.cars[index], ...updated };
                }
            } catch (e) {
                this.error = e.message || "Eroare la actualizarea mașinii.";
                throw e;
            }
        },

        async removeCar(carId) {
            this.error = null;
            try {
                await deleteCar(carId);
                this.cars = this.cars.filter((c) => c.id !== carId);
            } catch (e) {
                this.error = e.message;
                throw e;
            }
        },
    },
});
