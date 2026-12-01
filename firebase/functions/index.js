/**
 * Firebase Cloud Functions (Optional Backend for Trusted Operations)
 * - deleteCustomerAccount: Safely deletes a user from Firebase Auth + Firestore
 * - setAdminClaim: Assigns custom admin claim (run securely by project owner)
 * - onNewBookingNotify: Example hook for WhatsApp Business API integration
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');

admin.initializeApp();

exports.deleteCustomerAccount = onCall(async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Hanya admin utama yang dapat menghapus akun.');
  }
  const { targetUid } = request.data;
  if (!targetUid) {
    throw new HttpsError('invalid-argument', 'targetUid wajib diisi.');
  }

  await admin.auth().deleteUser(targetUid);
  await admin.firestore().collection('users').doc(targetUid).delete();
  return { success: true, deletedUid: targetUid };
});

exports.onNewBookingNotify = onDocumentCreated('bookings/{bookingId}', async (event) => {
  const booking = event.data?.data();
  if (!booking) return;

  // Placeholder for WhatsApp Business Cloud API integration.
  // Configure WHATSAPP_TOKEN and WHATSAPP_PHONE_ID in Firebase Secrets before enabling.
  console.log(`New booking created: ${booking.bookingCode}`);
});
