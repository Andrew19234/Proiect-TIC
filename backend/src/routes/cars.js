const express = require("express");
const { initFirebaseAdmin } = require("../config/firebaseAdmin");

const router = express.Router();

function validateCar(body) {
    const required = ["brand", "model", "year", "plateNumber", "vin"];
    const missing = required.filter((k) => !body?.[k]);
    if (missing.length) {
        return `Missing fields: ${missing.join(", ")}`;
    }
    if (typeof body.year !== "number" || body.year < 1900 || body.year > new Date().getFullYear() + 1) {
        return "Invalid year";
    }
    return null;
}

router.get("/", async (req, res, next) => {
    try {
        const admin = initFirebaseAdmin();
        const db = admin.firestore();

        const snap = await db
            .collection("cars")
            .where("userId", "==", req.user.uid)
            .orderBy("createdAt", "desc")
            .get();

        const cars = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        res.json(cars);
    } catch (e) {
        next(e);
    }
});

router.post("/", async (req, res, next) => {
    try {
        const err = validateCar(req.body);
        if (err) return res.status(400).json({ message: err });

        const admin = initFirebaseAdmin();
        const db = admin.firestore();

        const payload = {
            userId: req.user.uid,
            brand: req.body.brand,
            model: req.body.model,
            year: req.body.year,
            plateNumber: req.body.plateNumber,
            vin: req.body.vin,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        const docRef = await db.collection("cars").add(payload);
        res.status(201).json({ id: docRef.id, ...payload });
    } catch (e) {
        next(e);
    }
});

router.put("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const err = validateCar(req.body);
        if (err) return res.status(400).json({ message: err });

        const admin = initFirebaseAdmin();
        const db = admin.firestore();

        const ref = db.collection("cars").doc(id);
        const doc = await ref.get();

        if (!doc.exists) return res.status(404).json({ message: "Car not found" });

        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const updatePayload = {
            brand: req.body.brand,
            model: req.body.model,
            year: req.body.year,
            plateNumber: req.body.plateNumber,
            vin: req.body.vin,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        await ref.update(updatePayload);
        res.json({ id, ...updatePayload });
    } catch (e) {
        next(e);
    }
});

router.delete("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const admin = initFirebaseAdmin();
        const db = admin.firestore();

        const ref = db.collection("cars").doc(id);
        const doc = await ref.get();

        if (!doc.exists) return res.status(404).json({ message: "Car not found" });

        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ message: "Forbidden" });
        }

        await ref.delete();
        res.json({ message: "Car deleted" });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
