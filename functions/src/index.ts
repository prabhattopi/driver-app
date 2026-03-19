import {onDocumentCreated} from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

admin.initializeApp();

export const onNewDeliveryAssigned = onDocumentCreated(
  "deliveries/{deliveryId}",
  async (event) => {
    const snap = event.data;
    if (!snap) {
      console.log("No data associated with this event.");
      return;
    }

    const deliveryData = snap.data();
    const driverId = deliveryData.driverId;

    if (!driverId) {
      console.log("No driver assigned to this delivery.");
      return;
    }

    try {
      // 1. Look up the driver's FCM Token from the 'drivers' collection
      const driverRef = admin.firestore().collection("drivers").doc(driverId);
      const driverDoc = await driverRef.get();
      const driverData = driverDoc.data();

      if (!driverData || !driverData.fcmToken) {
        console.log(`No FCM token found for driver: ${driverId}`);
        return;
      }

      const fcmToken = driverData.fcmToken;
      const msgBody = `Dropoff for ${deliveryData.customerName} ` +
        `at ${deliveryData.address}`;

      // 2. Construct the Push Notification payload
      const message = {
        notification: {
          title: "New Delivery Assigned! 📦",
          body: msgBody,
        },
        data: {
          deliveryId: event.params.deliveryId,
          type: "NEW_DELIVERY",
        },
        token: fcmToken,
      };

      // 3. Send it via Firebase Cloud Messaging
      const response = await admin.messaging().send(message);
      console.log("Successfully sent notification:", response);
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  }
);
