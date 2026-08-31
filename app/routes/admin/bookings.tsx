import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatCurrency } from "~/lib/utils/currencyFormator";
import type { BookingModel, BookingStatus } from "~/models/booking";
import { bookingService } from "~/services/bookingService";
import BookingRow, { BookingCard, BookingDetailModal } from "./components/BookingRow";
import Loading from "~/components/Loading";




export default function Bookings() {
    const [isUpdating, setIsUpdating] = useState(false);
    const [bookingList, setBookingList] = useState<BookingModel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<BookingStatus | 'all'>('all');

    // For modal
    const [showModal, setShowModal] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<BookingStatus | null>(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const queryId = searchParams.get("id");

    useEffect(() => {
        setIsLoading(true);
        const tourCache = new Map<string, { title: string; slug: string }>();
        const enrich = async (raw: BookingModel[]) => {
            const enriched = await Promise.all(
                raw.map(async (data) => {
                    let tourName = (data as any).tourName || "";
                    let tourSlug = (data as any).tourSlug || "";
                    if (data.tour && !tourName) {
                        if (tourCache.has(data.tour)) {
                            const c = tourCache.get(data.tour)!;
                            tourName = c.title;
                            tourSlug = c.slug;
                        } else {
                            try {
                                const { tourService } = await import("~/services/tourService");
                                const t = await tourService.getById(data.tour);
                                tourName = t?.title || "";
                                tourSlug = t?.slug || "";
                                tourCache.set(data.tour, { title: tourName, slug: tourSlug });
                            } catch {}
                        }
                    }
                    return { ...data, tourName, tourSlug } as BookingModel;
                })
            );
            enriched.sort((a: any, b: any) => {
                const ta = a.created_at?.toMillis?.() ?? (a.created_at ? new Date(a.created_at).getTime() : 0);
                const tb = b.created_at?.toMillis?.() ?? (b.created_at ? new Date(b.created_at).getTime() : 0);
                return tb - ta;
            });
            setBookingList(enriched);
            setIsLoading(false);
            setError(null);
        };

        const unsub = bookingService.listenBookings(
            (raw) => { enrich(raw); },
            (err) => {
                console.error("Realtime bookings error:", err);
                setError("Realtime connection failed. Retrying...");
                setIsLoading(false);
            }
        );
        return () => unsub();
    }, []);

    const handleConfirmUpdate = async () => {
        if (!selectedBookingId || !selectedStatus) return;
        try {
            setIsUpdating(true);
            await bookingService.updateBooking(selectedBookingId, { status: selectedStatus });
            setShowModal(false);
        } catch {
            alert("Failed to update booking status.");
        } finally {
            setIsUpdating(false);
        }
    };

    const andaBookings = bookingList.filter(b => `${b.firstName} ${b.lastName}`.trim().toLowerCase() === 'anda la-ngu' || `${b.firstName}`.trim().toLowerCase() === 'anda la-ngu');
    const [purging, setPurging] = useState(false);
    const purgeAnda = async () => {
        if (andaBookings.length === 0) return;
        if (!confirm(`Delete ${andaBookings.length} booking(s) for "Anda La-ngu"? This cannot be undone.`)) return;
        setPurging(true);
        try {
            for (const b of andaBookings) {
                if (b.id) await bookingService.deleteBooking(b.id);
            }
        } catch (e) {
            alert("Purge failed: " + (e as Error).message);
        } finally {
            setPurging(false);
        }
    };

    const openConfirmModal = (bookingId: string, newStatus: BookingStatus) => {
        setSelectedBookingId(bookingId);
        setSelectedStatus(newStatus);
        setShowModal(true);
    };

    const getStatusClasses = (status: BookingModel['status']): string => {
        switch (status) {
            case 'wait': return 'bg-amber-400 text-white border border-amber-500 shadow-sm animate-pulse';
            case 'complete': return 'bg-green-100 text-green-800 border border-green-200';
            case 'paid': return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
            case 'invoiced': return 'bg-sky-100 text-sky-800 border border-sky-200';
            case 'unpaid': return 'bg-orange-100 text-orange-800 border border-orange-200';
            default: return 'bg-red-100 text-red-800 border border-red-200';
        }
    };

    if (error) return <main className="p-4 lg:p-8 max-w-7xl mx-auto text-red-600 flex items-center gap-2">{error} <button onClick={() => window.location.reload()} className="underline text-sm">Retry</button></main>;

    const counts = {
        all: bookingList.length,
        wait: bookingList.filter(b => b.status === 'wait').length,
        paid: bookingList.filter(b => b.status === 'paid').length,
        unpaid: bookingList.filter(b => b.status === 'unpaid').length,
        invoiced: bookingList.filter(b => b.status === 'invoiced').length,
        complete: bookingList.filter(b => b.status === 'complete').length,
    } as const;
    const filtered = filter === 'all' ? bookingList : bookingList.filter(b => b.status === filter);
    const queryBooking = queryId ? bookingList.find(b => b.id === queryId) : null;

    return (
        <main className="p-3 sm:p-4 lg:p-8 max-w-7xl mx-auto">
            <h1 className="font-bold text-2xl sm:text-3xl mb-4 sm:mb-5">Bookings</h1>

            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center gap-2">
                    <h2 className="font-bold text-base sm:text-lg text-slate-900">Recent Bookings</h2>
                    <div className="flex items-center gap-2 shrink-0">
                        {import.meta.env.DEV && andaBookings.length > 0 && (
                            <button onClick={purgeAnda} disabled={purging} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50">
                                {purging ? 'Removing...' : `Remove Anda La-ngu (${andaBookings.length})`}
                            </button>
                        )}
                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600"><span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />Live</span>
                        <span className="text-xs sm:text-sm text-slate-500">{filtered.length}/{bookingList.length}</span>
                    </div>
                </div>
                {import.meta.env.DEV && andaBookings.length > 0 && (
                    <div className="sm:hidden px-4 py-2 border-b border-red-100 bg-red-50 flex justify-between items-center">
                        <span className="text-xs font-medium text-red-700">{andaBookings.length} test booking(s) found</span>
                        <button onClick={purgeAnda} disabled={purging} className="px-3 py-1 rounded-full text-xs font-semibold bg-red-600 text-white disabled:opacity-50">{purging ? '...' : 'Remove'}</button>
                    </div>
                )}
                <div className="px-4 sm:px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex gap-2 overflow-x-auto scrollbar-none flex-nowrap">
                    {([
                        { key: 'all' as const, label: 'All', count: counts.all },
                        { key: 'wait' as const, label: 'Wait', count: counts.wait },
                        { key: 'paid' as const, label: 'Paid', count: counts.paid },
                        { key: 'unpaid' as const, label: 'Unpaid', count: counts.unpaid },
                        { key: 'invoiced' as const, label: 'Invoiced', count: counts.invoiced },
                        { key: 'complete' as const, label: 'Complete', count: counts.complete },
                    ] as const).map(tab => {
                        const active = filter === tab.key;
                        const base = tab.key === 'all' ? 'bg-slate-900 text-white border-slate-900' : getStatusClasses(tab.key as BookingStatus);
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${active ? base + ' shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                            >
                                <span className="capitalize">{tab.label}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>{tab.count}</span>
                            </button>
                        );
                    })}
                </div>

                {isLoading ? (
                    <div className="flex py-12 items-center justify-center gap-2 flex-col text-zinc-700">
                        <Loading />
                        <div>Loading...</div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 text-sm">No {filter !== 'all' ? filter : ''} bookings found</div>
                ) : (
                    <>
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                                    <tr>
                                        <th className="px-6 py-4 whitespace-nowrap">Customer</th>
                                        <th className="px-6 py-4 whitespace-nowrap">Tour</th>
                                        <th className="px-6 py-4 whitespace-nowrap">Date</th>
                                        <th className="px-6 py-4 whitespace-nowrap">Amount</th>
                                        <th className="px-6 py-4 whitespace-nowrap">Status</th>
                                        <th className="px-6 py-4 whitespace-nowrap">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((booking) => (
                                        <BookingRow
                                            key={booking.id}
                                            booking={booking}
                                            isUpdating={isUpdating}
                                            openConfirmModal={openConfirmModal}
                                            getStatusClasses={getStatusClasses}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="md:hidden divide-y divide-slate-100">
                            {filtered.map((booking) => (
                                <BookingCard
                                    key={booking.id}
                                    booking={booking}
                                    isUpdating={isUpdating}
                                    openConfirmModal={openConfirmModal}
                                    getStatusClasses={getStatusClasses}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {queryBooking && (
                <BookingDetailModal
                    open={!!queryBooking}
                    booking={queryBooking}
                    onClose={() => {
                        const next = new URLSearchParams(searchParams);
                        next.delete("id");
                        setSearchParams(next, { replace: true });
                    }}
                    onSave={async (updated) => {
                        try {
                            await bookingService.updateBooking(queryBooking.id!, updated);
                            toast.success("Booking updated");
                        } catch { toast.error("Update failed"); }
                    }}
                />
            )}

            {/* CONFIRM MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3">
                    <div className="bg-white p-6 rounded-xl shadow-lg max-w-sm w-full">
                        <h2 className="text-lg font-bold mb-3">Confirm Status Change</h2>

                        <p className="text-sm text-slate-700 mb-6">
                            Are you sure you want to change the status to{" "}
                            <strong className="capitalize">{selectedStatus}</strong>?
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowModal(false)}
                                disabled={isUpdating}
                                className="px-4 py-2 rounded-md border disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleConfirmUpdate}
                                disabled={isUpdating}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50 flex items-center gap-2"
                            >
                                {isUpdating && (
                                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                )}
                                {isUpdating ? "Updating..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
