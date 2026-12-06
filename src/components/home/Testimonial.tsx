import { Mark } from "@/components/brand/Lockup";
import { TESTIMONIAL } from "@/data/home";

export function Testimonial() {
  return (
    <section className="px-gutter py-[clamp(64px,9vw,128px)]">
      <figure className="reveal-up mx-auto grid max-w-[1000px] justify-items-center text-center">
        <Mark className="mb-[clamp(20px,3vw,32px)] h-16 text-petroglyph" />
        {/* Bold: overrides the light weight font-display sets. */}
        <blockquote className="font-display text-[clamp(22px,2.4vw,32px)] font-bold! leading-[1.4] tracking-[-0.01em] text-pretty [font-variation-settings:'opsz'_72]">
          “{TESTIMONIAL.quote}”
        </blockquote>
        <figcaption className="mt-8 text-[15px]">
          <span className="font-semibold">{TESTIMONIAL.name}</span> – {TESTIMONIAL.role}
        </figcaption>
      </figure>
    </section>
  );
}
