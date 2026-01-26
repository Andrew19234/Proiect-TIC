# Proiect TIC - Aplicație Service Auto

O aplicație Full-Stack (Vue.js + Node.js) pentru gestionarea programărilor la un service auto, cu funcționalități de administrare a garajului personal ("My Garage").

Proiect realizat pentru materia **Tehnologia Informației și a Comunicațiilor**.

## 🛠️ Tehnologii Utilizate

### Frontend
- **Vue.js 3** (Composition API, `<script setup>`)
- **Vite** (Build tool)
- **Pinia** (State Management)
- **Vue Router** (Navigare)
- **CSS** (Stilizare custom)

### Backend
- **Node.js** & **Express** (API Server)
- **Firebase Admin SDK** (Comunicare securizată cu baza de date)
- **Middleware-uri:** `cors`, `helmet`, `morgan`.

### Bază de Date & Servicii
- **Google Firebase Firestore** (NoSQL Database)
- **Firebase Authentication** (Autentificare utilizatori)

## ✨ Funcționalități Cheie

1.  **Autentificare:** Înregistrare și Logare securizată.
2.  **Garajul Meu (Obiecte Relaționate):**
    - Utilizatorii își pot defini propriile mașini (Marcă, Model, Nr. Înmatriculare).
    - **CRUD Complet:** Adăugare, Vizualizare, Editare, Ștergere.
3.  **Programări Service:**
    - Creare programare legată de o mașină din garaj.
    - **NoSQL Modeling:** Detaliile mașinii sunt salvate ca "snapshot" în programare (istoric neschimbat).
    - Vizualizare istoric programări (sortate după status și dată).
    - Update: Anulare programări active.
    - Delete: Ștergere programări vechi din istoric.
4.  **Panou Admin:**
    - Interfață dedicată pentru administrator.
    - Vizualizare globală a tuturor programărilor din sistem.
5.  **Generare Date (Seed):**
    - Script automatizat pentru popularea bazei de date cu date de test (Mașini, Programări) folosind librăria `faker`.

## 🚀 Instalare și Rulare

Urmează pașii de mai jos pentru a rula proiectul local.

### 1. Configurare Backend

Intră în folderul `backend`:
```bash
cd backend
npm install
```

Asigură-te că ai fișierul `.env` configurat și cheia de service account în `backend/secrets/serviceAccountKey.json`.

Pornește serverul:
```bash
npm run dev
# Serverul va rula pe http://localhost:3001
```

### 2. Configurare Frontend

Intră în folderul `frontend` (într-un terminal separat):
```bash
cd frontend
npm install
```

Pornește aplicația:
```bash
npm run dev
# Aplicația va fi accesibilă la http://localhost:5173
```

## 🧪 Populare Bază de Date (Seed)

Pentru a genera date de test (scenariu: Useri cu mașini și programări):

1.  Asigură-te că ai creat cel puțin 2 utilizatori prin interfața de Login/Register.
2.  Din folderul `backend`, rulează:

```bash
node src/scripts/seed.js
```

## 🔒 Securitate

Accesul la date este securizat atât la nivel de Backend (validare token, verificare proprietar mașină), cât și la nivel de Firestore Rules (`firestore.rules`).

---
**Student:** [Numele Tau]
**Grupa:** [Grupa Ta]
