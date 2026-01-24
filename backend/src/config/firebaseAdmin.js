const admin = require("firebase-admin");
const path = require("path");

let app;

function initFirebaseAdmin() {
  if (app) return admin;

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!serviceAccountPath) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_PATH missing in .env");
  }

  const serviceAccount = require(path.resolve(serviceAccountPath));

  app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  return admin;
}

module.exports = { initFirebaseAdmin };
