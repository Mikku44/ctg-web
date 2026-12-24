import { Link, useNavigate } from "react-router";
import { Checkbox, FormControl, InputLabel, ListItemText, MenuItem, Select } from "@mui/material";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { FaLine, FaWhatsapp } from "react-icons/fa";
import { bookingService } from "~/services/bookingService";
import { tourService } from "~/services/tourService";
import { BookingCalendar } from "~/components/BookingCalendar";
import type { BookingModel } from "~/models/booking";
import type { Route } from "./+types/tailorMadeTours";

const PRIMARY_COLOR = "var(--primary-color)";
const GUIDE_DISCUSSION_OPTION = "ค่อยคุยกับไกด์ก่อน";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tailor-Made Tours in Thailand | Creative Tour Guru" },
    {
      name: "description",
      content:
        "Plan a private, tailor-made Thailand journey around your interests, pace, and travel dates with Creative Tour Guru.",
    },
  ];
}

const planningSteps = [
  {
    number: "01",
    title: "Share your ideas",
    description:
      "Tell us where you would like to go, what you enjoy, your travel dates, and who is coming along.",
  },
  {
    number: "02",
    title: "We shape your journey",
    description:
      "Our local team builds a practical itinerary around your interests, timing, and preferred pace.",
  },
  {
    number: "03",
    title: "Travel your way",
    description:
      "Review the plan with us, make it your own, and enjoy Thailand with support from our team.",
  },
];

