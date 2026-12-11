"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const NEEDS = ["rescue", "medical", "food", "water", "shelter", "other"] as const;
const URGENCIES = ["critical", "moderate", "low"] as const;

type Need = (typeof NEEDS)[number];
type Urgency = (typeof URGENCIES)[number];

interface HelpRequest {
    _id: string;
    message: string;
    phone: string;
    location?: { lat: number; lng: number };
    status: string;
    urgency?: Urgency;
    needs?: Need[];
    placeText?: string;
    peopleCount?: number;
    adminNote?: string;
    createdAt: string;
}

function RequestCard({ request, onDone }: { request: HelpRequest; onDone: (id: string, saved?: HelpRequest) => void }) {
    const [urgency, setUrgency] = useState<Urgency | "">(request.urgency ?? "");
    const [needs, setNeeds] = useState<Need[]>(request.needs ?? []);
    const [placeText, setPlaceText] = useState(request.placeText ?? "");
    const [peopleCount, setPeopleCount] = useState(request.peopleCount?.toString() ?? "");
    const [adminNote, setAdminNote] = useState(request.adminNote ?? "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function send(action: "save" | "reject" | "duplicate") {
        setBusy(true);
        setError(null);
        try {
            const res = await apiFetch<{ request: HelpRequest }>(`/help-requests/${request._id}`, {
                method: "PATCH",
                body: JSON.stringify({ action, urgency: urgency || undefined, needs, placeText, peopleCount, adminNote }),
            });
            onDone(request._id, action === "save" ? res.request : undefined);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Could not update.");
        } finally {
            setBusy(false);
        }
    }

    const toggleNeed = (n: Need) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

    return (
        <article className="grid gap-6 rounded-xl border border-neutral-100 bg-white p-5 shadow-sm md:grid-cols-2">
            <div>
                <p className="text-xs text-neutral-500 mb-2">
                    {new Date(request.createdAt).toLocaleString()} · {request.status}
                </p>
                {/* The message is untrusted text: React escapes it, whitespace-pre-wrap keeps line breaks. */}
                <p className="whitespace-pre-wrap rounded-lg bg-neutral-50 p-3 text-sm text-neutral-900">{request.message}</p>
                <p className="mt-3 text-sm">
                    Phone: <a href={`tel:${request.phone}`} className="font-medium underline">{request.phone}</a>
                </p>
                {request.location && (
                    <p className="text-sm">
                        <a
                            className="underline"
                            target="_blank"
                            rel="noreferrer"
                            href={`https://www.openstreetmap.org/?mlat=${request.location.lat}&mlon=${request.location.lng}#map=16/${request.location.lat}/${request.location.lng}`}
                        >
                            GPS location
                        </a>{" "}
                        ({request.location.lat.toFixed(4)}, {request.location.lng.toFixed(4)})
                    </p>
                )}
            </div>

            <div className="space-y-3">
                <div>
                    <label htmlFor={`urg-${request._id}`} className="block text-sm font-medium mb-1">Urgency</label>
                    <select
                        id={`urg-${request._id}`}
                        value={urgency}
                        onChange={(e) => setUrgency(e.target.value as Urgency | "")}
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2"
                    >
                        <option value="">Not reviewed</option>
                        {URGENCIES.map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                </div>

                <fieldset>
                    <legend className="text-sm font-medium mb-1">Needs</legend>
                    <div className="flex flex-wrap gap-3">
                        {NEEDS.map((n) => (
                            <label key={n} className="flex items-center gap-1 text-sm">
                                <input type="checkbox" checked={needs.includes(n)} onChange={() => toggleNeed(n)} />
                                {n}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <Input label="Place (as written)" value={placeText} onChange={(e) => setPlaceText(e.target.value)} maxLength={200} />
                <Input label="People" type="number" min={1} value={peopleCount} onChange={(e) => setPeopleCount(e.target.value)} />
                <Input label="Internal note" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} maxLength={500} />

                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

                <div className="flex flex-wrap gap-2">
                    <Button size="sm" disabled={busy || !urgency} onClick={() => send("save")}>Save as ready</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => send("duplicate")}>Duplicate</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => send("reject")}>Reject</Button>
                </div>
            </div>
        </article>
    );
}

export default function HelpRequestsPage() {
    const { data: session, isPending } = authClient.useSession();
    const isAdmin = session?.user?.role === "admin";
    const [requests, setRequests] = useState<HelpRequest[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAdmin) return;
        apiFetch<{ requests: HelpRequest[] }>("/help-requests")
            .then((data) => setRequests(data.requests))
            .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load requests."));
    }, [isAdmin]);

    if (isPending) return <p className="p-8 text-center text-neutral-500">Loading...</p>;
    if (!isAdmin) return <p className="p-8 text-center text-neutral-600">Only administrators can open this page.</p>;

    return (
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-neutral-900">Help requests</h1>
                <Link href="/dashboard" className="text-sm text-primary font-medium">← Dashboard</Link>
            </div>
            <p className="text-sm text-neutral-600">
                Critical first, then requests not yet reviewed, then moderate and low. Oldest first within each group.
            </p>

            {error && <p role="alert" className="text-red-600">{error}</p>}
            {requests?.length === 0 && <p className="text-neutral-600">No open requests.</p>}

            <div className="space-y-4">
                {requests?.map((r) => (
                    <RequestCard
                        key={`${r._id}-${r.status}`}
                        request={r}
                        onDone={(id, saved) =>
                            setRequests((cur) =>
                                (cur ?? []).flatMap((x) => (x._id !== id ? [x] : saved ? [saved] : [])),
                            )
                        }
                    />
                ))}
            </div>
        </div>
    );
}