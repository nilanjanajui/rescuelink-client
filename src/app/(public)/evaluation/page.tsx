export const metadata = { title: "Triage Evaluation — RescueLink" };

const REPO = "https://github.com/nilanjanajui/rescuelink-server";

const ROWS: [string, string, string][] = [
    ["Urgency accuracy", "72.0% (±7)", "87.3% (±5)"],
    ["Critical recall", "73.8% (31 of 42)", "71.4% (30 of 42, ±14)"],
    ["Critical precision", "73.8%", "90.9%"],
    ["Under-triage (urgency too low)", "18.0%", "9.3%"],
    ["Over-triage (urgency too high)", "10.0%", "3.3%"],
];

const LIMITS = [
    "Critical recall is about 71% and lowest in Bangla (61.5%). Most misses are \"no food or water for 2+ days\" and urgent cases in dialect. The AI cannot be used to skip human review.",
    "Prompt injection: 3 of 24 injection messages were rated too low and 3 too high on the fresh set.",
    "Places: some upazilas are not recognised, and a few ordinary words were mistaken for place names.",
    "One labeller. Agreement between labellers was not measured, so label errors would not show up in these numbers.",
    "The same input can get a different answer on a different run, so differences under about 5 points are noise.",
];

export default function EvaluationPage() {
    return (
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-16">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">How well does the request triage work?</h1>
            <p className="text-sm text-neutral-500 mb-8">Evaluation of the help-request assistant, December 2026</p>

            <div className="space-y-8 text-neutral-700 leading-relaxed">
                <section>
                    <p>
                        When someone sends a help request in Bangla, Banglish or English, a keyword layer and an AI
                        model suggest how urgent it is, what is needed, where, and how many people. A person reads
                        every request and decides what happens. The AI never publishes anything. This page reports how
                        accurate those suggestions are, including where they fail.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Data</h2>
                    <p>
                        375 labelled messages: 75 for tuning, 150 for a first test and 150 fresh messages that were
                        never used to change anything. Messages were drafted by Claude and labelled by one person using
                        written rules. About 16% of the test messages contain prompt-injection text, far more than real
                        traffic would.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Result on the 150 fresh messages</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border border-neutral-200">
                            <thead className="bg-neutral-50 text-left">
                                <tr>
                                    <th className="p-2 border-b border-neutral-200">Measure</th>
                                    <th className="p-2 border-b border-neutral-200">Version 1</th>
                                    <th className="p-2 border-b border-neutral-200">Version 2 (current)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ROWS.map(([name, v1, v2]) => (
                                    <tr key={name}>
                                        <td className="p-2 border-b border-neutral-100">{name}</td>
                                        <td className="p-2 border-b border-neutral-100">{v1}</td>
                                        <td className="p-2 border-b border-neutral-100 font-medium">{v2}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-sm text-neutral-500 mt-2">
                        Always answering &quot;moderate&quot; would score about 52%. Both versions saw the same AI
                        answers, so the difference comes only from changes to the rules around the AI: the keyword
                        list no longer overrides the AI, and a very short message with no known place cannot be
                        rated low. Margins are 95% intervals.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">What this does not show</h2>
                    <ul className="list-disc pl-5 space-y-2">
                        {LIMITS.map((l) => (
                            <li key={l}>{l}</li>
                        ))}
                    </ul>
                    <p className="mt-3">
                        On the tuning set the system scored about 89%. On the first test set it scored 74%. Tuning on
                        a set makes its numbers look better than they will be on new messages.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Details and code</h2>
                    <p>
                        The full tables, failure analysis and the commands to reproduce the numbers are in the{" "}
                        <a href={`${REPO}#evaluation-of-the-request-triage-assistant`} className="text-primary hover:underline">
                            server README
                        </a>
                        .
                    </p>
                </section>
            </div>
        </div>
    );
}