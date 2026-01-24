import { db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";

export function createAppointment({
  userId,
  name,
  phone,
  carBrand,
  carModel,
  plateNumber,
  serviceType,
  dateTime,
  notes,
}) {
  return addDoc(collection(db, "appointments"), {
    userId,
    name,
    phone,
    carBrand,
    carModel,
    plateNumber,
    serviceType,
    dateTime,
    notes: notes || "",
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export function listenMyAppointments(userId, callback) {
  const q = query(
    collection(db, "appointments"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items);
  });
}

// UPDATE: user cancels an appointment (status -> canceled)
export function cancelAppointment(id) {
  const ref = doc(db, "appointments", id);
  return updateDoc(ref, {
    status: "canceled",
    updatedAt: serverTimestamp(),
  });
}
