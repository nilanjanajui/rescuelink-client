export const metadata = { title: "Privacy Policy — RescueLink" };

export default function PrivacyPolicyPage() {
    return (
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-16">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Privacy Policy</h1>
            <p className="text-sm text-neutral-500 mb-8">Last updated: 2026</p>

            <div className="space-y-6 text-neutral-700 leading-relaxed">
                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">What we collect</h2>
                    <p>
                        When you create an account, we collect your name, email address, and (for
                        volunteer accounts) the missions you join. Mission postings include the details
                        an organizer provides — disaster type, location, and volunteer needs.
                    </p>
                </section>
                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Help requests</h2>
                    <p>
                        Anyone can send a help request without an account. We store your message, your
                        mobile number, and your location if you choose to add it. Your number is never
                        shown publicly and is not copied into a public mission. It is deleted 30 days after
                        the request is closed (resolved, rejected or marked as a duplicate) or 90 days after it was sent if the request is never closed. The message
                        itself is kept so that the request history stays complete.
                    </p>
                    <p className="mt-2">
                        To suggest how urgent a request is, the text of your message is sent to Groq, a
                        third-party AI service. Phone numbers are replaced with a placeholder first, but
                        names or addresses you type into the message are not removed, so leave out anything
                        you do not want shared. The AI only makes suggestions. An administrator reads every
                        request and decides what happens. RescueLink is a student project and not an
                        emergency service; if a life is in danger, call 999.
                    </p>
                </section>
                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">How we use it</h2>
                    <p>
                        Your account data is used to authenticate you, show you the missions you&apos;ve
                        joined or posted, and coordinate volunteer activity between organizations and
                        responders. We don&apos;t sell personal data to third parties.
                    </p>
                </section>
                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Google Sign-In</h2>
                    <p>
                        If you sign in with Google, we receive your name and email from Google to create
                        your account. Accounts created this way are browse-only by default.
                    </p>
                </section>
                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Contact</h2>
                    <p>
                        Questions about this policy can be sent to{" "}
                        <a href="mailto:support@rescuelink.org" className="text-primary hover:underline">
                            support@rescuelink.org
                        </a>.
                    </p>
                </section>
            </div>
        </div>
    );
}