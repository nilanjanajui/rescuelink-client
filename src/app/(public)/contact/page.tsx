"use client";
import { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

type FormState = { name: string; email: string; subject: string; message: string };
const initialState: FormState = { name: "", email: "", subject: "", message: "" };

export default function ContactPage() {
    const [form, setForm] = useState<FormState>(initialState);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
        setForm((f) => ({ ...f, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message ?? "Failed to send message");
            }
            setSubmitted(true);
            setForm(initialState);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to send message. Try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-16">
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl font-bold text-neutral-900">Get in Touch</h1>
                <p className="text-neutral-600 mt-2">
                    Questions or feedback about RescueLink? Send us a message.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Emergency notice */}
                <div>
                    <h2 className="font-semibold text-neutral-900 mb-1">In an emergency</h2>
                    <p className="text-neutral-600 text-sm">
                        Call <a href="tel:999" className="font-semibold underline">999</a>. RescueLink is a student project, not an emergency service.
                    </p>
                </div>

                {/* Form */}
                <div className="md:col-span-2 bg-white rounded-xl border border-neutral-100 shadow-sm p-6">
                    {submitted ? (
                        <div className="text-center py-12">
                            <p className="text-2xl mb-2">✓</p>
                            <h3 className="font-semibold text-neutral-900 mb-1">Message sent</h3>
                            <p className="text-neutral-600 text-sm">Thank you. Your message has been saved.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Input
                                    label="Name"
                                    value={form.name}
                                    onChange={(e) => update("name", e.target.value)}
                                    required
                                />
                                <Input
                                    label="Email"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => update("email", e.target.value)}
                                    required
                                />
                            </div>
                            <Input
                                label="Subject"
                                value={form.subject}
                                onChange={(e) => update("subject", e.target.value)}
                                required
                            />
                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-neutral-900 mb-1">Message</label>
                                <textarea
                                    id="message"
                                    className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-35"
                                    value={form.message}
                                    onChange={(e) => update("message", e.target.value)}
                                    required
                                />
                            </div>

                            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

                            <Button type="submit" disabled={submitting}>
                                {submitting ? "Sending..." : "Send Message"}
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}