# Link Mobile 💬

> Application mobile de messagerie en temps réel pour étudiants de l'**ENSPD — Université de Douala** 🇨🇲

![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=flat&logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?style=flat&logo=expo&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-10.x-FFCA28?style=flat&logo=firebase&logoColor=white)
![Android](https://img.shields.io/badge/Android-APK-3DDC84?style=flat&logo=android&logoColor=white)

---

## 📱 Télécharger l'application

👉 **[Télécharger l'APK Android](https://expo.dev/accounts/gattdaniel/projects/Link/builds/673318f2-b325-4334-abe2-439321087b0a)**

> ⚠️ Activer **"Sources inconnues"** dans les paramètres Android avant l'installation.

---

## 📸 Aperçu

| Home                           | Department                                 | Inbox                            | Settings                               |
| ------------------------------ | ------------------------------------------ | -------------------------------- | -------------------------------------- | ----------------------------------------- |
| ![Home](screenshots/home.jpeg) | ![Department](screenshots/department.jpeg) | ![Inbox](screenshots/inbox.jpeg) | ![Settings](screenshots/settings.jpeg) | ![Settings](screenshots/privatechat.jpeg) |

---

## ✨ Fonctionnalités

- 💬 **Chat global** — espace de discussion ouvert à tous les étudiants
- 🏛️ **Chat par département** — discussions réservées à chaque département
- 🔒 **Chat privé** — conversations en tête-à-tête entre étudiants
- 👤 **Profil utilisateur** — photo, nom, matricule, département, niveau
- 🟢 **Statut en ligne** — indicateur temps réel de présence
- 📷 **Partage multimédia** — images, vidéos et fichiers
- 🔔 **Temps réel** — synchronisation instantanée Firebase
- ⭐ **Favoris** — sauvegarde des messages importants
- ✏️ **Modifier/Supprimer** — gestion de ses propres messages
- 🔐 **Authentification** — inscription et connexion sécurisées

---

## 🛠️ Technologies

| Technologie        | Rôle                       |
| ------------------ | -------------------------- |
| React Native       | Interface mobile           |
| Expo SDK 54        | Framework et outils        |
| Firebase Auth      | Authentification           |
| Firebase Firestore | Base de données temps réel |
| Cloudinary         | Hébergement médias         |
| EAS Build          | Génération APK             |

---

## 🚀 Version Web

La version web de Link est également disponible :

👉 **[link-enspd.netlify.app](https://link-enspd.netlify.app)**

---

## ⚙️ Installation locale

### Prérequis

- Node.js v18+
- Expo CLI
- Compte Firebase
- Compte Cloudinary

```bash
# 1. Cloner le projet
git clone https://github.com/gattdaniel/Link-mobile.git
cd Link-mobile

# 2. Installer les dépendances
npm install --legacy-peer-deps

# 3. Lancer l'application
npx expo start
```

### Scanner le QR code avec **Expo Go** sur votre téléphone

---

## 📁 Structure du projet

```
Link-mobile/
├── screens/
│   ├── Home.js           ← Chat global
│   ├── Department.js     ← Chat département
│   ├── Inbox.js          ← Messages privés
│   ├── Privatechat.js    ← Chat privé
│   ├── Setting.js        ← Paramètres
│   └── Profil.js         ← Profil utilisateur
├── components/
│   ├── MessagesItem.js   ← Composant message
│   ├── ComposeMessageModal.jsx ← Modal envoi
│   ├── FloatingButton.js ← Bouton flottant
│   └── Upload.js         ← Upload Cloudinary
├── navigation/
│   └── Welcome3.js       ← Navigation principale
├── Context/
│   └── AuthContext.js    ← Authentification
└── firebase/
    └── firebase.js       ← Configuration Firebase
```

---

## 👨‍💻 Auteur

**TAMDIENG TCHABDA GUY ALAIN**
Matricule : 22I00690
ENSPD — Université de Douala
Master 1 Génie Logiciel — 2025/2026

[![GitHub](https://img.shields.io/badge/GitHub-gattdaniel-181717?style=flat&logo=github)](https://github.com/gattdaniel)

---

## 📄 Licence

Projet académique — ENSPD Douala 2025–2026
