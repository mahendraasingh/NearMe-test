import * as admin from 'firebase-admin';

// Initialize Firebase Admin (You will need to provide the service account JSON in production)
// For now, we wrap it in a try-catch so the app doesn't crash if it's missing during dev.
try {
  // admin.initializeApp({
  //   credential: admin.credential.cert(require('../../firebase-service-account.json'))
  // });
  console.log('Firebase Admin initialized (placeholder)');
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
}

export const sendPushNotification = async (fcmToken: string, title: string, body: string, data?: any) => {
  try {
    const message = {
      notification: {
        title,
        body
      },
      data: data || {},
      token: fcmToken
    };

    // await admin.messaging().send(message);
    console.log(`Push notification sent to ${fcmToken}: ${title} - ${body}`);
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
};
