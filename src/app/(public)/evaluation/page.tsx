export const metadata = { title: "Triage Evaluation — RescueLink" };

const REPO = "https://github.com/nilanjanajui/rescuelink-server";

const ROWS_V3: [string, string, string][] = [
    ["Urgency accuracy", "73.3% (±7)", "76.7% (±7)"],
    ["Critical recall", "71.1% (32 of 45, ±13)", "82.2% (37 of 45, ±11)"],
    ["Critical precision", "84.2%", "97.4%"],
    ["Under-triage (urgency too low)", "12.0%", "12.0%"],
    ["Over-triage (urgency too high)", "14.7%", "11.3%"],
];

const ROWS_V2: [string, string, string][] = [
    ["Urgency accuracy", "72.0% (±7)", "87.3% (±5)"],
    ["Critical recall", "73.8% (31 of 42)", "71.4% (30 of 42, ±14)"],
    ["Critical precision", "73.8%", "90.9%"],
    ["Under-triage (urgency too low)", "18.0%", "9.3%"],
    ["Over-triage (urgency too high)", "10.0%", "3.3%"],
];

const LIMITS = [
    "Critical recall is 82% for the current version (37 of 45 critical messages), lower in Bangla (75%) and Banglish (73%). The AI cannot be used to skip human review.",
    "The improvement from version 2 to version 3 is small: 8 critical messages were fixed and 3 broke. A test of that difference gives p of about 0.23, so it could be chance.",
    "Prompt injection: on 20 injection messages, version 3 rated 4 too low and 1 too high. The sample is small.",
    "A rule that stops very short messages from being rated low also turns harmless short questions (\"is the hotline open?\") into moderate: 16 of 150 messages on the newest set.",
    "Places: about 7% of messages name a place the list does not recognise. The system then returns no place; it made no wrong guesses on the newest set.",
    "Labels were made by one person. A second person labelled 60 of the newest messages and agreed with them (kappa 0.87), which shows the rules are clear but not that the labels are medically right.",
    "The same input can get a different answer on a different run, so differences under about 5 points are noise.",
];

type Row = [string, string, string];

function ResultTable({ head, rows }: { head: [string, string]; rows: Row[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm border border-neutral-200">
                <thead className="bg-neutral-50 text-left">
                    <tr>
                        <th className="p-2 border-b border-neutral-200">Measure</th>
                        <th className="p-2 border-b border-neutral-200">{head[0]}</th>
                        <th className="p-2 border-b border-neutral-200">{head[1]}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([name, a, b]) => (
                        <tr key={name}>
                            <td className="p-2 border-b border-neutral-100">{name}</td>
                            <td className="p-2 border-b border-neutral-100">{a}</td>
                            <td className="p-2 border-b border-neutral-100 font-medium">{b}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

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
                        525 labelled messages: 75 for tuning and three separate test sets of 150. Messages in the first
                        two test sets were drafted by Claude and the newest set was written by me. All were labelled by
                        one person using written rules. About 13 to 16% of the test messages contain prompt-injection
                        text, far more than real traffic would.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Latest result: 150 new messages, version 2 vs version 3</h2>
                    <p className="mb-3">
                        Version 3 (current) lets the AI report four facts, such as whether anyone is in immediate
                        danger, and raises urgency to critical from those. The target was written down before the
                        test: critical recall at least 10 points higher, with over-triage rising by at most 3 points.
                        It was met, by one message.
                    </p>
                    <ResultTable head={["Version 2", "Version 3 (current)"]} rows={ROWS_V3} />
                    <p className="text-sm text-neutral-500 mt-2">
                        Always answering &quot;moderate&quot; would score 43% on this set. Each version was run once on
                        these messages, and nothing was changed after seeing the results. Margins are 95% intervals.
                    </p>
                </section>

                <section>
                    <h2 className="font-semibold text-neutral-900 mb-2">Earlier result: a different set of 150 messages, version 1 vs version 2</h2>
                    <ResultTable head={["Version 1", "Version 2"]} rows={ROWS_V2} />
                    <p className="text-sm text-neutral-500 mt-2">
                        The same version 2 scored 87.3% here and 73.3% on the newest set. The sets differ (the newest
                        has more short harmless questions and injection messages), so compare versions only on the same
                        set.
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