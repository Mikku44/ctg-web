import { randomUUID } from "node:crypto";
import { doc, runTransaction, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "~/lib/firebase/config";
import { pushLineMessage } from "~/lib/line.server";
import type { BookingModel } from "~/models/booking";

export async function notifyPayment(
  id: string,
  booking: BookingModel,
  amountSatang: number,
  paymentId: string,
) {
  const ref = doc(db, "bookings", id);
  // Concurrent Stripe events for one booking must use the same LINE retry key.
  const key = await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists() || snapshot.get("paymentLineSentAt")) return;
    const existing = snapshot.get("paymentLineRetryKey");
    if (existing) return existing as string;
    const retryKey = randomUUID();
    tx.update(ref, { paymentLineRetryKey: retryKey });
    return retryKey;
  });
  if (!key) return;

  const amount = (amountSatang / 100).toLocaleString("th-TH", { minimumFractionDigits: 2 });
  const text = [
    "✅ ชำระเงินสำเร็จผ่าน Stripe | Creative Tour Guru Thailand",
    `รหัสการจอง ${id}`,
    `ยอดชำระ ${amount} บาท`,
    `ทัวร์ ${booking.tourName || booking.tour || "-"}`,
    `ชื่อ ${[booking.firstName, booking.lastName].filter(Boolean).join(" ") || "-"}`,
    `จำนวนคน ${booking.people ?? "-"}`,
    `วันที่เดินทาง ${booking.date || "-"}`,
    `Phone / WhatsApp / LINE ${booking.contact || "-"}`,
    `Email ${booking.email || "-"}`,
    `เลขอ้างอิง Stripe ${paymentId}`,
    `ตรวจสอบที่ https://www.creativetourguruthailand.com/admin/bookings?id=${encodeURIComponent(id)}`,
  ].join("\n");

  const response = await pushLineMessage(text, key);
  const alreadyAccepted = response.status === 409 && response.headers.has("x-line-accepted-request-id");
  if (!response.ok && !alreadyAccepted) {
    throw new Error(`LINE payment notification failed for ${id} (${response.status})`);
  }
  await updateDoc(ref, { paymentLineSentAt: serverTimestamp() });
}
