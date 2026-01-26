
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
const { initFirebaseAdmin } = require("../config/firebaseAdmin");

async function test() {
    try {
        const admin = initFirebaseAdmin();
        const db = admin.firestore();
        console.log("Attempting to read 'appointments'...");
        const snap = await db.collection("appointments").limit(1).get();
        console.log("Read success. Docs found:", snap.size);

        console.log("Attempting to write test doc...");
        await db.collection("test_write").add({ timestamp: new Date() });
        console.log("Write success.");
    } catch (e) {
        console.error("Error:", e);
    }
}
test();
