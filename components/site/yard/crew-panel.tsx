import { HardHat } from "lucide-react";
import { crew, safety, shift } from "@/content/yard-data";
import { PALETTE_VAR, mix } from "../palette-colors";

/** Mechanics, fitters and machinists on shift and where they are, by initials and role. */
export function CrewOnShift() {
  const roles = Array.from(
    crew.reduce((map, c) => map.set(c.role, (map.get(c.role) ?? 0) + 1), new Map<string, number>())
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p className="text-5xl font-medium leading-none tabular-nums text-foam">
          {crew.length}
          <span className="ml-2 text-base font-normal text-mist">on site</span>
        </p>
        <p className="text-right text-xs text-mist">
          {shift.name}
          <br />
          <span className="tabular-nums">
            {shift.from} to {shift.to}
          </span>
        </p>
      </div>

      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Crew on shift">
        {crew.map((c, i) => (
          <li
            key={c.initials}
            title={`${c.initials}, ${c.role}, ${c.area}`}
            className="grid size-9 place-items-center rounded-full text-[11px] font-semibold text-foam ring-1 ring-white/10"
            style={{ background: mix(PALETTE_VAR.sea, 8 + (i % 4) * 5) }}
          >
            <span className="sr-only">
              {c.role}, {c.area}:{" "}
            </span>
            {c.initials}
          </li>
        ))}
      </ul>

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {roles.map(([role, n]) => (
          <li key={role} className="flex justify-between gap-2 text-mist">
            <span className="truncate">{role}</span>
            <span className="tabular-nums text-foam">{n}</span>
          </li>
        ))}
      </ul>

      <p className="mt-5 flex items-start gap-2 border-t border-white/[0.06] pt-4 text-sm text-mist">
        <HardHat className="mt-0.5 size-4 shrink-0 text-sea" aria-hidden />
        <span>Toolbox talk {safety.toolboxTalk}.</span>
      </p>
    </div>
  );
}
