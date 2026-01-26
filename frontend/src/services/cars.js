import { authenticatedFetch } from "./api";

export async function getMyCars() {
    return authenticatedFetch("/api/cars");
}

export async function addCar(carData) {
    return authenticatedFetch("/api/cars", {
        method: "POST",
        body: JSON.stringify(carData),
    });
}

export async function updateCar(id, carData) {
    return authenticatedFetch(`/api/cars/${id}`, {
        method: "PUT",
        body: JSON.stringify(carData),
    });
}

export async function deleteCar(carId) {
    return authenticatedFetch(`/api/cars/${carId}`, {
        method: "DELETE",
    });
}
