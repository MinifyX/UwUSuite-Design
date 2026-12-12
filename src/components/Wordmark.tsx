import { clsx } from "clsx";
import type { ReactNode } from "react";

export interface WordmarkProps {
  /** The part after "UwU": "Mail", "Mirror", "Notes", "Suite". */
  product: string;
  /**
   * The app's icon in front (2.0: the app icon's symbol, e.g. `<img src={appIcon} alt="" />`; the
   * painted Nyu is too detailed at title-bar size). Leave out for text only.
   */
  icon?: ReactNode;
  /** Changing this number makes the icon hop once, e.g. when new mail arrives. */
  hop?: number;
  className?: string;
}

/**
 * The app's name as a logo: its icon, then "UwU" in pink and the product in ink, extra bold,
 * slightly tight. "UwU" uses --uwu-brand-pink-solid (never the accent), which stays readable at
 * title-bar size (docs/brand.md).
 */
export function Wordmark({ product, icon, hop = 0, className }: WordmarkProps) {
  return (
    <span className={clsx("inline-flex items-center gap-2 font-extrabold tracking-[-0.02em]", className)}>
      {icon && (
        <span
          key={hop}
          aria-hidden
          className={clsx("inline-flex size-[1.35em] [&>*]:size-full", hop > 0 && "nyu-logo-hop")}
        >
          {icon}
        </span>
      )}
      <span>
        <span className="text-brand-pink-solid">UwU</span>
        {product}
      </span>
    </span>
  );
}
