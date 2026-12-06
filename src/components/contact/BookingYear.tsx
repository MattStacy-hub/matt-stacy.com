import { CONTACT } from "@/data/site";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * The booking headline over the year, drawn like the scale bar on a topo map:
 * twelve segments, one per month. The months that fill first are blocked in
 * red and bracketed with a note, the way a map marks a measured distance.
 *
 * The drawing is hidden from screen readers; the same facts are read out as
 * plain sentences.
 */
export function BookingYear() {
  const { headline, busyFrom, busyTo, busyNote } = CONTACT.booking;
  const isBusy = (month: number) => month >= busyFrom && month <= busyTo;

  return (
    <div>
      <p className="text-[clamp(20px,2vw,24px)] leading-[1.2] font-semibold tracking-[-0.01em]">
        {headline}
      </p>
      <p className="sr-only">
        {MONTHS[busyFrom - 1]} to {MONTHS[busyTo - 1]}: {busyNote}.
      </p>

      <div aria-hidden="true" className="mt-5">
        {/* The bracket and its note sit over the busy months only. */}
        <div className="grid grid-cols-12">
          <div style={{ gridColumn: `${busyFrom} / ${busyTo + 1}` }}>
            <span className="block pb-1.5 text-center text-[12px] leading-none font-semibold text-petroglyph">
              {busyNote}
            </span>
            <span className="block h-1.5 border-x border-t border-petroglyph" />
          </div>
        </div>

        <ol className="mt-1 grid grid-cols-12 border border-varnish">
          {MONTHS.map((month, i) => (
            <li
              key={month}
              className={`h-2.5 ${i > 0 ? "border-l border-varnish" : ""} ${
                isBusy(i + 1) ? "bg-petroglyph" : ""
              }`}
            />
          ))}
        </ol>

        <ol className="mt-2 grid grid-cols-12 text-center text-[11px] leading-none font-semibold">
          {MONTHS.map((month, i) => (
            <li key={month} className={isBusy(i + 1) ? "" : "opacity-70"}>
              {month[0]}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
