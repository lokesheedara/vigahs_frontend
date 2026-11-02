import Image from "next/image";

import logo from "@/public/logo.png";

/**
 * AuthHero: the quiet atmospheric panel on the left of the sign-in screen
 * (lg and up). Just the seal, a short title and one line on what is inside;
 * the layout supplies the light and grid behind it.
 */
export function AuthHero() {
  return (
    <div className="relative flex h-full flex-col justify-end px-12 pb-14 pt-28 xl:px-20 xl:pb-20">
      <div className="relative mb-10 size-28 xl:size-32" aria-hidden="true">
        <div className="absolute -inset-6 rounded-full bg-sea/15 blur-2xl" />
        <Image
          src={logo}
          alt=""
          width={128}
          height={128}
          priority
          className="relative size-full rounded-full bg-white object-contain p-0.5 ring-1 ring-white/25"
        />
      </div>

      <div className="max-w-lg">
        <h1 className="font-display text-4xl font-bold tracking-tight text-foam xl:text-5xl">
          Staff console
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-mist">
          Fleet, stock, petty cash and people for every Vigahs branch, in one
          place and scoped to the branches you manage.
        </p>
      </div>

      <p className="mt-14 text-xs text-mist/70">Vigahs Marine Technologies</p>
    </div>
  );
}
