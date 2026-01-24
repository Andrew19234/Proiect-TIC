const express = require("express");
const { initFirebaseAdmin } = require("../config/firebaseAdmin");

const router = express.Router();

function validateCreate(body) {
  const required = ["name", "phone", "carBrand", "carModel", "plateNumber", "serviceType", "dateTime"];
  const missing = required.filter((k) => !body?.[k]);
  if (missing.length) {
    return `Missing fields: ${missing.join(", ")}`;
  }
  if (typeof body.dateTime !== "string") return "dateTime must be a string (ISO or datetime-local)";
  return null;
}


router.get("/", async (req, res, next) => {
  try {
    const admin = initFirebaseAdmin();
    const db = admin.firestore();

    const snap = await db
      .collection("appointments")
      .where("userId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();

    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(items);
  } catch (e) {
    next(e);
  }
});


router.post("/", async (req, res, next) => {
  try {
    const err = validateCreate(req.body);
    if (err) return res.status(400).json({ message: err });

    const admin = initFirebaseAdmin();
    const db = admin.firestore();

    const payload = {
      userId: req.user.uid,
      name: req.body.name,
      phone: req.body.phone,
      carBrand: req.body.carBrand,
      carModel: req.body.carModel,
      plateNumber: req.body.plateNumber,
      serviceType: req.body.serviceType,
      dateTime: req.body.dateTime,
      notes: req.body.notes || "",
      status: "pending",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await db.collection("appointments").add(payload);
    res.status(201).json({ id: docRef.id, ...payload });
  } catch (e) {
    next(e);
  }
});


router.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (status !== "canceled") {
      return res.status(400).json({ message: "Only status='canceled' is allowed for users" });
    }

    const admin = initFirebaseAdmin();
    const db = admin.firestore();

    const ref = db.collection("appointments").doc(id);
    const doc = await ref.get();

    if (!doc.exists) return res.status(404).json({ message: "Appointment not found" });

    const data = doc.data();
    if (data.userId !== req.user.uid) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await ref.update({
      status: "canceled",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
