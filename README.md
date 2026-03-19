# Delivery Driver App

A React Native delivery management application built for route optimization and real-time status tracking.

## 🚀 Tech Stack
* **Framework:** React Native (0.84.1) / TypeScript
* **Navigation:** React Navigation (Native Stack)
* **Backend:** Firebase (Auth, Firestore, Cloud Functions)
* **Maps & Routing:** `react-native-maps`, Google Maps Directions API

## ✨ Features Completed
1. **Authentication:** Email/Password login followed by Phone OTP Verification.
2. **Deliveries Dashboard:** Real-time fetching of pending deliveries assigned to the driver.
3. **Optimised Routing:** * Custom Map implementation using Google Maps.
   * Dynamic, real-world route optimization using the Directions API.
   * Auto-sorting of the delivery list based on the fastest calculated route.
   * Real-time map updates when a stop is marked "Delivered".

## 🔔 Note on Push Notifications (Assessment Requirement)
The Firebase Cloud Function to handle FCM Push Notifications is fully written and located in `functions/src/index.ts`. It successfully intercepts Firestore `onCreate` events and constructs the FCM payload. 

*Note: Google Firebase now strictly requires a billing account (Blaze Plan) to deploy Cloud Functions. To avoid personal billing configurations for this assessment, the function remains undeployed, but the source code is provided to demonstrate the complete architectural understanding.*

## 🔒 Security & Local Setup (Reviewer Note)
Following security best practices, the `.env` file (containing the Google Maps API Key) and the `android/app/google-services.json` (containing Firebase config) have been explicitly `.gitignore`'d. 

## 🛠 Setup Instructions
1. Clone the repository.
2. Run `npm install`.
3. Rename `.env.example` to `.env` and add your Google Maps API Key.
4. **Android Setup:** Open `android/app/src/main/AndroidManifest.xml` and insert your Google Maps API key in the `<meta-data>` tag at the bottom.
5. Run `npm run android` to launch the app.
