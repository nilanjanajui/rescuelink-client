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
    pin?: { lat: number; lng: number };
    disasterType?: string;
    volunteersNeeded?: number;
    publicSummary?: string;
    createdAt: string;
    analysis?: Analysis;
}

interface Analysis {
    state?: "ok" | "failed";
    urgency?: Urgency;
    minimumUrgency?: Urgency;
    language?: string;
    needs?: Need[];
    placeText?: string;
    peopleCount?: number;
    summary?: string;
    place?: { status: string; precision?: string; name?: { en: string }; district?: { en: string } };
    duplicates?: { id: string; reason: string }[];
    instructionsRemoved?: string[];
}

const DISASTERS = ["flood", "earthquake", "fire", "cyclone", "other"] as const;
const RANK: Record<Urgency, number> = { low: 0, moderate: 1, critical: 2 };

function RequestCard({
    request,
    onDone,
}: {
    request: HelpRequest;
    onDone: (id: string, saved?: HelpRequest, missionId?: string) => void;
}) {
    const [urgency, setUrgency] = useState<Urgency | "">(request.urgency ?? "");
    const [needs, setNeeds] = useState<Need[]>(request.needs ?? []);
    const [placeText, setPlaceText] = useState(request.placeText ?? "");
    const [peopleCount, setPeopleCount] = useState(request.peopleCount?.toString() ?? "");
    const [adminNote, setAdminNote] = useState(request.adminNote ?? "");
    const [disasterType, setDisasterType] = useState(request.disasterType ?? "other");
    const [volunteersNeeded, setVolunteersNeeded] = useState(request.volunteersNeeded?.toString() ?? "5");
    const [publicSummary, setPublicSummary] = useState(request.publicSummary ?? "");
    const start = request.pin ?? request.location;
    const [lat, setLat] = useState(start?.lat.toString() ?? "");
    const [lng, setLng] = useState(start?.lng.toString() ?? "");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fields = () => ({
        urgency: urgency || undefined,
        needs,
        placeText,
        peopleCount,
        adminNote,
        disasterType,
        volunteersNeeded,
        publicSummary,
        pin: lat.trim() && lng.trim() ? { lat: Number(lat), lng: Number(lng) } : undefined,
    });

    const patch = (action: "save" | "reject" | "duplicate") =>
        apiFetch<{ request: HelpRequest }>(`/help-requests/${request._id}`, {
            method: "PATCH",
            body: JSON.stringify({ action, ...fields() }),
        });

    async function run(job: () => Promise<void>) {
        setBusy(true);
        setError(null);
        try {
            await job();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Could not update.");
        } finally {
            setBusy(false);
        }
    }

    const send = (action: "save" | "reject" | "duplicate") =>
        run(async () => {
            const res = await patch(action);
            onDone(request._id, action === "save" ? res.request : undefined);
        });

    // Saves the edits first so the mission is built from exactly what is on screen.
    const createMission = () =>
        run(async () => {
            await patch("save");
            const { missionId } = await apiFetch<{ missionId: string }>(`/help-requests/${request._id}/confirm`, { method: "POST" });
            onDone(request._id, undefined, missionId);
        });

    const a = request.analysis;
    const useSuggestions = () => {
        if (!a) return;
        if (a.urgency) setUrgency(a.urgency);
        if (a.needs?.length) setNeeds(a.needs);
        if (a.placeText) setPlaceText(a.placeText);
        if (a.peopleCount) setPeopleCount(String(a.peopleCount));
    };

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
                {a && (
                    <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm" aria-label="Automatic suggestions">
                        <p className="font-medium">Suggestions (not final, you decide)</p>
                        {a.duplicates && a.duplicates.length > 0 && (
                            <p className="mt-1 font-medium text-amber-800">
                                Possible duplicate of {a.duplicates.length} recent request(s): {a.duplicates.map((d) => d.reason).join(", ")}
                            </p>
                        )}
                        {a.instructionsRemoved && a.instructionsRemoved.length > 0 && (
                            <p className="mt-1 font-medium text-amber-800">
                                Instruction-like text was removed before analysis: &quot;{a.instructionsRemoved.join(" ")}&quot;
                            </p>
                        )}
                        {a.state === "failed" && <p className="mt-1">AI unavailable. Rules only.</p>}
                        <ul className="mt-1 space-y-0.5">
                            <li>
                                Urgency: {a.urgency ?? "none"}
                                {a.minimumUrgency && a.urgency && RANK[a.minimumUrgency] > RANK[a.urgency] ? ` (keywords suggest ${a.minimumUrgency}, check the message)` : ""}
                            </li>
                            {a.language && <li>Language: {a.language}</li>}
                            {a.needs && a.needs.length > 0 && <li>Needs: {a.needs.join(", ")}</li>}
                            <li>
                                Place:{" "}
                                {a.place?.status === "matched"
                                    ? `${a.place.name?.en} (${a.place.precision}${a.place.district ? `, ${a.place.district.en}` : ""})`
                                    : "not recognised"}
                            </li>
                            {a.peopleCount && <li>People: {a.peopleCount}</li>}
                            {a.summary && <li>Summary: {a.summary}</li>}
                        </ul>
                        <button type="button" onClick={useSuggestions} className="mt-2 rounded-lg border border-blue-300 bg-white px-3 py-1 font-medium">
                            Fill form with suggestions
                        </button>
                    </div>
                )}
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
                <Input label="Internal note (never public)" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} maxLength={500} />

                <hr className="border-neutral-100" />
                <p className="text-sm font-medium">Public mission (do not copy names or phone numbers)</p>
                <div>
                    <label htmlFor={`sum-${request._id}`} className="block text-sm font-medium mb-1">Public summary</label>
                    <textarea
                        id={`sum-${request._id}`}
                        value={publicSummary}
                        onChange={(e) => setPublicSummary(e.target.value)}
                        maxLength={300}
                        className="w-full min-h-20 rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor={`dis-${request._id}`} className="block text-sm font-medium mb-1">Disaster type</label>
                        <select
                            id={`dis-${request._id}`}
                            value={disasterType}
                            onChange={(e) => setDisasterType(e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 px-3 py-2"
                        >
                            {DISASTERS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <Input label="Volunteers needed" type="number" min={1} value={volunteersNeeded} onChange={(e) => setVolunteersNeeded(e.target.value)} />
                    <Input label="Latitude" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} />
                    <Input label="Longitude" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} />
                </div>
                <p className="text-xs text-neutral-500">
                    Map pin: right-click the spot on openstreetmap.org and choose &quot;Show address&quot; to read the numbers. Latitude is about 22 to 26, longitude about 88 to 92.
                </p>

                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

                <div className="flex flex-wrap gap-2">
                    <Button size="sm" disabled={busy || !urgency} onClick={createMission}>Save and create mission</Button>
                    <Button size="sm" variant="outline" disabled={busy || !urgency} onClick={() => send("save")}>Save as ready</Button>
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
    const [created, setCreated] = useState<string[]>([]);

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
            {created.map((id) => (
                <p key={id} role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
                    Mission created. <Link href={`/missions/${id}`} className="font-semibold underline">View it</Link>
                </p>
            ))}
            {requests?.length === 0 && <p className="text-neutral-600">No open requests.</p>}

            <div className="space-y-4">
                {requests?.map((r) => (
                    <RequestCard
                        key={`${r._id}-${r.status}`}
                        request={r}
                        onDone={(id, saved, missionId) => {
                            if (missionId) setCreated((cur) => [...cur, missionId]);
                            setRequests((cur) =>
                                (cur ?? []).flatMap((x) => (x._id !== id ? [x] : saved ? [saved] : [])),
                            );
                        }}
                    />
                ))}
            </div>
        </div>
    );
}