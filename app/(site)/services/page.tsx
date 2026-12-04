import { CtaBand } from "@/components/site/pages/cta-band";
import { ServicesIndex } from "@/components/site/pages/services-index";
import { Reveal } from "@/components/site/reveal";
import { clientTypes, company, industries, services } from "@/content/company";

export const metadata = {
  title: "Services",
  description:
    "Main and auxiliary engine overhaul, turbochargers, pumps, compressors and purifiers, shafting and gearboxes, and deck machinery repair, from Singapore.",
};

const phone = company.phones[0];

export default function ServicesPage() {
  const items = services.map((s) => ({
    slug: s.slug,
    title: s.title,
    summary: s.summary,
    capabilities: [...s.capabilities],
  }));

  return (
    <>
      <header className="px-4 pb-16 pt-32 sm:px-6 lg:px-10 lg:pb-24 lg:pt-40">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-4xl text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-7xl">
            What we open up and put back to work
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
            Six services from one Tuas workshop, covering the machinery inside the hull: engines,
            turbochargers, auxiliaries, the drive line and the deck machinery.
          </p>
        </div>
      </header>

      <section className="px-4 pb-24 sm:px-6 lg:px-10" aria-label="All services">
        <div className="mx-auto max-w-7xl">
          <ServicesIndex items={items} />
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-10">
        <Reveal className="mx-auto grid max-w-7xl gap-14 border-t border-white/[0.08] pt-16 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <h2 className="font-body text-xl font-semibold tracking-normal text-foam">
              Industries we work in
            </h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {industries.map((name) => (
                <li
                  key={name}
                  className="rounded-full border border-white/10 px-4 py-2 text-[0.95rem] text-mist"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-body text-xl font-semibold tracking-normal text-foam">Who we work for</h2>
            <ul className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {clientTypes.map((name) => (
                <li key={name} className="py-3.5 text-lg text-foam/85">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <CtaBand
        title="Have machinery due for overhaul?"
        body="Tell us the vessel, the machinery and where she is. Quotes are free, and mechanics are available around the clock for breakdowns."
        phone={{ label: "Call the yard", href: `tel:${phone.replace(/\s/g, "")}` }}
      />
    </>
  );
}
