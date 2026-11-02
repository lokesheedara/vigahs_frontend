"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

const RESET_AFTER_MS = 2000;

interface CopyButtonProps {
  /** Text placed on the clipboard. */
  value: string;
  /** What is being copied, e.g. "palette id"; used for the accessible name. */
  label: string;
}

/** Icon button that copies `value` and confirms with a check mark and a live-region message. */
export function CopyButton({ value, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const Icon = copied ? Check : Copy;

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-mist/25 text-mist transition-colors hover:border-sea/60 hover:text-sea focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
      >
        <Icon className="size-4" aria-hidden="true" />
      </button>
      <span role="status" className="sr-only">
        {copied ? `Copied ${label}` : ""}
      </span>
    </>
  );
}