export default function TailorMadeTours() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [destinations, setDestinations] = useState<Array<{ name: string; image: string }>>([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [bookedCounts, setBookedCounts] = useState<Record<string, number>>({});
  const [bookingsByDate, setBookingsByDate] = useState<Record<string, BookingModel[]>>({});
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    contact: "",
    email: "",
    date: "",
    groupSize: "",
    hotel: "",
    destinations: [] as string[],
    interests: "",
  });

  useEffect(() => {
    let active = true;
    tourService.getAll().then((tours) => {
      if (!active) return;
      const places = new Map<string, string>();
      tours.forEach((tour) => {
        const place = tour.location?.trim();
        if (place && !places.has(place)) {
          const image = place.toLowerCase().includes("amphawa")
            ? "/images/trips_market (1).jpg"
            : tour.featured_image || "";
          places.set(place, image);
        }
      });
      setDestinations([...places.entries()].map(([name, image]) => ({ name, image })).sort((a, b) => a.name.localeCompare(b.name)));
    }).catch((error) => {
      console.error("Could not load tour destinations", error);
    }).finally(() => {
      if (active) setLoadingDestinations(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    bookingService.getAllBookings().then((bookings) => {
      if (!active) return;
      const counts: Record<string, number> = {};
      const byDate: Record<string, BookingModel[]> = {};
      bookings.forEach((booking) => {
        if (!booking.date) return;
        const guests = Number(booking.people) || 1;
        counts[booking.date] = (counts[booking.date] || 0) + guests;
        (byDate[booking.date] ||= []).push(booking);
      });
      setBookedCounts(counts);
      setBookingsByDate(byDate);
    }).catch((error) => {
      console.error("Could not load bookings for the calendar", error);
    });
    return () => { active = false; };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.date) {
      toast.error("Please select a tour date");
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingService.createBooking({
        tour: "tailor-made-tour",
        tourName: "Tailor-Made Tour",
        price: 0,
        totalPrice: 0,
        totalDepositPrice: 0,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        contact: form.contact.trim(),
        date: form.date,
        people: Number(form.groupSize),
        hotel: form.hotel.trim(),
        special: `Preferred destinations: ${form.destinations.length ? form.destinations.join(", ") : "Not selected"}\nInterests and trip ideas: ${form.interests.trim()}`,
        status: "wait",
        currency: "THB",
      });
      try { await bookingService.sendLineNotify({ ...booking, id: booking.id } as any); } catch (error) { console.error("Tailor-made LINE notification failed", error); }
      try { await bookingService.sendEmailNotify({ ...booking, id: booking.id } as any); } catch (error) { console.error("Tailor-made email notification failed", error); }
      toast.success(`Your tour request has been sent. Reference: ${booking.id}`);
      setForm({ firstName: "", lastName: "", contact: "", email: "", date: "", groupSize: "", hotel: "", destinations: [], interests: "" });
      navigate(`/tailor-made-checkout?id=${booking.id}`);
    } catch (error) {
      console.error("Tailor-made tour inquiry failed", error);
      toast.error("We could not send your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="relative isolate min-h-[560px] overflow-hidden bg-slate-900">
        <img
          src="/images/train (8).jpg"
          alt="Travelers exploring a local Thai market with their guide"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/10" />
        <div className="container-x flex min-h-[560px] items-center px-5 py-20">
          <div className="max-w-2xl text-white">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.24em] text-white/80">
              Your Thailand, your way
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
              Tailor-Made Tours
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
              A journey shaped around what matters to you: the places you want to
              see, the people you travel with, and the pace that feels right.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="#request"
                className="inline-flex items-center justify-center bg-[var(--primary-color)] px-7 py-3.5 font-semibold text-white transition hover:opacity-90"
              >
                Start planning your trip
              </Link>
              <a
                href="https://line.me/ti/p/Z-jqyT7THX"
                className="inline-flex items-center justify-center border border-white/70 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Chat with our team
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 px-5 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary-color)]">
            Made for you
          </p>
          <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            Go beyond the usual itinerary
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Whether you have a clear plan or only a few ideas, we can help bring
            them together into a thoughtful trip. Explore famous highlights,
            quieter local places, or a mix of both with a private experience
            designed around your group.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            From a single day in Bangkok to a multi-day journey across Thailand,
            our team can help coordinate guides, activities, and the details in
            between.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["Your interests", "Culture, food, nature, history, or a little of everything."],
            ["Your pace", "A relaxed day, an active adventure, or a balanced mix."],
            ["Your group", "Plans that work for couples, families, and private groups."],
            ["Your route", "One destination or a journey through several regions."],
          ].map(([title, description], index) => (
            <article
              key={title}
              className={`border border-slate-200 p-6 ${index % 2 === 1 ? "sm:translate-y-8" : ""}`}
            >
              <span className="text-sm font-semibold text-[var(--primary-color)]">0{index + 1}</span>
              <h3 className="mt-3 text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 px-5 py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary-color)]">
              How it works
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              From first idea to memorable trip
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {planningSteps.map((step) => (
              <article key={step.number} className="border-t-2 border-[var(--primary-color)] pt-5">
                <p className="text-sm font-bold tracking-widest text-[var(--primary-color)]">{step.number}</p>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-600">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="request" className="container-x mx-auto grid gap-10 px-5 py-16 md:grid-cols-2 lg:py-20">
        <div className="flex flex-col justify-center space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary-color)]">Let’s plan together</p>
          <h2 className="text-3xl font-bold sm:text-4xl">Tell us about your trip</h2>
          <p className="text-lg leading-relaxed text-slate-600">
            Share a few details and our team will contact you to discuss a trip shaped around your interests.
          </p>
          <ul className="space-y-4 pt-2 text-sm">
            <li className="flex items-center gap-3"><Phone size={18} /> +66615097533</li>
            <li className="flex items-center gap-3"><Mail size={18} /> creativetourguru@hotmail.com</li>
            <li className="flex items-center gap-3"><MapPin size={18} /> Bangkok, Thailand</li>
          </ul>
          <div className="flex gap-3 pt-1">
            <a href="https://wa.me/+66615097533" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full border border-slate-200 p-3 hover:bg-slate-50"><FaWhatsapp size={18} /></a>
            <a href="https://line.me/ti/p/Z-jqyT7THX" target="_blank" rel="noopener noreferrer" aria-label="LINE" className="rounded-full border border-slate-200 p-3 hover:bg-slate-50"><FaLine size={18} /></a>
            <a href="mailto:creativetourguru@hotmail.com" aria-label="Email" className="rounded-full border border-slate-200 p-3 hover:bg-slate-50"><Mail size={18} /></a>
          </div>
          <img src="/images/trips_market (3).jpg" alt="Travelers visiting Amphawa Floating Market" className="mt-3 max-h-64 w-full object-cover" />
        </div>

        <form onSubmit={handleSubmit} className="border border-slate-200 bg-white p-4 shadow-sm sm:p-6 space-y-6">
          <h3 className="mb-4 text-3xl font-medium text-gray-800">Book Your Tailor-Made Tour</h3>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <label className="mb-1 text-sm font-medium text-gray-700">First Name <span className="text-red-600">*</span></label>
              <input name="firstName" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} className="input" required />
            </div>
            <div className="flex flex-col">
              <label className="mb-1 text-sm font-medium text-gray-700">Last Name <span className="text-red-600">*</span></label>
              <input name="lastName" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} className="input" required />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Email <span className="text-red-600">*</span></label>
            <input type="email" name="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input" required />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Contact Number / WhatsApp / LINE <span className="text-red-600">*</span></label>
            <input name="contact" value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} className="input" required />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Tour Date <span className="text-red-600">*</span></label>
            <BookingCalendar
              value={form.date}
              onChange={(date) => setForm((previous) => ({ ...previous, date }))}
              required
              bookedCounts={bookedCounts}
              bookingsByDate={bookingsByDate}
              showBookingDetails={false}
            />
            {!form.date && <span className="mt-1 text-xs text-gray-400">Please select a date</span>}
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Number of Guests <span className="text-red-600">*</span></label>
            <input type="number" min="1" name="groupSize" value={form.groupSize} onChange={(event) => setForm({ ...form, groupSize: event.target.value })} className="input" required />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Hotel for Pick-Up</label>
            <input name="hotel" value={form.hotel} onChange={(event) => setForm({ ...form, hotel: event.target.value })} className="input" />
          </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Places you would like to visit</label>
              <span className="mb-1.5 block text-xs text-gray-500">
                {loadingDestinations ? "Loading available places..." : destinations.length ? "Choose one or more places. You can also mention other ideas below." : "Places are temporarily unavailable. Please describe your preferred destinations below."}
              </span>
              <FormControl variant="standard" fullWidth>
                <InputLabel id="destinations-label" sx={{ color: "#616161" }}>SELECT PLACES</InputLabel>
                <Select
                  labelId="destinations-label"
                  multiple
                  value={form.destinations}
                  onChange={(event) => setForm({ ...form, destinations: event.target.value as string[] })}
                  disabled={loadingDestinations}
                  renderValue={(selected) => selected.length ? selected.join(", ") : "Choose one or more places"}
                  sx={{ "&:after": { borderColor: PRIMARY_COLOR }, "& .MuiSelect-select": { py: 1.2 } }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 360 } } }}
                >
                  {destinations.map((place) => (
                    <MenuItem key={place.name} value={place.name}>
                      <Checkbox checked={form.destinations.includes(place.name)} sx={{ color: PRIMARY_COLOR, "&.Mui-checked": { color: PRIMARY_COLOR } }} />
                      {place.image ? (
                        <img src={place.image} alt="" className="mr-3 h-10 w-14 shrink-0 rounded object-cover" />
                      ) : (
                        <span className="mr-3 h-10 w-14 shrink-0 rounded bg-slate-200" />
                      )}
                      <ListItemText primary={place.name} />
                    </MenuItem>
                  ))}
                  <MenuItem value={GUIDE_DISCUSSION_OPTION}>
                    <Checkbox checked={form.destinations.includes(GUIDE_DISCUSSION_OPTION)} sx={{ color: PRIMARY_COLOR, "&.Mui-checked": { color: PRIMARY_COLOR } }} />
                    <MessageCircle size={20} className="mr-3 shrink-0 text-slate-500" />
                    <ListItemText primary={GUIDE_DISCUSSION_OPTION} />
                  </MenuItem>
                </Select>
              </FormControl>
            </div>
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">Special Request / What would you like to experience?</label>
            <textarea name="interests" value={form.interests} onChange={(event) => setForm({ ...form, interests: event.target.value })} className="input min-h-32 resize-y" required />
          </div>

          <button type="submit" disabled={submitting} className="button w-full px-5 py-3 font-medium disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? "Sending request..." : "Send Tour Request"}
          </button>
        </form>
      </section>
    </main>
  );
}
