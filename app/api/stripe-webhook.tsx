import type { ActionFunctionArgs } from "react-router";
import { stripe } from "~/lib/stripe/server";

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await request.text();

  let event: any;
  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } else {
      event = JSON.parse(rawBody);
    }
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
            const { createUserConfirmBooking } = await import("~/lib/templates/email");
            const { db } = await import("~/lib/firebase/config");
            const updated = await bookingService.getBooking(bookingId);
            if (updated) {
              const html = createUserConfirmBooking({ ...updated, tourName: updated.tourName || booking.tourName } as any);
              const VALID_API_KEY = process.env.API_KEY || "uiouoilakjddaljsawfhalsdfhjakle";
              const baseUrl = process.env.VITE_BASE_URL || process.env.BASE_URL;
              if (baseUrl) {
                await fetch(`${baseUrl}/api/send-email`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json", "x-api-key": VALID_API_KEY },
                  body: JSON.stringify({ to: updated.email, cc: "creativetourguru@hotmail.com", subject: `Booking Confirmed: ${updated.tourName} (${updated.id})`, html }),
                });
              }
            }
          } catch {}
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
