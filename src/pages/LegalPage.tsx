import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";

export type LegalKind = "privacy" | "terms" | "cookies";

const PAGES: Record<LegalKind, { title: string; intro: string; sections: string[] }> = {
  privacy: {
    title: "Privacy policy",
    intro: "How this marketplace collects, uses and protects personal data.",
    sections: [
      "What data is collected (account details, farm boundaries, orders, payments)",
      "Why it is collected and the legal basis for each use",
      "Who it is shared with (payment providers, logistics partners, buyers and sellers in a trade)",
      "How long it is kept and how to ask for a copy or deletion",
      "How to contact the operator about privacy",
    ],
  },
  terms: {
    title: "Terms of service",
    intro: "The rules for farmers, buyers and field staff who use this marketplace.",
    sections: [
      "Who can register and what each role may do",
      "How listings, offers, escrow and delivery confirmation work",
      "Fees, refunds and how disputes are resolved",
      "Acceptable use and account suspension",
      "Liability, changes to these terms and governing law",
    ],
  },
  cookies: {
    title: "Cookie policy",
    intro: "Which cookies and local storage this marketplace uses, and why.",
    sections: [
      "Essential storage: sign-in session, theme and currency choice",
      "Optional analytics or marketing cookies, if the operator enables any",
      "How to change or withdraw consent",
    ],
  },
};

/**
 * Placeholder legal pages. The operator of each deployment replaces this text with
 * their own policies before launch; the outline lists what such a policy usually covers.
 */
const LegalPage = ({ kind }: { kind: LegalKind }) => {
  const page = PAGES[kind];
  usePageMeta({ title: page.title, description: page.intro });

  return (
    <section className="section-shell max-w-3xl">
      <h1 className="text-3xl font-black md:text-4xl">{page.title}</h1>
      <p className="mt-3 text-muted-foreground leading-7">{page.intro}</p>

      <div role="note" className="status-warning mt-8 rounded-2xl border p-4 text-sm leading-6">
        This page has not been written yet. The operator of this marketplace should replace it with
        their own {page.title.toLowerCase()} before going live.
      </div>

      <h2 className="mt-10 text-xl font-bold">What it should cover</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground leading-7">
        {page.sections.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <p className="mt-10 text-sm">
        <Link to="/" className="font-semibold text-primary underline-offset-4 hover:underline">
          Back to home
        </Link>
      </p>
    </section>
  );
};

export default LegalPage;
