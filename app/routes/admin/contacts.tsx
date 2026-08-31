import { useState } from "react";
import { useLoaderData, useFetcher, redirect } from "react-router";
import type { Contact } from "~/models/contactModel";
import { ContactService } from "~/services/contactService";
import type { Route } from "./+types/contacts";

// --- Loader & Action ---

export async function loader() {
    const contacts = await ContactService.getAll();
    return { contacts };
}

export async function action({ request }: Route.ActionArgs) {
    const formData = await request.formData();
    const intent = formData.get("intent");

    if (intent === "update-status") {
        const id = formData.get("id")!.toString();
        const status : "read" | "unread" | "done" | "progress" | undefined = formData.get("status")!.toString() as any;

        await ContactService.update(id, { status });

        return null; // Returning null automatically triggers the loader to re-fetch data
    }

    return redirect("/admin/contacts");
}

// --- Main Page Component ---

export default function ContactsListPage() {
    const { contacts } = useLoaderData<typeof loader>();
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [filter, setFilter] = useState<string>('all');
    const [purging, setPurging] = useState(false);
    const autoReadFetcher = useFetcher();

    const norm = (s: any) => !s || s === '-' ? 'unread' : s;
    const handleSelectContact = (c: any) => {
        if (norm(c.status) === 'unread') {
            setSelectedContact({ ...c, status: 'read' });
            autoReadFetcher.submit({ intent: 'update-status', id: c.id, status: 'read' }, { method: 'post' });
        } else {
            setSelectedContact(c);
        }
    };
    const counts = {
        all: contacts.length,
        unread: contacts.filter((c: any) => norm(c.status) === 'unread').length,
        read: contacts.filter((c: any) => c.status === 'read').length,
        progress: contacts.filter((c: any) => c.status === 'progress').length,
        done: contacts.filter((c: any) => c.status === 'done').length,
    } as const;
    const filtered = filter === 'all' ? contacts : contacts.filter((c: any) => norm(c.status) === filter);
    const andaContacts = contacts.filter((c: any) => (c.name || '').trim().toLowerCase() === 'anda la-ngu');
    const purgeAnda = async () => {
        if (andaContacts.length === 0) return;
        if (!confirm(`Delete ${andaContacts.length} contact(s) for "Anda La-ngu"?`)) return;
        setPurging(true);
        try {
            for (const c of andaContacts) {
                await ContactService.delete((c as any).id);
            }
            window.location.reload();
        } catch (e) { alert("Purge failed: " + (e as Error).message); } finally { setPurging(false); }
    };

    return (
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-12">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-8">All Contacts</h1>

            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center gap-2">
                    <h2 className="font-bold text-base sm:text-lg text-slate-900">Recent Contacts</h2>
                    <div className="flex items-center gap-2 shrink-0">
                        {import.meta.env.DEV && andaContacts.length > 0 && <button onClick={purgeAnda} disabled={purging} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50">{purging ? 'Removing...' : `Remove Anda La-ngu (${andaContacts.length})`}</button>}
                        <span className="text-xs sm:text-sm text-slate-500">{filtered.length}/{contacts.length}</span>
                    </div>
                </div>
                {import.meta.env.DEV && andaContacts.length > 0 && <div className="sm:hidden px-4 py-2 border-b border-red-100 bg-red-50 flex justify-between items-center"><span className="text-xs font-medium text-red-700">{andaContacts.length} test contact(s)</span><button onClick={purgeAnda} disabled={purging} className="px-3 py-1 rounded-full text-xs font-semibold bg-red-600 text-white disabled:opacity-50">{purging ? '...' : 'Remove'}</button></div>}
                <div className="px-4 sm:px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex gap-2 overflow-x-auto scrollbar-none flex-nowrap">
                    {([
                        { key: 'all', label: 'All', count: counts.all },
                        { key: 'unread', label: 'Unread', count: counts.unread },
                        { key: 'read', label: 'Read', count: counts.read },
                        { key: 'progress', label: 'Progress', count: counts.progress },
                        { key: 'done', label: 'Done', count: counts.done },
                    ] as const).map(tab => {
                        const active = filter === tab.key;
                        const isUnreadTab = tab.key === 'unread';
                        const base = getStatusClasses(tab.key === 'all' ? 'unread' : tab.key);
                        const showUnreadPulse = isUnreadTab && tab.count > 0;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${active ? (tab.key === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : base + ' border-current shadow-sm') : isUnreadTab && tab.count > 0 ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                            >
                                {showUnreadPulse && <span className="h-1.5 w-1.5 bg-red-500 rounded-full animate-pulse" />}
                                <span className="capitalize">{tab.label}</span>
                                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${active ? 'bg-white/20 text-white' : isUnreadTab && tab.count > 0 ? 'bg-red-100 text-red-700' : tab.key === 'all' ? 'bg-slate-100 text-slate-600' : getStatusClasses(tab.key) }`}>{tab.count}</span>
                            </button>
                        );
                    })}
                </div>

                {filtered.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 text-sm">No {filter !== 'all' ? filter : ''} contacts found</div>
                ) : (
                    <>
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold text-left">
                                        <th className="px-6 py-3 whitespace-nowrap">Date</th>
                                        <th className="px-6 py-3 whitespace-nowrap">Name</th>
                                        <th className="px-6 py-3 whitespace-nowrap">Email</th>
                                        <th className="px-6 py-3 whitespace-nowrap">Mobile</th>
                                        <th className="px-6 py-3 whitespace-nowrap">Status</th>
                                        <th className="px-6 py-3 whitespace-nowrap">Change Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((c: any) => (
                                        <ContactRow
                                            key={c.id}
                                            contact={c}
                                            onRowClick={() => handleSelectContact(c)}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="md:hidden divide-y divide-slate-100">
                            {filtered.map((c: any) => (
                                <ContactCard
                                    key={c.id}
                                    contact={c}
                                    onRowClick={() => handleSelectContact(c)}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {selectedContact && (
                <ContactDetailModal
                    contact={selectedContact}
                    onClose={() => setSelectedContact(null)}
                />
            )}
        </div>
    );
}

// --- Sub Components ---

function formatContactDate(ts: any) {
    try {
        const d = ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null;
        if (!d || isNaN(d.getTime())) return "-";
        return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return "-"; }
}

function ContactRow({
    contact,
    onRowClick,
}: {
    contact: any;
    onRowClick: () => void;
}) {
    const fetcher = useFetcher();

    const rawOptimistic = fetcher.formData?.get("status") ? fetcher.formData.get("status") as string : contact.status;
    const optimisticStatus = !rawOptimistic || rawOptimistic === '-' ? 'unread' : rawOptimistic;
    const isUpdating = fetcher.state !== "idle";
    const isUnread = optimisticStatus === 'unread';
    const isRead = optimisticStatus === 'read';
    return (
        <tr
            className={`cursor-pointer border-l-2 ${isUnread ? 'bg-red-50/40 hover:bg-red-50 border-red-400' : isRead ? 'opacity-50 hover:opacity-80 hover:bg-slate-50 border-transparent' : 'hover:bg-slate-50 border-transparent'}`}
            onClick={onRowClick}
        >
            <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">{formatContactDate(contact.created_at)}</td>
            <td className={`px-6 py-4 ${isUnread ? 'font-semibold text-slate-900' : ''}`}><span className="inline-flex items-center gap-2">{isUnread && <span className="h-2 w-2 bg-red-500 rounded-full animate-pulse shrink-0" />}{contact.name}</span></td>
            <td className={`px-6 py-4 truncate max-w-[200px] ${isUnread ? 'font-medium' : ''}`}>{contact.email}</td>
            <td className="px-6 py-4">{contact.mobile || "-"}</td>

            <td className="px-6 py-4">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs capitalize font-medium ${getStatusClasses(optimisticStatus)}`}>
                    {isUnread && <span className="h-1.5 w-1.5 bg-current rounded-full" />}{optimisticStatus}
                </span>
            </td>

            {/* Dropdown with Fetcher */}
            <td className="px-6 py-4">
                <fetcher.Form method="post" onClick={(e) => e.stopPropagation()}>
                    <input type="hidden" name="intent" value="update-status" />
                    <input type="hidden" name="id" value={contact.id} />
                    
                    <select
                        name="status"
                        value={optimisticStatus}
                        onChange={(e) => {
                            // Automatically submit the form when the selection changes
                            fetcher.submit(e.target.form);
                        }}
                        // Optional: Disable only if you want to prevent rapid changes, 
                        // strictly speaking not needed with optimistic UI
                        // disabled={isUpdating} 
                        className={`block w-full text-sm border border-slate-300 rounded-md py-1.5 pl-3 pr-8 transition-opacity ${
                            isUpdating ? "opacity-50" : "opacity-100"
                        }`}
                    >
                        {CONTACT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                        ))}
                    </select>
                </fetcher.Form>
            </td>
        </tr>
    );
}

const CONTACT_STATUSES = ["unread", "read", "progress", "done"] as const;

function getStatusClasses(status?: string) {
    switch (status) {
        case "unread":
            return "bg-red-100 text-red-700";
        case "read":
            return "bg-blue-100 text-blue-700";
        case "progress":
            return "bg-yellow-100 text-yellow-700";
        case "done":
            return "bg-green-100 text-green-700";
        default:
            return "bg-gray-100 text-gray-600";
    }
}

function ContactCard({ contact, onRowClick }: { contact: any; onRowClick: () => void }) {
    const fetcher = useFetcher();
    const rawOptimistic = fetcher.formData?.get("status") ? fetcher.formData.get("status") as string : contact.status;
    const optimisticStatus = !rawOptimistic || rawOptimistic === '-' ? 'unread' : rawOptimistic;
    const isUpdating = fetcher.state !== "idle";
    const isUnread = optimisticStatus === 'unread';
    const isRead = optimisticStatus === 'read';
    return (
        <div className={`p-4 flex flex-col gap-3 active:bg-slate-50 border-l-4 ${isUnread ? 'bg-red-50/50 border-red-400' : isRead ? 'opacity-60 hover:opacity-80 border-transparent bg-white' : 'border-transparent bg-white'}`} onClick={onRowClick}>
            <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                    <div className={`text-sm truncate inline-flex items-center gap-1.5 ${isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-900'}`}>{isUnread && <span className="h-2 w-2 bg-red-500 rounded-full animate-pulse shrink-0" />}{contact.name || "-"}</div>
                    <div className={`text-xs truncate ${isUnread ? 'text-slate-700 font-medium' : 'text-slate-500'}`}>{contact.email || "-"}</div>
                    <div className="text-xs text-slate-400">{contact.mobile || "-"} · {formatContactDate(contact.created_at)}</div>
                </div>
                <span className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs capitalize font-medium ${getStatusClasses(optimisticStatus)}`}>{isUnread && <span className="h-1.5 w-1.5 bg-current rounded-full" />}{optimisticStatus}</span>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
                <fetcher.Form method="post">
                    <input type="hidden" name="intent" value="update-status" />
                    <input type="hidden" name="id" value={contact.id} />
                    <select
                        name="status"
                        value={optimisticStatus}
                        onChange={(e) => fetcher.submit(e.target.form)}
                        className={`block w-full text-sm border border-slate-300 rounded-lg py-2.5 pl-3 pr-8 bg-white transition-opacity ${isUpdating ? "opacity-50" : "opacity-100"}`}
                    >
                        {CONTACT_STATUSES.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                </fetcher.Form>
            </div>
        </div>
    );
}

function ContactDetailModal({
    contact,
    onClose,
}: {
    contact: any;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-xl overflow-hidden shadow-xl w-full max-w-lg p-4 sm:p-6 relative max-h-[90vh] overflow-y-auto my-auto">
                <button
                    className="absolute top-3 right-3 text-slate-600 hover:text-black"
                    onClick={onClose}
                >
                    ✕
                </button>

                <h2 className="text-xl font-semibold mb-4 pr-6">Contact Detail</h2>

                <div className="space-y-3 text-sm">
                    <Detail label="Date" value={formatContactDate(contact.created_at)} />
                    <Detail label="Name" value={contact.name} />
                    <Detail label="Mobile" value={contact.mobile} />
                    <Detail label="Email" value={contact.email} />
                    <Detail label="Subject" value={contact.subject} />
                    <Detail label="Type" value={contact.type} />
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 py-1 text-sm">
                        <span className="text-slate-500 shrink-0">Status</span>
                        {(() => { const s = !contact.status || contact.status === '-' ? 'unread' : contact.status; return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs capitalize font-medium self-end sm:self-auto ${getStatusClasses(s)}`}>{s === 'unread' && <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse" />}{s}</span>; })()}
                    </div>
                    <Detail label="Content" value={contact.content} />
                </div>
            </div>
        </div>
    );
}

function Detail({ label, value }: { label: string; value: any }) {
    return (
        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 py-1 text-sm">
            <span className="text-slate-500 shrink-0">{label}</span>
            <span className="font-medium text-right break-all min-w-0 sm:max-w-[60%]">{value || "-"}</span>
        </div>
    );
}