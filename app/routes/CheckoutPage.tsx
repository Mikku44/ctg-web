// CheckoutPage.tsx
import { useEffect, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { VscBracketError, VscError } from "react-icons/vsc";
import { Link, useSearchParams } from "react-router";
import { Calendar, CheckCircle, Download, FileWarning, Mail, MapPin, Phone } from "lucide-react";
import { FaEnvelopeOpenText, FaLine, FaWhatsapp } from "react-icons/fa";
import { type Tour } from "~/models/tour";
import { type BookingModel } from "~/models/booking";
import { bookingService } from "~/services/bookingService";
import { tourService } from "~/services/tourService";
import type { Route } from "./+types/CheckoutPage";
import { toast } from "sonner";
import { Terms } from "./terms-of-use";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
const getPayableAmount = (b: Pick<BookingModel, "totalPrice" | "totalDepositPrice">) => (b.totalDepositPrice && b.totalDepositPrice > 0 ? b.totalDepositPrice : b.totalPrice);
const isPricePending = (b: Pick<BookingModel, "totalPrice" | "totalDepositPrice">) => getPayableAmount(b) <= 0;

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Checkout - Creative Tour Guru" },
    { name: "description", content: "checkout  page" },
  ];
}


export default function CheckoutPage() {

  const [clientSecret, setClientSecret] = useState("");
  const [showTerms, setShowTerms] = useState(true);
  const [booking, setBooking] = useState<BookingModel | null>();
  const [tourDetail, setTourDetail] = useState<Tour | null>();
  const [isError, setIsError] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("id")



  const GUIDE_FALLBACK: Tour = {
    id: "guide-service",
    title: "Guide Service – Private & Flexible",
    slug: "guide-service",
    description: "Private licensed guide service",
    duration: "",
    location: "Thailand",
    price_from: 0,
    note: [],
    itinerary: [],
    program_detail: "",
    tour_include: [],
    not_include: [],
    cancellation_policy: [],
    category_id: "guide-service",
    featured_image: "/images/album911 (68).jpg",
    status: "published",
    created_at: new Date() as any,
    updated_at: new Date() as any,
  } as unknown as Tour;

  const BOAT_FALLBACK: Tour = {
    id: "boat-service",
    title: "Private Boat & Longtail Boat Charter",
    slug: "boat-service",
    description: "Private boat charter service",
    duration: "",
    location: "Bangkok",
    price_from: 0,
    note: [],
    itinerary: [],
    program_detail: "",
    tour_include: [],
    not_include: [],
    cancellation_policy: [],
    category_id: "boat-service",
    featured_image: "/images/longtail.jpg",
    status: "published",
    created_at: new Date() as any,
    updated_at: new Date() as any,
  } as unknown as Tour;

  const getFallbackTour = (tourId: string): Tour | null => {
    if (tourId === "guide-service") return GUIDE_FALLBACK;
    if (tourId === "boat-service") return BOAT_FALLBACK;
    return null;
  };

  const lastPriceRef = useRef<number | null>(null);
  const lastStatusRef = useRef<string | null>(null);

  useEffect(() => {
    if (!query) return;

    const handleBooking = (result: BookingModel | null) => {
      if (!result) return;
      const fallback = getFallbackTour(result.tour);
      if (fallback) setTourDetail(fallback);
      else tourService.getById(result.tour).then(tour => { setTourDetail(tour || GUIDE_FALLBACK as any) });
      setBooking(result);

      const isTerminal = result.status === "paid" || result.status === "invoiced";
      if (isTerminal) {
        lastPriceRef.current = null;
        lastStatusRef.current = result.status;
        return;
      }
      if (result.status === "wait") {
        const isGuideWaitPending = ["guide-service","boat-service"].includes(result.tour) ? getPayableAmount(result) <= 0 : true;
        if (isGuideWaitPending) {
          lastPriceRef.current = null;
          lastStatusRef.current = result.status;
          return;
        }
      }

      const priceKey = getPayableAmount(result);
      if (lastPriceRef.current === priceKey && lastStatusRef.current === result.status) return;
      lastPriceRef.current = priceKey;
      lastStatusRef.current = result.status;

      fetch("/api/payment-intent", {
        method: "POST",
        body: JSON.stringify({ bookingId: result.id }),
        headers: { "Content-Type": "application/json" },
      })
        .then((res) => res.json())
          .then((data) => {
          if (data.message) {
            const isInvalidAmount = data.message.includes("Invalid amount");
            toast.error(data.message);
            if (!isInvalidAmount) setIsError(true);
            return;
          }
          setIsError(false);
          setClientSecret(data.clientSecret)
        }).catch(() => { toast.error("Payment service unavailable"); });
    };

    const unsub = bookingService.listenBooking(
      query,
      (result) => handleBooking(result),
      () => {
        bookingService.getBooking(query).then(handleBooking);
      }
    );

    const pollId = window.setInterval(() => {
      bookingService.getBooking(query).then((result) => {
        if (!result) return;
        const priceKey = getPayableAmount(result);
        if (result.status !== lastStatusRef.current || priceKey !== lastPriceRef.current) handleBooking(result);
      });
    }, 5000);

    return () => {
      unsub();
      window.clearInterval(pollId);
    };
  }, [query]);

  if (booking?.status == "invoiced") {
    return <main className="min-h-screen w-full bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">



        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Invoice has been sent</h1>
          <p className="text-sm text-slate-600 mt-1">Your booking has been confirmed and invoiced</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* LEFT PANEL — BOOKING DETAILS */}
          <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">

            {/* Tour Image */}
            {tourDetail?.featured_image && (
              <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                <img
                  src={tourDetail.featured_image}
                  alt={tourDetail.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}



            <div className="p-6 space-y-6">

              {/* Tour Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Tour Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Tour</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{tourDetail?.title || booking?.tourName || "Guide Service"}</span>
                  </div>

                  {booking.packageName && (
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-600">Package</span>
                      <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.packageName}</span>
                    </div>
                  )}

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Date</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.date}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Number of Guests</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.people}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Price per Person</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {["guide-service","boat-service"].includes(booking.tour) ? (booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency}` : "To be set by admin") : `${booking.price?.toLocaleString()} ${booking.currency}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Guest Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Name</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {maskName(`${booking.firstName} ${booking.lastName}`)}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Email</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskEmail(booking.email)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Phone</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskPhone(booking.contact)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Hotel Pickup</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.hotel}</span>
                  </div>

                  {booking.special && (
                    <div className="py-2">
                      <span className="text-sm text-slate-600 block mb-1">Special Request</span>
                      <span className="text-sm text-slate-900">{booking.special}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Support Section */}
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-medium text-slate-900 max-w-[300px] mb-3">
                  Need Assistance?
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <a target="_blank" href="tel:+66615097533" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Phone size={14} className="text-slate-400" />
                    <span>+66615097533</span>
                  </a>
                  <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Mail size={14} className="text-slate-400" />
                    <span>creativetourguru@hotmail.com</span>
                  </a>
                </div>

                <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100">
                  <a
                    target="_blank" href="https://wa.me/+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="WhatsApp"
                  >
                    <FaWhatsapp size={16} />
                  </a>
                  <a
                    target="_blank" href="https://line.me/ti/p/Z-jqyT7THX"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="LINE"
                  >
                    <FaLine size={16} />
                  </a>
                  <a
                    target="_blank" href="tel:+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Call"
                  >
                    <Phone size={16} />
                  </a>
                  <a
                    target="_blank" href="mailto:creativetourguru@hotmail.com"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Email"
                  >
                    <Mail size={16} />
                  </a>
                </div>
              </div>

            </div>
          </section>


          {/* RIGHT PANEL — PAYMENT CONFIRMATION */}
          <section className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-lg p-6 sticky top-6">

              {/* Invoice Badge */}
              <div className="flex items-center justify-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full">
                  <Mail className="w-10 h-10 text-blue-600" />
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-1">Invoice Sent</h2>
                <p className="text-sm text-slate-600">Your invoice has been sent to the customer</p>
              </div>

              {/* Invoice Details */}
              <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Booking ID</span>
                  <span className="font-medium text-slate-900">{booking.id}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Invoice ID</span>
                  <span className="font-medium text-slate-900">{booking?.invoice?.id || "N/A"}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Due Date</span>
                  <span className="font-medium text-slate-900">{booking.date || "2 days before tour"}</span>
                </div>
              </div>

              {/* Total Amount */}
              <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-900 max-w-[300px]">Total Amount</span>
                  <span className="text-2xl font-bold text-slate-900">
                    {booking?.totalDepositPrice ? booking.totalDepositPrice.toLocaleString() : booking.totalPrice.toLocaleString()} {booking.currency || "THB"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Link to={booking?.invoice?.url || "#"} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center text-sm">
                  <Download size={16} className="mr-2" />
                  Download Invoice
                </Link>

                {/* <button className="w-full border border-slate-300 hover:border-slate-400 text-slate-700 font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center text-sm">
                  <Calendar size={16} className="mr-2" />
                  Add Due Date to Calendar
                </button> */}
              </div>

              {/* Confirmation Note */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs text-slate-600 text-center">
                  Invoice has been sent to <br />
                  <span className="font-medium text-slate-900">{maskEmail(booking.email)}</span>
                </p>
              </div>

            </div>
          </section>

        </div>
      </div>
    </main>
  }

  if (booking?.status === "paid")
    return <main className="min-h-screen w-full bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">



        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Payment Completed</h1>
          <p className="text-sm text-slate-600 mt-1">Your booking has been confirmed and paid</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* LEFT PANEL — BOOKING DETAILS */}
          <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">

            {/* Tour Image */}
            {tourDetail?.featured_image && (
              <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                <img
                  src={tourDetail.featured_image}
                  alt={tourDetail.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}



            <div className="p-6 space-y-6">

              {/* Tour Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Tour Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Tour</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{tourDetail?.title || booking?.tourName || "Guide Service"}</span>
                  </div>

                  {booking.packageName && (
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-600">Package</span>
                      <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.packageName}</span>
                    </div>
                  )}

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Date</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.date}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Number of Guests</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.people}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Price per Person</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {["guide-service","boat-service"].includes(booking.tour) ? (booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency}` : "To be set by admin") : `${booking.price?.toLocaleString()} ${booking.currency}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Guest Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Name</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {maskName(`${booking.firstName} ${booking.lastName}`)}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Email</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskEmail(booking.email)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Phone</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskPhone(booking.contact)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Hotel Pickup</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.hotel}</span>
                  </div>

                  {booking.special && (
                    <div className="py-2">
                      <span className="text-sm text-slate-600 block mb-1">Special Request</span>
                      <span className="text-sm text-slate-900">{booking.special}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Support Section */}
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-medium text-slate-900 max-w-[300px] mb-3">
                  Need Assistance?
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <a target="_blank" href="tel:+66615097533" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Phone size={14} className="text-slate-400" />
                    <span>+66615097533</span>
                  </a>
                  <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Mail size={14} className="text-slate-400" />
                    <span>creativetourguru@hotmail.com</span>
                  </a>
                </div>

                <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100">
                  <a
                    target="_blank" href="https://wa.me/+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="WhatsApp"
                  >
                    <FaWhatsapp size={16} />
                  </a>
                  <a
                    target="_blank" href="https://line.me/ti/p/Z-jqyT7THX"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="LINE"
                  >
                    <FaLine size={16} />
                  </a>
                  <a
                    target="_blank" href="tel:+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Call"
                  >
                    <Phone size={16} />
                  </a>
                  <a
                    target="_blank" href="mailto:creativetourguru@hotmail.com"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Email"
                  >
                    <Mail size={16} />
                  </a>
                </div>
              </div>

            </div>
          </section>


          {/* RIGHT PANEL — PAYMENT CONFIRMATION */}
          <section className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-lg p-6 sticky top-6">

              {/* Success Badge */}
              <div className="flex items-center justify-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-1">Payment Successful</h2>
                <p className="text-sm text-slate-600">Your booking has been confirmed</p>
              </div>

              {/* Payment Details */}
              <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Booking ID</span>
                  <span className="font-medium text-slate-900">{booking.id}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Payment Date</span>
                  <span className="font-medium text-slate-900">{booking.paymentDate}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Payment Method</span>
                  <span className="font-medium text-slate-900">{booking.paymentMethod}</span>
                </div>


              </div>

              {/* Total Amount */}
              <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-900 max-w-[300px]">Total Paid</span>
                  <span className="text-2xl font-bold text-slate-900">

                    {booking?.totalDepositPrice ? booking.totalDepositPrice.toLocaleString() : booking.totalPrice.toLocaleString()} {booking.currency || "THB"}
                  </span>
                </div>

              </div>

              {booking?.totalDepositPrice && <div className="flex  px-4 justify-between items-center">
                <span className="text-sm font-medium text-slate-900 max-w-[300px]">Total Price</span>
                <span className="text-xl font-bold text-slate-900">
                  {booking.totalPrice?.toLocaleString()} THB
                </span>
              </div>}

              {/* Action Buttons */}
              {/* <div className="space-y-3">
                <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center text-sm">
                  <Download size={16} className="mr-2" />
                  Download Receipt
                </button>
                
                <button className="w-full border border-slate-300 hover:border-slate-400 text-slate-700 font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center text-sm">
                  <Calendar size={16} className="mr-2" />
                  Add to Calendar
                </button>
              </div> */}

              {/* Confirmation Note */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs text-slate-600 text-center">
                  A confirmation email has been sent to<br />
                  <span className="font-medium text-slate-900">{maskEmail(booking.email)}</span>
                </p>
              </div>

            </div>
          </section>

        </div>
      </div>
    </main>

  const isGuidePendingWait = booking?.status == "wait" && (["guide-service","boat-service"].includes(booking.tour) ? isPricePending(booking) : true);
  if (isGuidePendingWait) {
    return <main className="min-h-screen w-full bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">



        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Waiting for reviewing</h1>
          <p className="text-sm text-slate-600 mt-1">Your booking has been sent.</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* LEFT PANEL — BOOKING DETAILS */}
          <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">

            {/* Tour Image */}
            {tourDetail?.featured_image && (
              <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                <img
                  src={tourDetail.featured_image}
                  alt={tourDetail.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}



            <div className="p-6 space-y-6">

              {/* Tour Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Tour Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Tour</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{tourDetail?.title || booking?.tourName || "Guide Service"}</span>
                  </div>

                  {booking.packageName && (
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-600">Package</span>
                      <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.packageName}</span>
                    </div>
                  )}

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Date</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.date}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Number of Guests</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.people}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Price per Person</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {["guide-service","boat-service"].includes(booking.tour) ? (booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency}` : "To be set by admin") : `${booking.price?.toLocaleString()} ${booking.currency}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Guest Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Name</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {maskName(`${booking.firstName} ${booking.lastName}`)}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Email</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskEmail(booking.email)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Phone</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskPhone(booking.contact)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Hotel Pickup</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.hotel}</span>
                  </div>

                  {booking.special && (
                    <div className="py-2">
                      <span className="text-sm text-slate-600 block mb-1">Special Request</span>
                      <span className="text-sm text-slate-900">{booking.special}</span>
                    </div>
                  )}
                </div>
              </div>


            </div>
          </section>


          {/* RIGHT PANEL — PAYMENT CONFIRMATION */}
          <section className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-lg p-6 sticky top-6">

              {/* Success Badge */}
              <div className="flex items-center justify-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
                  <FaEnvelopeOpenText className="w-10 h-10 text-yellow-600" />
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-1">{["guide-service","boat-service"].includes(booking.tour) ? "Price Pending – Admin Review" : "Waiting for Booking Verification"}</h2>
                <p className="text-sm text-slate-600">{["guide-service","boat-service"].includes(booking.tour) ? "Your request is received. Our admin will set the price shortly and you'll be able to pay via Stripe on this page." : "We are currently reviewing your booking details. If the verification takes longer than expected, please feel free to contact us for assistance."}</p>
              </div>

              {/* Payment Details */}
              <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Booking ID</span>
                  <span className="font-medium text-slate-900">{booking.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Amount</span>
                  <span className="font-medium text-slate-900">{booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency || "THB"}` : ["guide-service","boat-service"].includes(booking.tour) ? "Price Pending – admin will set" : "To be confirmed"}</span>
                </div>
                {booking.people && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Guests</span>
                    <span className="font-medium text-slate-900">{booking.people}</span>
                  </div>
                )}
              </div>

              {/* Support Section */}
              <div className="pr-4">
                <h3 className="text-sm font-medium text-slate-900 max-w-[300px] mb-3">
                  Need Assistance?
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <a target="_blank" href="tel:+66615097533" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Phone size={14} className="text-slate-400" />
                    <span>+66615097533</span>
                  </a>
                  <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Mail size={14} className="text-slate-400" />
                    <span>creativetourguru@hotmail.com</span>
                  </a>
                </div>

                <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100">
                  <a
                    target="_blank" href="https://wa.me/+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="WhatsApp"
                  >
                    <FaWhatsapp size={16} />
                  </a>
                  <a
                    target="_blank" href="https://line.me/ti/p/Z-jqyT7THX"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="LINE"
                  >
                    <FaLine size={16} />
                  </a>
                  <a
                    target="_blank" href="tel:+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Call"
                  >
                    <Phone size={16} />
                  </a>
                  <a
                    target="_blank" href="mailto:creativetourguru@hotmail.com"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Email"
                  >
                    <Mail size={16} />
                  </a>
                </div>
              </div>


            </div>
          </section>

        </div>
      </div>
    </main>
  }

  if (isError)
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-fit w-full text-center p-8 space-y-6">

          {/* Icon */}
          <div className="flex justify-center">
            <VscError size={56} className="text-red-500" />
          </div>

          {/* Message */}
          <h1 className="text-2xl font-semibold text-zinc-800">
            Oops! Something went wrong
          </h1>
          <p className="text-zinc-500 text-sm">
            An unexpected error occurred. Please try again or contact support if the problem persists.
          </p>

          {/* Contact Section */}
          <div className="pt-4 border-t border-zinc-200">
            <h2 className="text-sm font-medium text-zinc-700 mb-2">Need help?</h2>

            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <a
                target="_blank" href="https://wa.me/+66615097533"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-zinc-200 rounded-md hover:bg-green-50 transition"
                title="WhatsApp"
              >
                <FaWhatsapp size={18} className="text-green-500" />
                WhatsApp
              </a>
              <a
                target="_blank" href="tel:+66615097533"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-zinc-200 rounded-md hover:bg-slate-50 transition"
                title="Call"
              >
                <Phone size={18} className="text-zinc-700" />
                Call
              </a>
              <a
                target="_blank" href="mailto:creativetourguru@hotmail.com"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-zinc-200 rounded-md hover:bg-slate-50 transition"
                title="Email"
              >
                <Mail size={18} className="text-zinc-700" />
                Email
              </a>
              <a
                target="_blank" href="https://line.me/ti/p/Z-jqyT7THX"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-zinc-200 rounded-md hover:bg-green-50 transition"
                title="LINE"
              >
                <FaLine size={18} className="text-green-600" />
                LINE
              </a>
            </div>
          </div>

          {/* Back Home Button */}
          <div className="pt-4">
            <Link
              to="/"
              className="inline-block px-6 py-3 button text-white font-medium rounded-lg hover:bg-red-600 transition"
            >
              Back to Homepage
            </Link>
          </div>
        </div>
      </div>
    );



  if (!clientSecret) {
    const isUnpaidPending = booking?.status === "unpaid" && isPricePending(booking);
    const isWaitPending = booking?.status === "wait" && isPricePending(booking);
    if (!isUnpaidPending && !isWaitPending) return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-300 border-r-transparent mb-4"></div>
          <p className="text-sm text-slate-600">Preparing payment</p>
        </div>
      </div>
    );
  }

  if (!booking || !query) {
    return (
      <div className="min-h-[70vh] w-full flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto mb-4 flex items-center justify-center">
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Booking Not Found
          </h2>

          <p className="text-sm text-slate-600 mb-6">
            We could not locate your booking. Please verify your booking reference or contact our support team for assistance.
          </p>

          <a
            target="_blank" href="/"
            className="inline-block px-6 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 transition-colors"
          >
            Return to Homepage
          </a>
        </div>
      </div>
    );
  }



  return (
    <main className="min-h-screen w-full bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {showTerms && <div className="fixed top-0 left-0 bg-black/30 w-full h-screen z-99">
          <div className="flex items-center  w-full h-screen justify-center">
            <div className="relative md:w-[500px] w-[80vw] h-[500px] border border-zinc-300 overflow-auto p-5  mx-auto bg-white rounded-md shadow-sm">
              <Terms></Terms>
              <div className="sticky bottom-0 w-full bg-white border border-zinc-300 px-3 pb-2">
                <div className="py-1 text-[12px] text-zinc-600">Scroll to the end to view all content</div>
                <button
                  className=" px-4 py-4 w-full button text-white transition"
                  onClick={() => setShowTerms(false)} >Close & Accept our terms</button>
              </div>
            </div>
          </div>
        </div>}


        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Complete Your Booking</h1>
          <p className="text-sm text-slate-600 mt-1">Review your booking details and proceed with payment</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* LEFT PANEL — BOOKING DETAILS */}
          <section className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">

            {/* Tour Image */}
            {tourDetail?.featured_image && (
              <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                <img
                  src={tourDetail.featured_image}
                  alt={tourDetail.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 space-y-6">

              {/* Tour Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Tour Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between gap-1 py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Tour </span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]"> {tourDetail?.title || booking?.tourName || "Guide Service"}</span>
                  </div>

                  {booking.packageName && (
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-600">Package</span>
                      <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.packageName}</span>
                    </div>
                  )}

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Date</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.date}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Number of Guests</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.people}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Price per Person</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {["guide-service","boat-service"].includes(booking.tour) ? (booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency}` : "To be set by admin") : `${booking.price?.toLocaleString()} ${booking.currency}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                  Guest Information
                </h2>
                <div className="space-y-2.5">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Name</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">
                      {maskName(`${booking.firstName} ${booking.lastName}`)}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Email</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskEmail(booking.email)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Phone</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{maskPhone(booking.contact)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Hotel Pickup</span>
                    <span className="text-sm font-medium text-slate-900 max-w-[300px]">{booking.hotel}</span>
                  </div>

                  {booking.special && (
                    <div className="py-2">
                      <span className="text-sm text-slate-600 block mb-1">Special Request</span>
                      <span className="text-sm text-slate-900">{booking.special}</span>
                    </div>
                  )}
                </div>
              </div>


              {/* Support Section */}
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-medium text-slate-900 max-w-[300px] mb-3">
                  Need Assistance?
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                  <a target="_blank" href="tel:+66615097533" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Phone size={14} className="text-slate-400" />
                    <span>+66615097533</span>
                  </a>
                  <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                    <Mail size={14} className="text-slate-400" />
                    <span>creativetourguru@hotmail.com</span>
                  </a>
                </div>

                <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100">
                  <a
                    target="_blank" href="https://wa.me/+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="WhatsApp"
                  >
                    <FaWhatsapp size={16} />
                  </a>
                  <a
                    target="_blank" href="https://line.me/ti/p/Z-jqyT7THX"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="LINE"
                  >
                    <FaLine size={16} />
                  </a>
                  <a
                    target="_blank" href="tel:+66615097533"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Call"
                  >
                    <Phone size={16} />
                  </a>
                  <a
                    target="_blank" href="mailto:creativetourguru@hotmail.com"
                    className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
                    title="Email"
                  >
                    <Mail size={16} />
                  </a>
                </div>
              </div>

            </div>
          </section>

          {/* RIGHT PANEL — PAYMENT */}
          <section className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-lg p-6 top-6">
              {booking && isPricePending(booking) ? (
                <div>
                  <div className="flex items-center justify-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
                      <FaEnvelopeOpenText className="w-10 h-10 text-yellow-600" />
                    </div>
                  </div>
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold text-slate-900 mb-1">{["guide-service","boat-service"].includes(booking.tour) ? "Price Pending – Admin Review" : "Waiting for Booking Verification"}</h2>
                    <p className="text-sm text-slate-600">{["guide-service","boat-service"].includes(booking.tour) ? "Your request is received. Our admin will set the price shortly and you'll be able to pay via Stripe on this page." : "We are currently reviewing your booking details. If the verification takes longer than expected, please feel free to contact us for assistance."}</p>
                  </div>
                  <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Booking ID</span>
                      <span className="font-medium text-slate-900">{booking.id}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Total Amount</span>
                      <span className="font-medium text-slate-900">{booking.totalPrice > 0 ? `${booking.totalPrice.toLocaleString()} ${booking.currency || "THB"}` : ["guide-service","boat-service"].includes(booking.tour) ? "Price Pending – admin will set" : "To be confirmed"}</span>
                    </div>
                    {booking.people && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Guests</span>
                        <span className="font-medium text-slate-900">{booking.people}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800 text-center mb-6">This page will automatically show the Stripe payment form once the price is confirmed.</div>
                  <div className="pt-3 border-t border-slate-100">
                    <h3 className="text-sm font-medium text-slate-900 mb-3">Need Assistance?</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                      <a target="_blank" href="tel:+66615097533" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                        <Phone size={14} className="text-slate-400" />
                        <span>+66615097533</span>
                      </a>
                      <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center gap-2 hover:text-slate-900 transition-colors">
                        <Mail size={14} className="text-slate-400" />
                        <span>creativetourguru@hotmail.com</span>
                      </a>
                    </div>
                    <div className="flex gap-3 mt-4">
                      <a target="_blank" href="https://wa.me/+66615097533" className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors" title="WhatsApp"><FaWhatsapp size={16} /></a>
                      <a target="_blank" href="https://line.me/ti/p/Z-jqyT7THX" className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors" title="LINE"><FaLine size={16} /></a>
                      <a target="_blank" href="tel:+66615097533" className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors" title="Call"><Phone size={16} /></a>
                      <a target="_blank" href="mailto:creativetourguru@hotmail.com" className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors" title="Email"><Mail size={16} /></a>
                    </div>
                  </div>
                </div>
              ) : clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "flat" } }}>
                  <CheckoutForm id={query} booking={{ ...booking, tourName: tourDetail?.title || booking?.tourName || "Guide Service" }} />
                </Elements>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-slate-300 border-r-transparent mb-3"></div>
                  <p className="text-sm text-slate-600">Preparing payment</p>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}


function CheckoutForm({ booking, id }: { booking: BookingModel, id: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout-session`,
      },
      // redirect: "if_required",
    });






    if (error) {
      setMessage(error.message || "Payment failed");
      setLoading(false);
    }



  };

  const handlePayLater = async () => {
    setLoading(true);
    setMessage("");


    try {

      // เรียก API Route ที่สร้าง Invoice
      const res = await fetch("/api/create-invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": `uiouoilakjddaljsawfhalsdfhjakle`
        },

        body: JSON.stringify({
          amount: booking?.totalDepositPrice ? booking?.totalDepositPrice * 100 : booking?.totalPrice * 100, // สตางค์
          description: `Booking: ${booking.tourName || ""} ${booking?.totalDepositPrice ? " (deposit)" : ""}`,
          email: booking.email,
          bookingId: id, // เก็บ metadata
          bill_to: `${booking.firstName} ${booking.lastName}`,
          date: booking.date,
        }),
      });

      const data = await res.json();

      // console.log("Invoice Response:", data);

      if (data.error) {
        setMessage("Something went wrong. Please contact support.");
      } else {
        toast.success(`Invoice sent to ${maskEmail(booking.email)}`);


        await bookingService.updateBooking(id, { invoice: { id: data.invoiceId, url: data.invoiceUrl }, status: "invoiced" });

        window.location.reload();
        // เปิดลิงก์ Invoice ให้ลูกค้า
        // window.location.href = data.invoiceUrl;
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to create invoice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Payment Details</h2>
        <p className="text-xs text-slate-600">Complete your secure payment below</p>
      </div>


      {/* Total */}
      <div className="text-xl font-bold">{booking.tourName}</div>
      <div className="pt-4 border-t-2 border-slate-200">
        <div className="flex justify-between items-center">
          <div className="">
            <span className="text-base font-semibold text-slate-900">Total Amount</span>
            {booking?.totalDepositPrice != 0 && <span className="text-slate-800"> (deposit)</span>}
          </div>
          <span className="text-xl font-bold text-slate-900">
            {booking?.totalDepositPrice ? booking.totalDepositPrice?.toLocaleString() : booking.totalPrice.toLocaleString()} THB
          </span>
        </div>
      </div>

      <div className="pt-2">
        {booking && isPricePending(booking) ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800">
            Price is being set by admin. Please wait — Stripe payment will be available once the price is confirmed. You will be notified and can refresh this page.
          </div>
        ) : <PaymentElement />}
      </div>

      {message && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {message}
        </div>
      )}

      <div className="grid gap-3">
        <button
          type="submit"
          disabled={!stripe || loading || (booking && isPricePending(booking))}
          className="w-full bg-[var(--primary-color)] text-white py-3 px-4 rounded-md text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></span>
              Processing
            </span>
          ) : (
            "Complete Payment"
          )}
        </button>
        <button
          type="button"
          onClick={handlePayLater}
          disabled={!stripe || loading}
          className="w-full bg-white text-slate-900 py-3 px-4 rounded-md text-sm font-medium hover:bg-zinc-200 border border-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></span>
              Processing
            </span>
          ) : (
            "Pay Later with Invoice"
          )}
        </button>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed pt-2">
        By completing this payment, you agree to our{" "}
        <a target="_blank" href="/terms-of-use" className="text-slate-700 underline hover:text-slate-900">
          Terms of Use
        </a>{" "}
        and Refund Policy. Your payment information is encrypted and secure.
      </p>

    </form>
  );
}


const maskEmail = (email: string) => {
  if (!email || !email.includes("@")) return email;
  const [name, domain] = email.split("@");
  if (name.length <= 2) return `${name}***@${domain}`;
  return `${name.substring(0, 2)}***${name.substring(name.length - 1)}@${domain}`;
};

const maskPhone = (phone: string) => {
  if (!phone) return "—";
  const cleaned = phone.toString().trim();
  if (cleaned.length < 7) return cleaned; // Too short to mask meaningfully
  
  // Shows first 3 digits (often country/area code) and last 3 digits
  return `${cleaned.slice(0, 3)}****${cleaned.slice(-3)}`;
};

const maskName = (name: string) => {
  if (!name) return "—";
  const parts = name.trim().split(" ");
  return parts
    .map(part => `${part.charAt(0)}${"*".repeat(Math.min(part.length - 1, 3))}`)
    .join(" ");
};