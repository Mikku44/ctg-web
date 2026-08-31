import type { ActionFunctionArgs } from "react-router";
import { stripe } from "~/lib/stripe/server";
import { bookingService } from "~/services/bookingService";

export async function action({ request }: ActionFunctionArgs) {
  try {
    const body = await request.json();
    const { bookingId, amount: clientAmount, description } = body as {
      bookingId?: string;
      amount?: number;
      description?: string;
    };

    const bid = bookingId || description;
    if (!bid) {
      return Response.json({ message: "Missing bookingId", error: true }, { status: 400 });
    }

    let amountTHB: number | null = null;

    try {
      const booking = await bookingService.getBooking(bid);
      if (booking) {
        if (booking.status === "paid" || booking.status === "invoiced") {
          return Response.json({ message: "Booking already paid or invoiced", error: true }, { status: 400 });
        }
        amountTHB = booking.totalDepositPrice && booking.totalDepositPrice > 0 ? booking.totalDepositPrice : booking.totalPrice;
      }
    } catch {}

    if (amountTHB == null || amountTHB <= 0) {
      if (clientAmount && clientAmount > 0) amountTHB = clientAmount;
      else return Response.json({ message: "Invalid amount", error: true }, { status: 400 });
    }

    if (amountTHB <= 0) {
      return Response.json({ message: "Invalid amount", error: true }, { status: 400 });
    }

    const amountSatang = Math.round(amountTHB * 100);

    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount: amountSatang,
        currency: "thb",
        description: bid,
        automatic_payment_methods: { enabled: true },
        metadata: { bookingId: bid },
      },
      { idempotencyKey: `pi_${bid}_${amountSatang}` }
    );

    return Response.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (error: any) {
    return Response.json({ message: "Failed to create payment intent", error: error?.message || String(error) }, { status: 500 });
  }
}
