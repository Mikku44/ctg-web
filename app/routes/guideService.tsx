import { Button, TextField, Typography, Box } from "@mui/material";
import { grey } from "@mui/material/colors";
import React, { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import ImageViewer from "~/components/ImageViewer";
import { ContactService } from "~/services/contactService";
import { bookingService } from "~/services/bookingService";
import type { Route } from "../+types/root";

const PRIMARY_COLOR = "var(--primary-color)"; // Example: A deep green for a premium, earthy feel

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Guide Service - Creative Tour Guru" },
        { name: "description", content: "Guide Service page" },
    ];
}


export default function GuideService() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        name: "",
        mobile: "",
        email: "",
        people: "1",
        date: "",
        subject: "Guide Service",
        content: "",
        type: "Guide Service",
    });

    // Styles for the standard text fields
    const textFieldStyles = {
        '& .MuiInputBase-input': {
            fontSize: '1rem', // Smaller, cleaner font size
            fontWeight: 500,
        },
        '& .MuiInputLabel-root': {
            fontSize: '1rem',
            fontWeight: 500,
            color: grey[700], // Muted label color
        },
        '& .MuiInput-underline:before': {
            borderBottomColor: grey[400], // Lighter separator line
        },
        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
            borderBottomColor: PRIMARY_COLOR,
        },
        '& .MuiInput-underline:after': {
            borderBottomColor: PRIMARY_COLOR,
        },
    };

    // Styles for the multiline content text field (Outlined variant)
    const contentFieldStyles = {
        '& .MuiOutlinedInput-root': {
            borderRadius: '4px',
            fontSize: '1rem',
            '& fieldset': {
                borderColor: grey[400],
            },
            '&:hover fieldset': {
                borderColor: PRIMARY_COLOR,
            },
            '&.Mui-focused fieldset': {
                borderColor: PRIMARY_COLOR,
            },
        },
        '& .MuiInputLabel-root': {
            fontSize: '1rem',
            fontWeight: 500,
            color: grey[700],
        },
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isFormValid = Object.values(form).every(value => value.trim() !== "");
        if (!isFormValid) {
            toast.error("All fields are required. Please fill them out.");
            return;
        }
        if (Number(form.people) < 1) {
            toast.error("Number of people must be at least 1.");
            return;
        }
        if (!form.date) {
            toast.error("Please select a date.");
            return;
        }
        setSubmitting(true);
        try {
            const contactResult: any = await ContactService.create(form as any);
            const nameParts = form.name.trim().split(/\s+/);
            const firstName = nameParts[0] || "-";
            const lastName = nameParts.slice(1).join(" ") || "-";
            const bookingPayload: any = {
                tour: "guide-service",
                tourName: "Guide Service – Private & Flexible",
                price: 0,
                totalPrice: 0,
                totalDepositPrice: 0,
                firstName,
                lastName,
                email: form.email,
                contact: form.mobile,
                date: form.date,
                people: Number(form.people),
                hotel: "",
                special: `Subject: ${form.subject}\n${form.content}\n[contactId:${contactResult.id}]`,
                status: "wait",
                currency: "THB",
            };
            const booking: any = await bookingService.createBooking(bookingPayload);
            try { await bookingService.sendLineNotify({ ...bookingPayload, id: booking.id } as any); } catch {}
            try { await bookingService.sendEmailNotify({ ...bookingPayload, id: booking.id } as any); } catch {}
            toast.success(`Request sent! Booking ID: ${booking.id}`);
            navigate(`/checkout?id=${booking.id}`);
        } catch (err) {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const scrollToBottom = () => {
        const el = document.getElementById("form");
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };


    return (
        <main className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="container-x py-16">
                <div className="grid md:grid-cols-2 gap-8 items-start">
                    <div className="h-[600px] overflow-hidden">
                        <img
                            src="/images/album911 (68).jpg"
                            className="w-full h-full object-cover"
                            alt="Creative Tour Guru - Guide Service Thailand"
                        />
                    </div>

                    <div className="space-y-5">
                        <h1 className="text-4xl font-bold text-gray-900">
                            Guide Service – Private & Flexible
                        </h1>

                        <p className="text-gray-700 leading-relaxed">
                            Discover Thailand your way with a professional, licensed English-speaking
                            guide based in Bangkok, Chiang Mai, Phuket, and other major destinations.
                            Perfect for free days, custom routes, or special events.
                        </p>

                        {/* Private Guide Service (Hourly) */}
                        <div className="space-y-3 text-gray-700">
                            <p className="font-semibold text-lg"> Private Guide Service (Hourly)</p>
                            <ul className="list-disc ml-5 space-y-1">
                                <li>Show you hidden spots, markets, and temples</li>
                                <li>Assist with translation, shopping, and dining</li>
                                <li>Design a custom walking or city tour on the spot</li>
                            </ul>
                            <p>Minimum hours apply. Ideal for travelers who want a flexible companion.</p>
                        </div>

                        {/* Car & Guide Service */}
                        <div className="space-y-3 text-gray-700">
                            <p className="font-semibold text-lg"> Car & Guide Service (Full / Half Day)</p>
                            <ul className="list-disc ml-5 space-y-1">
                                <li>
                                    Custom routes in and around Bangkok, Chiang Mai, Phuket, Pattaya,
                                    Ayutthaya, Kanchanaburi, and more
                                </li>
                                <li>Great for temple visits, viewpoints, cafés, and photo stops</li>
                                <li>Door-to-door hotel pickup and drop-off</li>
                            </ul>
                        </div>

                        {/* Festival & Special Event Guiding */}
                        <div className="space-y-3 text-gray-700">
                            <p className="font-semibold text-lg"> Festival & Special Event Guiding</p>
                            <ul className="list-disc ml-5 space-y-1">
                                <li>
                                    <strong>Loy Krathong & Yi Peng (Chiang Mai)</strong> – floating
                                    krathongs & sky lanterns
                                </li>
                                <li>
                                    <strong>Moon Festival</strong> (Mid-Autumn Ceremony, Phanat Nikhom)
                                    – local traditions & community rituals
                                </li>
                                <li>Other cultural parades, fairs, and seasonal events on request</li>
                            </ul>
                        </div>

                        <p className="text-gray-700">
                            All services are private and fully customizable to your interests,
                            timings, and preferred pace.
                        </p>

                        <button
                            onClick={scrollToBottom}
                            className="button text-white font-medium px-6 py-3 transition duration-200"
                        >
                            Hire a Guide
                        </button>
                    </div>
                </div>
            </section>

            <section className="w-full h-[520px]">
                <img src="/images/train (8).jpg" 
                className="w-full h-full object-cover brightness-75"
                alt="guid rate cover" />
            </section>

            <section className="container-x py-14">
                <div className="max-w-3xl space-y-6 text-gray-700">

                    <h2 className="text-3xl font-bold text-gray-900">
                        Guide Service Rates
                    </h2>

                    <p>
                        Our professional, licensed guide service is available for private sightseeing, cultural experiences, and custom programs.
                    </p>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                            Minimum Booking Requirement
                        </h3>
                        <p>
                            A minimum booking of 2 hours is required for all guide services.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                            Hourly Rates
                        </h3>
                        <ul className="list-disc ml-5 space-y-1">
                            <li>2-hour service: THB 1,500 per hour</li>
                            <li>3–5 hour service: THB 1,200 per hour</li>
                        </ul>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                            Extended Services
                        </h3>
                        <p>
                            For tours lasting more than 5 hours, we recommend booking a Half-Day or Full-Day guide service.
                        </p>
                        <p>
                            Please contact us for customized pricing and itinerary planning.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                            Important Notes
                        </h3>
                        <ul className="list-disc ml-5 space-y-1">
                            <li>Rates are per guide and exclusive of transportation, entrance fees, and meals, unless otherwise stated.</li>
                            <li>Guide services are provided by licensed, English-speaking local guides.</li>
                            <li>Pick-up time and meeting location can be arranged based on the customer’s preference.</li>
                        </ul>
                    </div>

                </div>
            </section>



            {/* cert */}
            <section className="container-x grid md:grid-cols-2 gap-10 items-center py-10">
                <div className="space-y-4 text-gray-700 leading-relaxed">
                    <h2 className="text-2xl font-semibold text-gray-900">
                        Tourism Business License Information
                    </h2>

                    <p><strong>License No.:</strong> 14/04357</p>

                    <p>
                        Issued by the Registrar of Tourism Businesses and Tour Guides (Central Region),
                        Department of Tourism, Thailand.
                    </p>

                    <p>
                        This license is granted to <strong>Creative Tour Guru (Thailand) Co., Ltd.</strong><br />
                        Corporate Registration No.: <strong>0125563000485</strong>
                    </p>

                    <p>
                        Authorized to operate a tourism business under Section 15 of the Tourism Business and
                        Tour Guide Act B.E. 2551 (2008).
                    </p>

                    <p><strong>Business Type:</strong> Inbound Tour Operator</p>

                    <p>
                        Registered Thai Name:<br />
                        <strong>บริษัท ครีเอทีฟ ทัวร์ กูรู (ไทยแลนด์) จำกัด</strong>
                    </p>

                    <p>
                        Registered English Name:<br />
                        <strong>CREATIVE TOUR GURU (THAILAND) COMPANY LIMITED</strong>
                    </p>

                    <p>
                        <strong>Registered Office Address:</strong><br />
                        81/215 Daza Presto Wongwaen Pinklao Village, Moo 3<br />
                        Sala Klang Subdistrict, Bang Kruai District<br />
                        Nonthaburi, 11130, Thailand
                    </p>

                    <p>
                        <strong>Validity:</strong> 17 April 2026 - 16 April  2028
                    </p>
                </div>

                <div className="flex justify-center">
                    <img
                        src="/licenese/cert.jpg"
                        alt="Tourism business license - Creative Tour Guru"
                        className="rounded-lg shadow-lg border border-zinc-100"
                    />
                </div>
                {/* <div className="flex justify-center">
                    <img
                        src="/licenese/cert_2.jpg"
                        alt="Tourism business license - Creative Tour Guru"
                        className="rounded-lg shadow-lg border border-zinc-100"
                    />
                </div> */}
            </section>


            {/* Features Section */}
            <section className="bg-gray-50 border-t border-gray-100 py-16">
                <div className="container-x text-center">
                    {/* <h2 className="text-2xl font-bold mb-6">
                        Some of our customer gallery
                    </h2> */}

                    <ImageViewer
                        className="columns-3"
                        images={[
                            "/images/thailand2 (5).jpg",
                            "/images/thailand6 (2).jpg",
                            "/images/thailand2 (4).jpg",
                            "/images/album911 (77).jpg",
                            "/images/album911 (76).jpg",
                            "/images/album911 (66).jpg",
                            "/images/album911 (22).jpg",
                            "/images/album911 (14).jpg",
                            "/images/album911 (3).jpg",
                            "/images/album911 (6).jpg",
                            "/images/album911 (11).jpg",
                            "/images/album911 (12).jpg",
                            "/images/album911 (16).jpg",
                            "/images/album911 (22).jpg",
                            "/images/album911 (31).jpg",
                            "/images/album911 (26).jpg",
                            "/images/album911 (33).jpg",
                            "/images/album911 (49).jpg",
                            "/images/album911 (53).jpg",
                            "/images/album911 (58).jpg",
                            "/images/album911 (64).jpg",
                            "/images/album911 (63).jpg",
                            "/images/album911 (69).jpg",
                            "/images/bangkok (24).jpg",
                            "/images/beach (12).jpg",
                            "/images/boat (14).jpg",
                            "/images/boat (9).jpg",
                            "/images/chaingmai (4).jpg",
                            "/images/chaingmai (3).jpg",
                            "/images/chaingmai_3 (1).jpg",
                            "/images/chaingmai_3 (14).jpg",
                            "/images/chaingmai_3 (19).jpg",
                            "/images/chaingmai_3 (26).jpg",
                            "/images/chaingmai_3 (33).jpg",
                            "/images/chaingmai_3 (32).jpg",
                            "/images/kohphiphi (9).jpg",
                            "/images/kohphiphi (10).jpg",
                            "/images/kohphiphi (23).jpg",
                            "/images/kohphiphi (27).jpg",
                            "/images/kohphiphi (33).jpg",
                        ]} />

                </div>
            </section>

            <div
                id="form"
                className="grid mt-10 max-w-4xl mx-auto gap-10 md:gap-16 mb-20 h-full overflow-hidden">


                <div className="md:col-span-5 order-2 px-4 md:order-1">
                    <Typography variant="h4" sx={{
                        fontSize: '26px',
                        fontWeight: 700,
                        mb: 4,

                    }}>
                        Hire Guide with Creative Tour Guru
                    </Typography>


                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3, // Increased gap for better spacing
                        }}
                    >
                        <TextField
                            name="name"
                            label="NAME"
                            variant="standard"
                            value={form.name}
                            onChange={handleChange}
                            fullWidth
                            sx={textFieldStyles}
                            required
                            InputLabelProps={{ required: false }}
                        />
                        <TextField
                            name="mobile"
                            label="MOBILE"
                            variant="standard"
                            value={form.mobile}
                            onChange={handleChange}
                            fullWidth
                            sx={textFieldStyles}
                            required
                            InputLabelProps={{ required: false }}
                        />
                        <TextField
                            name="email"
                            label="EMAIL"
                            variant="standard"
                            value={form.email}
                            onChange={handleChange}
                            fullWidth
                            sx={textFieldStyles}
                            required
                            InputLabelProps={{ required: false }}
                        />
                        <TextField
                            name="people"
                            label="NUMBER OF PEOPLE"
                            variant="standard"
                            type="number"
                            value={form.people}
                            onChange={handleChange}
                            fullWidth
                            sx={textFieldStyles}
                            required
                            InputLabelProps={{ required: false }}
                            slotProps={{ htmlInput: { min: 1 } }}
                        />
                        <TextField
                            name="date"
                            label="DATE"
                            type="date"
                            variant="standard"
                            value={form.date}
                            onChange={handleChange}
                            fullWidth
                            sx={textFieldStyles}
                            required
                            InputLabelProps={{ shrink: true, required: false }}
                        />
                        <TextField
                            name="subject"
                            label="SUBJECT"
                            variant="standard"
                            value={form.subject}
                            fullWidth
                            sx={textFieldStyles}
                            InputProps={{ readOnly: true }}
                            required
                            InputLabelProps={{ required: false }}
                        />
                        <TextField
                            name="content"
                            label="CONTENT"
                            variant="outlined"
                            className="z-0"
                            value={form.content}
                            onChange={handleChange}
                            multiline
                            rows={4} // Increased rows for content
                            fullWidth
                            required
                            sx={contentFieldStyles} // Use new outlined styles
                            InputLabelProps={{ required: false }}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={submitting}
                            sx={{
                                mt: 2,
                                bgcolor: PRIMARY_COLOR,
                                border: `2px solid ${PRIMARY_COLOR}`,
                                boxShadow: "none",
                                color: "white",
                                fontSize: "1rem",
                                fontWeight: 600,
                                borderRadius: 0,
                                py: 1.5,
                                transition: 'all 0.3s',
                                "&:hover": {
                                    bgcolor: "white",
                                    border: `2px solid ${PRIMARY_COLOR}`,
                                    boxShadow: "none",
                                    color: PRIMARY_COLOR
                                },
                            }}
                        >
                            {submitting ? "Submitting..." : "Hire Guide"}
                        </Button>
                    </Box>
                </div>



            </div>

        </main>
    );
}
