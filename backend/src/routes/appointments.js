const express = require("express");
const { initFirebaseAdmin } = require("../config/firebaseAdmin");

const router = express.Router();

function validateCreate(body) {
  const required = ["carId", "serviceType", "dateTime"];
  const missing = required.filter((k) => !body?.[k]);
  if (missing.length) {
    return `Missing fields: ${missing.join(", ")}`;
  }
  if (typeof body.dateTime !== "string") return "dateTime must be a string (ISO or datetime-local)";
  return null;
}

async function checkAvailability(db, dateTimeString) {
  const requestedTime = new Date(dateTimeString).getTime();
  const ONE_HOUR = 60 * 60 * 1000;

  const startOfDay = new Date(dateTimeString);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(dateTimeString);
  endOfDay.setHours(23, 59, 59, 999);

  const dayPrefix = dateTimeString.split("T")[0];

  const snap = await db.collection("appointments")
    .where("status", "in", ["pending", "confirmed"])
    .where("dateTime", ">=", dayPrefix + "T00:00")
    .where("dateTime", "<=", dayPrefix + "T23:59")
    .get();

  for (const doc of snap.docs) {
    const existingTime = new Date(doc.data().dateTime).getTime();
    const diff = Math.abs(existingTime - requestedTime);

    if (diff < ONE_HOUR) {
      return false;
    }
  }

  return true;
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

    const now = new Date();
    const batch = db.batch();
    let batchCount = 0;

    const items = snap.docs.map((d) => {
      const data = d.data();
      let status = data.status;

      if (["pending", "confirmed"].includes(status)) {
        const appDate = new Date(data.dateTime);
        if (appDate <= now) {
          status = "done";
          const ref = db.collection("appointments").doc(d.id);
          batch.update(ref, { status: "done" });
          batchCount++;
        }
      }

      return { id: d.id, ...data, status };
    });

    if (batchCount > 0) {
      await batch.commit();
      console.log(`[AutoUpdate] Marked ${batchCount} appointments as DONE.`);
    }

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

    const isFree = await checkAvailability(db, req.body.dateTime);
    if (!isFree) {
      return res.status(409).json({
        message: "Nu avem locuri disponibile pentru ora solicitata. Doriti sa alegeti o alta ora?",
        errorType: "SLOT_TAKEN"
      });
    }

    const carDoc = await db.collection("cars").doc(req.body.carId).get();
    if (!carDoc.exists) {
      return res.status(404).json({ message: "Selected car not found" });
    }
    const carData = carDoc.data();
    if (carData.userId !== req.user.uid) {
      return res.status(403).json({ message: "You do not own this car" });
    }

    const payload = {
      userId: req.user.uid,
      carSnapshot: {
        id: carDoc.id,
        brand: carData.brand,
        model: carData.model,
        plateNumber: carData.plateNumber
      },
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


router.get("/admin/all", async (req, res, next) => {
  try {
    const admin = initFirebaseAdmin();
    const isAdmin = req.user.email === "admin@service.ro";

    if (!isAdmin) {
      return res.status(403).json({ message: "Access denied: Admin only" });
    }

    const db = admin.firestore();
    const snap = await db.collection("appointments")
      .orderBy("dateTime", "desc")
      .get();

    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(items);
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

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const admin = initFirebaseAdmin();
    const db = admin.firestore();

    const ref = db.collection("appointments").doc(id);
    const doc = await ref.get();

    if (!doc.exists) return res.status(404).json({ message: "Appointment not found" });

    const data = doc.data();
    if (data.userId !== req.user.uid) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await ref.delete();
    res.json({ message: "Appointment deleted" });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
