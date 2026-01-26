import { authenticatedFetch } from "./api";

export async function createAppointment(data) {
  return authenticatedFetch("/api/appointments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMyAppointments() {
  return authenticatedFetch("/api/appointments");
}

export async function getAllAppointments() {
  return authenticatedFetch("/api/appointments/admin/all");
}

export async function cancelAppointment(id) {
  return authenticatedFetch(`/api/appointments/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "canceled" }),
  });
}

export async function deleteAppointment(id) {
  return authenticatedFetch(`/api/appointments/${id}`, {
    method: "DELETE",
  });
}
