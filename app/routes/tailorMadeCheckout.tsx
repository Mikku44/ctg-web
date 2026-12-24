import type { Route } from "./+types/tailorMadeCheckout";
import CheckoutPage from "./CheckoutPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tailor-Made Tour Checkout - Creative Tour Guru" },
    {
      name: "description",
      content: "Review your tailor-made tour request and complete payment once your itinerary is priced.",
    },
  ];
}

export default function TailorMadeCheckout() {
  return <CheckoutPage />;
}
