import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieSettingsLink } from "@/components/cookie-consent";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    ...buildPageMetadata(content, {
      path: "/cookies",
      title: `Cookies a měření návštěvnosti | ${content.site.brandName}`,
      description: `Jaké cookies používá web ${content.site.brandName} a jak měříme návštěvnost.`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function CookiesPage() {
  const content = await getContent();
  const { site } = content;

  return (
    <>
      <SiteHeader content={content} />
      <main className="flex-1">
        <div className="site-max mx-auto w-full max-w-3xl px-5 py-16 md:px-10 md:py-24">
          <h1>Cookies a měření návštěvnosti</h1>
          <div className="mt-8 space-y-5 text-base leading-relaxed">
            <p>
              Nezbytné cookies a úložiště prohlížeče používáme pro běh webu
              (např. košík s objednávkou a zapamatování vaší volby cookies).
              K tomu nepotřebujeme souhlas.
            </p>
            <p>
              Pouze pokud v liště kliknete na „Přijmout“, použijeme službu
              Google Analytics 4 (Google Ireland Limited) k měření
              návštěvnosti — které stránky se čtou, odkud návštěvníci
              přicházejí a z jakého zařízení. Ukládají se cookies{" "}
              <code>_ga</code> a <code>_ga_*</code> (platnost až 2 roky).
              Reklamní funkce nepoužíváme. Právním základem je váš souhlas.
            </p>
            <p>
              Souhlas můžete kdykoli změnit nebo odvolat:{" "}
              <CookieSettingsLink className="font-semibold text-[var(--brand-green)] underline underline-offset-4" />
              . Dotazy pište na{" "}
              <a
                href={`mailto:${site.email}`}
                className="text-[var(--brand-green)] underline underline-offset-4"
              >
                {site.email}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <SiteFooter content={content} />
    </>
  );
}
