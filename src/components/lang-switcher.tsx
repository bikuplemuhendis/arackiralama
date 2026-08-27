"use client";

import { usePathname } from "next/navigation";
import { LOCALES } from "@/lib/locales";
import { switchLocalePath } from "@/lib/paths";

export function LangSwitcher({ locale }: { locale: string }) {
  const pathname = usePathname() || `/${locale}`;
  return (
    <div className="flex gap-2 text-[11px] font-semibold tracking-wide">
      {LOCALES.map((item) => (
        <a
          key={item}
          href={switchLocalePath(pathname, item)}
          className={item === locale ? "text-[var(--blue)]" : "text-[var(--muted)]"}
        >
          {item.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
