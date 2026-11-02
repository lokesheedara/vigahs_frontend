import { Check } from "lucide-react";
import { ClientMarquee } from "@/components/site/pages/client-marquee";
import { CtaBand } from "@/components/site/pages/cta-band";
import { ReachMap } from "@/components/site/pages/reach-map";
import { Reveal } from "@/components/site/reveal";
import { clients, company, facts, values, whyChooseUs } from "@/content/company";

export const metadata = {
  title: "About",
  description:
    "Vigahs Marine Technologies, established in 2005: Singapore specialists in rigging and testing for the marine, offshore and oil & gas industries.",
};

export default function AboutPage() {
  const [lead, ...rest] = company.longDescription;
  const phone = company.phones[0];

  return (
    <>
      <header className="px-4 pb-16 pt-32 sm:px-6 lg:px-10 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-4xl text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-7xl">
            Rigging and testing since {facts.foundedYear}
          </h1>
          <p className="mt-10 max-w-3xl text-xl leading-relaxed text-foam/85 sm:text-2xl">{lead}</p>
        </div>
      </header>

      <section className="px-4 pb-24 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 border-t border-white/[0.08] pt-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 self-start lg:grid-cols-1">
            <div>
              <dt className="text-sm text-mist">Established</dt>
              <dd className="font-display mt-1 text-4xl tabular-nums">{facts.foundedYear}</dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Load testing capacity</dt>
              <dd className="font-display mt-1 text-4xl tabular-nums">
                up to {facts.maxLoadTestingCapacityTons.toLocaleString("en-US")} t
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Countries of presence</dt>
              <dd className="font-display mt-1 text-4xl tabular-nums">{facts.countriesOfPresence}</dd>
            </div>
          </dl>
          <div className="space-y-6 text-lg leading-[1.75] text-mist">
            {rest.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-10" aria-labelledby="reach-heading">
        <div className="mx-auto max-w-7xl">
          <Reveal className="max-w-3xl">
            <h2 id="reach-heading" className="text-3xl leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
              From Tuas to {company.presence.length - 1} other countries
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-mist">
              Our work is based in Singapore and reaches clients across Southeast Asia, South Asia and the
              Gulf.
            </p>
          </Reveal>
          <div className="mt-12">
            <ReachMap presence={company.presence} />
          </div>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">What we stand on</h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v) => (
              <li key={v} className="bg-abyss px-6 py-10 transition-colors hover:bg-hull/70">
                <span className="font-display text-xl tracking-tight">{v}</span>
              </li>
            ))}
          </ul>

          <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">Why clients choose us</h2>
            <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {whyChooseUs.map((w) => (
                <li key={w} className="flex gap-3 leading-relaxed text-foam/85">
                  <Check className="mt-1 size-4 shrink-0 text-sea" aria-hidden="true" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="pb-24" aria-labelledby="clients-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <h2 id="clients-heading" className="text-2xl leading-tight tracking-tight sm:text-3xl">
            Clients we have worked with
          </h2>
          <p className="mt-4 max-w-2xl text-mist">
            Shipyards, ship owners and operators, oil and gas companies and government agencies.
          </p>
        </div>
        <div className="mt-10">
          <ClientMarquee names={clients} />
        </div>
      </section>

      <CtaBand
        title="Talk to the people who do the lifting"
        body="Tell us about the equipment or the job. We reply with a free quote."
        phone={{ label: "Call the yard", href: `tel:${phone.replace(/\s/g, "")}` }}
      />
    </>
  );
}
