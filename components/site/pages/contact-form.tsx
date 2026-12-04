"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ServiceOption {
  slug: string;
  title: string;
}

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  company: z.string().trim().optional(),
  email: z.email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[+\d][\d\s()-]{5,}$/.test(v), "Enter a valid phone number.")
    .optional(),
  service: z.string().optional(),
  asset: z.string().trim().optional(),
  message: z.string().trim().min(10, "Tell us a little more, at least 10 characters."),
});

type FormValues = z.infer<typeof schema>;

const SALES_EMAIL = "sales@vigahs.com.sg";

const fieldCls =
  "block w-full rounded-xl border border-white/10 bg-abyss-deep/70 px-4 py-3 text-foam placeholder:text-mist/60 transition-colors focus:border-sea/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-sea/40 aria-[invalid=true]:border-alarm/70";

function Field({
  id,
  label,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-foam/90">
        {label}
        {optional && <span className="ml-2 font-normal text-mist">optional</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-alarm">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Quote request form. There is no backend endpoint: submitting builds a
 * mailto: link to sales and opens the visitor's email app.
 */
export function ContactForm({
  services,
  defaultService = "",
}: {
  services: ServiceOption[];
  defaultService?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      service: defaultService,
      asset: "",
      message: "",
    },
  });

  const aria = (id: keyof FormValues) => ({
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  });

  const onSubmit = (v: FormValues) => {
    const serviceTitle = services.find((s) => s.slug === v.service)?.title;
    const subject = serviceTitle ? `Quote request: ${serviceTitle}` : "Quote request";
    const lines = [
      `Name: ${v.name}`,
      v.company ? `Company: ${v.company}` : null,
      `Email: ${v.email}`,
      v.phone ? `Phone: ${v.phone}` : null,
      serviceTitle ? `Service: ${serviceTitle}` : null,
      v.asset ? `Vessel / asset: ${v.asset}` : null,
      "",
      v.message,
    ].filter((l): l is string => l !== null);

    const href = `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    toast.success("Opening your email app…");
    window.open(href, "_self");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name?.message}>
          <input id="name" autoComplete="name" className={fieldCls} {...aria("name")} {...register("name")} />
        </Field>
        <Field id="company" label="Company" optional>
          <input id="company" autoComplete="organization" className={fieldCls} {...register("company")} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={fieldCls}
            {...aria("email")}
            {...register("email")}
          />
        </Field>
        <Field id="phone" label="Phone" optional error={errors.phone?.message}>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            className={fieldCls}
            {...aria("phone")}
            {...register("phone")}
          />
        </Field>
        <Field id="service" label="Service" optional>
          <select id="service" className={cn(fieldCls, "appearance-none")} {...register("service")}>
            <option value="" className="bg-hull">
              Not sure yet
            </option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug} className="bg-hull">
                {s.title}
              </option>
            ))}
          </select>
        </Field>
        <Field id="asset" label="Vessel or asset" optional>
          <input id="asset" placeholder="e.g. vessel name, crane, davit" className={fieldCls} {...register("asset")} />
        </Field>
      </div>
      <Field id="message" label="What do you need done?" error={errors.message?.message}>
        <textarea
          id="message"
          rows={5}
          placeholder="Equipment, capacity, location and when you need it."
          className={cn(fieldCls, "resize-y")}
          {...aria("message")}
          {...register("message")}
        />
      </Field>

      <div>
        <button
          type="submit"
          className="inline-flex h-12 items-center rounded-full bg-bronze px-8 font-semibold text-on-bronze transition-colors hover:bg-[color-mix(in_oklab,var(--p-bronze)_88%,white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
        >
          Request a quote
        </button>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
          This opens your email app with the request written out, addressed to {SALES_EMAIL}. Nothing is
          sent until you press send there.
        </p>
      </div>
    </form>
  );
}
