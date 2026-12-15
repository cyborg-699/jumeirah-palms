// Append to functions/index.js, then: firebase deploy --only functions:notifyGuestOfStay
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const adminApp = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
if (!adminApp.getApps().length) adminApp.initializeApp();

exports.notifyGuestOfStay = onDocumentWritten("stays/{ref}", async (event) => {
  const before = event.data.before.exists ? event.data.before.data() : null;
  const after = event.data.after.exists ? event.data.after.data() : null;
  if (!after || (before && before.status === after.status)) return;
  if (!["confirmed", "cancelled"].includes(after.status)) return;
  const ref = event.params.ref;
  const snap = await getFirestore().collection(`pushTokens/${ref}/devices`).get();
  if (snap.empty) return;
  const fmt = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const dates = `${fmt(after.checkIn)} to ${fmt(after.checkOut)}`;
  const ok = after.status === "confirmed";
  await Promise.all(snap.docs.map(async (doc) => {
    const name = doc.get("name");
    try {
      await getMessaging().send({
        token: doc.id,
        data: {
          title: ok ? "Booking confirmed" : "Booking cancelled",
          body: ok
            ? `Thank you${name ? " " + name : ""} for booking a stay at Jumeirah Palms and Resort for ${dates}. Tap to print your receipt.`
            : `Your booking ${ref} at Jumeirah Palms and Resort for ${dates} was cancelled.`,
          tag: ref + after.status,
          path: `./#/${ok ? "receipt/" + ref : "track?ref=" + ref}`
        },
        webpush: { headers: { Urgency: "high" } }
      });
    } catch (e) {
      if (["messaging/registration-token-not-registered", "messaging/invalid-registration-token"].includes(e.code)) await doc.ref.delete();
      else console.error(e);
    }
  }));
});
