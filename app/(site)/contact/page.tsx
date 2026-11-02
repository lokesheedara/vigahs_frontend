import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/pages/contact-form";
import { YardCard } from "@/components/site/pages/yard-card";
import { SpotlightCard } from "@/components/site/spotlight-card";
import { company, services } from "@/content/company";

export const metadata = {
  title: "Contact",
  description:
    "Request a quote or call the Vigahs yard at 52 Tuas Crescent, Singapore. Rigging and load testing available around the clock for urgent jobs.",
};

const telHref = (n: string) => `tel:${n.replace(/\s/g, "")}`;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const { service } = await searchParams;
  const requested = Array.isArray(service) ? service[0] : service;
  const defaultService = services.some((s) => s.slug === requested) ? requested : "";
  const options = services.map((s) => ({ slug: s.slug, title: s.title }));
  const email = company.emails[0];

  return (
    <>
      <header className="px-4 pb-14 pt-32 sm:px-6 lg:px-10 lg:pb-20 lg:pt-40">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-4xl text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-7xl">
            Talk to the yard
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
            Call, email or send the details below. Quotes are free. {company.availabilityNote}
          </p>
        </div>
      </header>

      <section className="px-4 pb-24 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
          <div className="space-y-10">
            <div>
              <h2 className="flex items-center gap-3 font-body text-lg font-semibold tracking-normal">
                <Phone className="size-4 text-sea" aria-hidden="true" />
                Call the yard
              </h2>
              <ul className="mt-4 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {company.phones.map((p) => (
                  <li key={p}>
                    <a
                      href={telHref(p)}
                      className="inline-block py-1.5 text-xl tabular-nums text-foam transition-colors hover:text-sea focus-visible:text-sea"
                    >
                      {p}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="flex items-center gap-3 font-body text-lg font-semibold tracking-normal">
                <Mail className="size-4 text-sea" aria-hidden="true" />
                Email sales
              </h2>
              <a
                href={`mailto:${email}`}
                className="mt-4 inline-block break-all text-xl text-foam transition-colors hover:text-sea focus-visible:text-sea"
              >
                {email}
              </a>
            </div>
            <div>
              <h2 className="flex items-center gap-3 font-body text-lg font-semibold tracking-normal">
                <MapPin className="size-4 text-sea" aria-hidden="true" />
                Visit
              </h2>
              <address className="mt-4 text-xl not-italic leading-snug text-foam">
                {company.address.line1}
                <br />
                {company.address.city} {company.address.postalCode}
              </address>
            </div>
            <div>
              <h2 className="flex items-center gap-3 font-body text-lg font-semibold tracking-normal">
                <Clock className="size-4 text-sea" aria-hidden="true" />
                Office hours
              </h2>
              <p className="mt-4 text-lg text-foam/85">{company.hours}</p>
              <p className="mt-2 text-mist">{company.availabilityNote}</p>
            </div>
          </div>

          <SpotlightCard tint="bronze" className="rounded-[2rem] p-6 sm:p-10">
            <h2 className="mb-8 text-2xl leading-tight tracking-tight sm:text-3xl">Request a quote</h2>
            <ContactForm services={options} defaultService={defaultService} />
          </SpotlightCard>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-10" aria-labelledby="yard-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="yard-heading" className="mb-8 text-2xl leading-tight tracking-tight sm:text-3xl">
            Find the yard
          </h2>
          <YardCard address={company.address.full} />
        </div>
      </section>
    </>
  );
}
