import type { ActionFunctionArgs } from "react-router";
import { stripe } from "~/lib/stripe/server";

export async function action({ request }: ActionFunctionArgs) {
  try {
    const body = await request.json();
    const { amount, description, email, date, bookingId, bill_to } = body as {
      amount: number;
      description?: string;
      email?: string;
      date?: string;
      bookingId?: string;
      bill_to?: string;
    };

    if (bookingId) {
      try {
        const { bookingService } = await import("~/services/bookingService");
        const booking: any = await bookingService.getBooking(bookingId);
        if (booking) {
          const expected = (booking.totalDepositPrice || booking.totalPrice) * 100;
          if (expected && Math.abs(Number(amount) - Number(expected)) > 1) {
            return Response.json({ message: "Amount mismatch.", error: true }, { status: 400 });
          }
          if (booking.status === "paid" || booking.status === "invoiced") {
            return Response.json({ message: "Booking already processed.", error: true }, { status: 400 });
          }
        }
      } catch {}
    }

    if (!amount || amount <= 0) {
      return Response.json({ message: "Invalid amount. Please contact support.", error: true }, { status: 400 });
    }

    let customerId: string;
    if (email) {
      const existing = await stripe.customers.list({ email, limit: 1 });
      if (existing.data.length > 0) {
        customerId = existing.data[0].id;
      } else {
        const customer = await stripe.customers.create({
          email: email || undefined,
          description: bill_to || "Tour booking customer [from CTG Web]",
        });
        customerId = customer.id;
      }
    } else {
      const customer = await stripe.customers.create({
        description: bill_to || "Tour booking customer [from CTG Web]",
      });
      customerId = customer.id;
    }

    const bookingDate = date ? new Date(date) : new Date();
    const today = new Date();
    const dueDate = new Date(bookingDate);
    dueDate.setDate(dueDate.getDate() - 2);
    const diffTime = dueDate.getTime() - today.getTime();
    let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) diffDays = 0;
    if (diffDays > 30) diffDays = 30;

    const invoice = await stripe.invoices.create({
      customer: customerId,
      collection_method: "send_invoice",
      days_until_due: diffDays,
      metadata: bookingId ? { bookingId } : undefined,
    });

    await stripe.invoiceItems.create({
      customer: customerId,
      amount,
      invoice: invoice.id,
      currency: "thb",
      description: description || "Custom booking payment",
    });

    const finalInvoice = await stripe.invoices.sendInvoice(invoice.id);

    return Response.json({
      message: "Invoice created successfully",
      invoiceId: invoice.id,
      invoiceUrl: (finalInvoice as any).hosted_invoice_url || (finalInvoice as any).invoice_pdf,
      hostedUrl: (finalInvoice as any).hosted_invoice_url,
    });
  } catch (error: any) {
    console.error("Stripe invoice error:", error);
    return Response.json({ message: "Something went wrong, please contact support.", error: error?.message || String(error) }, { status: 500 });
  }
}
