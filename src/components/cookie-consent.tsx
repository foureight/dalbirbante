"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/**
 * GA4 + cookie lišta (Consent Mode v2, "basic" režim).
 * gtag.js se načte AŽ po souhlasu — bez souhlasu se na Google nic neposílá.
 * Volbu lze kdykoli změnit přes odkaz „Nastavení cookies“ (openCookieSettings).
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-KYSVH38QK9";

const STORAGE_KEY = "db-cookie-consent";
const OPEN_EVENT = "db:open-cookie-settings";

type Consent = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function writeConsent(v: Consent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, v);
  } catch {
    /* private mode etc. */
  }
}

function deleteGaCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]?.trim();
    if (!name || !(name === "_ga" || name.startsWith("_ga_") || name === "_gid")) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

export function CookieConsent() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Read stored choice after mount (localStorage is client-only).
    const t = window.setTimeout(() => {
      const stored = readConsent();
      setConsent(stored);
      if (!stored) setOpen(true);
    }, 0);
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  const choose = useCallback(
    (v: Consent) => {
      const wasGranted = consent === "granted";
      writeConsent(v);
      setConsent(v);
      setOpen(false);
      if (v === "granted" && window.gtag) {
        window.gtag("consent", "update", { analytics_storage: "granted" });
      }
      if (v === "denied" && wasGranted) {
        window.gtag?.("consent", "update", { analytics_storage: "denied" });
        deleteGaCookies();
        // GA už je v paměti stránky — reload zajistí, že nic dalšího neodejde.
        window.location.reload();
      }
    },
    [consent],
  );

  const loadGa = consent === "granted" && !isAdmin && Boolean(GA_ID);

  return (
    <>
      {loadGa && (
        <>
          <Script id="ga-consent-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
          <Script
            id="ga-gtag"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          />
        </>
      )}

      {open && !isAdmin && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Nastavení cookies"
          className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-xl border border-[var(--line)] bg-white p-4 text-sm text-[var(--ink)] shadow-lg sm:flex-row sm:items-center sm:gap-6 sm:p-5">
            <p className="leading-relaxed">
              Rádi bychom měřili návštěvnost webu pomocí Google Analytics, abychom
              věděli, co vás zajímá. Analytické cookies použijeme jen s vaším
              souhlasem.{" "}
              <Link
                href="/cookies"
                className="text-[var(--brand-green)] underline underline-offset-2"
              >
                Více informací
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => choose("denied")}
                className="rounded-lg bg-[var(--brand-green)] px-4 py-2 font-medium text-white transition-opacity hover:opacity-90"
              >
                Odmítnout
              </button>
              <button
                type="button"
                onClick={() => choose("granted")}
                className="rounded-lg bg-[var(--brand-green)] px-4 py-2 font-medium text-white transition-opacity hover:opacity-90"
              >
                Přijmout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Nastavení cookies
    </button>
  );
}
