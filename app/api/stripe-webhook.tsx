import type { ActionFunctionArgs } from "react-router";
import { stripe } from "~/lib/stripe/server";
import { notifyPayment } from "~/lib/paymentLine.server";

async function sendBookingConfirmation(booking: any) {
  if (!booking?.email) throw new Error("Booking has no customer email");

  const { createUserConfirmBooking } = await import("~/lib/templates/email");
  const apiKey = process.env.API_KEY || process.env.INTERNAL_API_KEY || process.env.VITE_API_KEY;
  const baseUrl = process.env.VITE_BASE_URL || process.env.BASE_URL;
  if (!apiKey || !baseUrl) throw new Error("Email service is not configured");

  const response = await fetch(`${baseUrl}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey },
    body: JSON.stringify({
      to: booking.email,
      cc: "creativetourguru@hotmail.com",
      subject: `Booking Confirmed: ${booking.tourName} (${booking.id})`,
      bookingQrId: booking.id,
      html: createUserConfirmBooking(booking, "cid:booking-qr@creativetourguruthailand.com"),
    }),
  });
  if (!response.ok) {
    throw new Error(`Confirmation email failed (${response.status}): ${await response.text()}`);
  }
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await request.text();

  let event: any;
  try {
    if (!webhookSecret) return new Response("Webhook not configured", { status: 500 });
    if (!sig) return new Response("Missing Stripe signature", { status: 400 });
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err: any) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    const type: string = event.type;

    if (type === "payment_intent.succeeded") {
      const pi = event.data.object as any;
      const bookingId: string | undefined = pi.metadata?.bookingId || pi.description;
      if (bookingId) {
        const { bookingService } = await import("~/services/bookingService");
        const booking: any = await bookingService.getBooking(bookingId);
        if (booking && booking.status !== "paid") {
          await bookingService.updateBooking(bookingId, {
            status: "paid",
            paymentId: pi.id,
            paymentMethod: pi.payment_method_types?.[0] || "card",
            paymentDate: new Date(pi.created * 1000).toISOString(),
          } as any);

          try {
            const updated = await bookingService.getBooking(bookingId);
            if (updated) await sendBookingConfirmation({ ...updated, tourName: updated.tourName || booking.tourName });
          } catch (error) {
            console.error("Stripe booking confirmation email failed", error);
          }
        }
        // The checkout return page may already have marked this booking paid.
        if (booking && pi.currency === "thb" && pi.amount_received > 0) {
          await notifyPayment(bookingId, booking, pi.amount_received, pi.id);
        }
      }
    }

    if (type === "invoice.paid" || type === "invoice.payment_succeeded") {
      const inv = event.data.object as any;
      const bookingId: string | undefined = inv.metadata?.bookingId || inv.metadata?.bookingID;
      if (bookingId) {
        const { bookingService } = await import("~/services/bookingService");
        const booking: any = await bookingService.getBooking(bookingId);
        if (booking && booking.status !== "paid") {
          await bookingService.updateBooking(bookingId, {
            status: "paid",
            paymentId: inv.payment_intent || inv.id,
            paymentMethod: "invoice",
            paymentDate: new Date().toISOString(),
          } as any);
          try {
            const updated = await bookingService.getBooking(bookingId);
            if (updated) await sendBookingConfirmation(updated);
          } catch (error) {
            console.error("Invoice booking confirmation email failed", error);
          }
        }
        if (booking && inv.currency === "thb" && inv.amount_paid > 0) {
          await notifyPayment(bookingId, booking, inv.amount_paid, inv.id);
        }
      }
    }

    return Response.json({ received: true });
  } catch (err: any) {
    console.error("stripe-webhook error", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function loader() {
  return new Response("stripe webhook alive", { status: 200 });
}
