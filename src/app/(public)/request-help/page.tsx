"use client";
import { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useLanguage } from "@/components/providers/LanguageContext";

type Location = { lat: number; lng: number };

export default function RequestHelpPage() {
    const { t } = useLanguage();
    const [message, setMessage] = useState("");
    const [phone, setPhone] = useState("");
    const [location, setLocation] = useState<Location | null>(null);
    const [locationFailed, setLocationFailed] = useState(false);
    const [sending, setSending] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function addLocation() {
        setLocationFailed(false);
        if (!navigator.geolocation) return setLocationFailed(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => setLocation({ lat: coords.latitude, lng: coords.longitude }),
            () => setLocationFailed(true),
            { enableHighAccuracy: true, timeout: 10000 },
        );
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setSending(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/help-requests`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, phone, location }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(data.message ?? t("help.failed"));
                return;
            }
            setDone(true);
        } catch {
            setError(t("help.failed"));
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="max-w-xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold text-neutral-900 mb-4">{t("help.title")}</h1>
            <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 mb-6">
                {t("help.emergency")}{" "}
                <a href="tel:999" className="font-bold underline">999</a>
            </p>

            {done ? (
                <p role="status" className="font-medium">{t("help.done")}</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="message" className="block text-sm font-medium text-neutral-900 mb-1">
                            {t("help.message")}
                        </label>
                        <textarea
                            id="message"
                            aria-describedby="message-hint"
                            className="w-full min-h-35 rounded-xl border border-neutral-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={1000}
                            required
                        />
                        <p id="message-hint" className="text-xs text-neutral-500">
                            {t("help.hint")} ({message.length}/1000)
                        </p>
                    </div>

                    <div>
                        <Input
                            label={t("help.phone")}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="01XXXXXXXXX"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />
                        <p className="text-xs text-neutral-500 mt-1">{t("help.privacy")}</p>
                    </div>

                    <div>
                        <Button type="button" variant="outline" onClick={addLocation}>
                            {location ? `✓ ${t("help.location_added")}` : t("help.location")}
                        </Button>
                        {locationFailed && (
                            <p role="alert" className="text-sm text-red-600 mt-1">{t("help.location_failed")}</p>
                        )}
                    </div>

                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

                    <Button type="submit" disabled={sending} className="w-full">
                        {sending ? t("help.sending") : t("help.submit")}
                    </Button>
                </form>
            )}
        </div>
    );
}