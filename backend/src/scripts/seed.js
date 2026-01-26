const { faker } = require("@faker-js/faker");
const dotenv = require("dotenv");
const path = require("path");

// Load Envs
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { initFirebaseAdmin } = require("../config/firebaseAdmin");

async function clearCollection(db, collectionPath) {
  const batch = db.batch();
  const snapshot = await db.collection(collectionPath).limit(500).get();

  if (snapshot.size === 0) return;

  console.log(`Deleting ${snapshot.size} docs from ${collectionPath}...`);
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();

  // Recursively delete if more remain (simple implementation)
  if (snapshot.size === 500) await clearCollection(db, collectionPath);
}

async function seedData() {
  console.log("🌱 Starting Targeted Seed...");
  try {
    const admin = initFirebaseAdmin();
    const db = admin.firestore();
    const auth = admin.auth();

    // 1. Clear existing data
    await clearCollection(db, "cars");
    await clearCollection(db, "appointments");
    console.log("✅ Cleared collections.");

    // 2. Get Users
    const listUsersResult = await auth.listUsers(10);
    const users = listUsersResult.users;

    if (users.length < 2) {
      console.log("⚠️ Need at least 2 users in Auth to run this scenario. Please register 2 users first.");
      process.exit(1);
    }

    const user1 = users[0];
    const user2 = users[1];

    console.log(`Scenario for User 1: ${user1.email} (3 cars, 2 appointments)`);
    console.log(`Scenario for User 2: ${user2.email} (2 cars, 3 appointments)`);

    const batch = db.batch();

    // --- Helper to create car ---
    const createCar = (uid) => {
      const carRef = db.collection("cars").doc();
      const car = {
        userId: uid,
        brand: faker.vehicle.manufacturer(),
        model: faker.vehicle.model(),
        year: faker.date.past({ years: 10 }).getFullYear(),
        plateNumber: faker.string.alphanumeric(3).toUpperCase() + "-" + faker.string.numeric(2) + "-" + faker.string.alpha(3).toUpperCase(),
        vin: faker.vehicle.vin(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      batch.set(carRef, car);
      // Return data + id for linking
      return { id: carRef.id, ...car };
    };

    // --- Helper to create appointment ---
    const createApp = (uid, car) => {
      const appRef = db.collection("appointments").doc();
      const app = {
        userId: uid,
        // Embed car snapshot
        carSnapshot: {
          id: car.id,
          brand: car.brand,
          model: car.model,
          plateNumber: car.plateNumber
        },
        serviceType: faker.helpers.arrayElement(["Revizie", "Diagnoză", "Schimb Ulei", "Frâne"]),
        dateTime: faker.date.future().toISOString().slice(0, 16), // simple format
        notes: faker.helpers.arrayElement([
          "Se aude un zgomot ciudat la motor.",
          "Doresc și verificare plăcuțe frână.",
          "Masina tremură la viteză mare.",
          "Martor bord aprins.",
          "Am nevoie de mașină gata până la ora 16:00.",
          "Verificare generală înainte de concediu.",
          ""
        ]),
        status: faker.helpers.arrayElement(["pending", "confirmed", "done"]),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      batch.set(appRef, app);
    };

    // --- User 1 Logic ---
    const u1Cars = [];
    for (let i = 0; i < 3; i++) u1Cars.push(createCar(user1.uid));

    for (let i = 0; i < 2; i++) {
      const randomCar = faker.helpers.arrayElement(u1Cars);
      createApp(user1.uid, randomCar);
    }

    // --- User 2 Logic ---
    const u2Cars = [];
    for (let i = 0; i < 2; i++) u2Cars.push(createCar(user2.uid));

    for (let i = 0; i < 3; i++) {
      const randomCar = faker.helpers.arrayElement(u2Cars);
      createApp(user2.uid, randomCar);
    }

    await batch.commit();
    console.log("✅ Seed scenario completed successfully!");

  } catch (e) {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  }
}

seedData();
