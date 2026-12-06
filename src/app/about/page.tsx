import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ServiceHero, SERVICE_HERO_ID } from "@/components/services/ServiceHero";
import { Clients } from "@/components/home/Clients";
import { ContactCta } from "@/components/home/ContactCta";
import { PostCard } from "@/components/blog/PostCard";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ABOUT_HERO,
  ABOUT_BIO,
  FIELD_SHEET,
  INTRO_OPENER,
  PORTRAIT,
} from "@/data/about";
import { getPosts } from "@/lib/blog";
import { CONTACT } from "@/data/site";
import { breadcrumbSchema, pageMetadata, personSchema } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Matt Stacy, Adventure Photographer in Peru",
  description:
    "Matt Stacy is an adventure photographer, filmmaker and climber based in Cusco, Peru. Wilderness First Responder, Spanish speaker, working across Peru and worldwide.",
  path: "/about",
  ogImage: ABOUT_HERO.src,
});

export default async function AboutPage() {
  const posts = (await getPosts()).slice(0, 3);

  return (
    <>
      <JsonLd data={personSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <SiteHeader overHeroId={SERVICE_HERO_ID} />
      <main>
        <ServiceHero photo={ABOUT_HERO} heading="Matt Stacy" />

        {/*
          On a phone: opener and bio, then the portrait, then the facts, so the
          words come before a full screen of photo. From md up: the portrait on
          the left, opener and bio at the top of the right column, the facts
          along its bottom edge.
        */}
        <section className="px-gutter py-[clamp(64px,9vw,128px)]">
          <div className="mx-auto grid max-w-[1320px] gap-x-[clamp(32px,6vw,96px)] gap-y-[clamp(32px,5vw,64px)] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[auto_1fr]">
            <div className="md:col-start-2">
              <p className="font-display -mt-[0.18em] max-w-[20ch] text-[clamp(32px,4vw,56px)] leading-[1.15] tracking-[-0.015em] text-balance [font-variation-settings:'opsz'_96]">
                {INTRO_OPENER}
              </p>
              <div className="mt-[clamp(24px,3vw,36px)] grid max-w-[56ch] gap-4 text-[18px] leading-relaxed">
                {ABOUT_BIO.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </div>
            {/* Sticky from md up: the text column runs longer than the portrait, which keeps it beside the words. */}
            <figure className="md:sticky md:top-28 md:col-start-1 md:row-span-2 md:row-start-1 md:self-start">
              <Image
                src={PORTRAIT.src}
                alt={PORTRAIT.alt}
                width={PORTRAIT.width}
                height={PORTRAIT.height}
                sizes="(min-width: 768px) 40vw, 100vw"
                className="aspect-[4/5] h-auto w-full object-cover object-[50%_35%]"
              />
            </figure>
            <dl className="grid self-end border-t border-varnish sm:grid-cols-2 md:col-start-2">
              {FIELD_SHEET.map((fact) => (
                <div
                  key={fact.term}
                  className="grid content-start gap-1.5 border-b border-bone py-5 sm:odd:pr-6 sm:even:border-l sm:even:pl-6"
                >
                  <dt className="label opacity-70">{fact.term}</dt>
                  <dd className="text-[18px] leading-snug font-semibold">
                    {Array.isArray(fact.value) ? (
                      <ul className="grid list-disc gap-1 pl-5 marker:text-petroglyph">
                        {fact.value.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : fact.href ? (
                      <a
                        href={fact.href}
                        target="_blank"
                        rel="noopener"
                        className="underline decoration-petroglyph underline-offset-4 hover:text-petroglyph"
                      >
                        {fact.value}
                      </a>
                    ) : (
                      fact.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* A first way in. The client logos below bring their own top spacing. */}
        <section className="px-gutter">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-x-10 gap-y-8 border-t border-varnish pt-[clamp(28px,4vw,44px)]">
            <div>
              <h2 className="heading-statement mb-3">
                Tell me what you&apos;re planning.
              </h2>
              <p className="max-w-[52ch] text-[17px] opacity-80">{CONTACT.replyTime}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="label group inline-flex gap-3 bg-petroglyph px-6.5 py-4 text-white"
              >
                Work with me
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/portfolio"
                className="label inline-flex border border-varnish px-6.5 py-4 transition-colors hover:bg-varnish hover:text-canvas"
              >
                See the portfolio
              </Link>
            </div>
          </div>
        </section>

        <Clients />

        {posts.length > 0 && (
          <section className="px-gutter py-[clamp(64px,9vw,128px)]">
            <div className="mx-auto max-w-[1320px]">
              <div className="mb-[clamp(28px,4vw,44px)] flex flex-wrap items-end justify-between gap-4">
                <h2 className="heading-section">
                  Personal Blog
                </h2>
                <Link href="/blog" className="group inline-flex gap-2 text-[15px] font-semibold text-petroglyph">
                  All posts
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
              <div className="grid gap-x-[clamp(20px,3vw,40px)] gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            </div>
          </section>
        )}

        <ContactCta />
      </main>
      <SiteFooter />
    </>
  );
}
