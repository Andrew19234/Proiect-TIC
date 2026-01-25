import { faker } from "@faker-js/faker";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function seedMyAppointments(count = 5) {
  const uid = window.__firebaseAuth?.currentUser?.uid;
  if (!uid) throw new Error("Not logged in (auth.currentUser is null).");

  const serviceTypes = ["Revizie", "Diagnoză", "Frâne", "Schimb ulei", "Altul"];

  for (let i = 0; i < count; i++) {
    const dt = faker.date.soon({ days: 30 });
    const dateTime = dt.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm

    await addDoc(collection(db, "appointments"), {
      userId: uid,
      name: faker.person.fullName(),
      phone: faker.phone.number("07########"),
      carBrand: faker.vehicle.manufacturer(),
      carModel: faker.vehicle.model(),
      plateNumber: faker.vehicle.vrm(),
      serviceType: faker.helpers.arrayElement(serviceTypes),
      dateTime,
      notes: faker.lorem.sentence(),
      status: "pending",
      createdAt: serverTimestamp(),
    });
  }

  return { ok: true, uid, created: count };
}
