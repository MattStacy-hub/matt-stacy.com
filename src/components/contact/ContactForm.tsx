"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BUDGET_RANGES, CONTACT_PAGE, FIELD_LIMITS, PROJECT_TYPES } from "@/data/contact";
import { CONTACT } from "@/data/site";

type Status = "idle" | "sending" | "sent" | "error";
type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const FIELD =
  "block w-full border border-varnish/25 bg-canvas px-4 py-3.5 text-[17px] leading-normal transition-colors placeholder:text-varnish/45 hover:border-varnish/50 focus:border-varnish focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-petroglyph aria-[invalid=true]:border-petroglyph";
const LABEL = "mb-2 block text-[15px] font-semibold";

/** What to say under a field, by field name and by what the browser found wrong. */
const MESSAGES: Record<string, Partial<Record<keyof ValidityState, string>>> = {
  name: { valueMissing: "Enter your name." },
  email: {
    valueMissing: "Enter your email address.",
    typeMismatch: "Enter an email address like name@example.com.",
  },
  projectType: { valueMissing: "Choose a project type." },
  startDate: { valueMissing: "Choose a start date. An estimate is fine." },
  endDate: { rangeUnderflow: "The end date can't be before the start date." },
  location: { valueMissing: "Enter the shoot location." },
  budget: { valueMissing: "Choose a budget range." },
  message: { valueMissing: "Tell me a little about the project." },
};
const CHECKS = ["valueMissing", "typeMismatch", "rangeUnderflow", "badInput", "tooLong"] as const;

function isFormField(el: unknown): el is FormField {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
  );
}

function messageFor(field: FormField): string {
  if (field.validity.valid) return "";
  const failed = CHECKS.find((check) => field.validity[check]);
  return (failed && MESSAGES[field.name]?.[failed]) || "Check this field.";
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-[14px] leading-snug font-semibold text-petroglyph">
      {message}
    </p>
  );
}

function Optional() {
  return <span className="font-normal opacity-70"> (optional)</span>;
}

/**
 * Everything is required except company and the end date, so a first reply
 * can be specific; budget offers "Not sure yet". Arriving from a service page
 * (?service=drone-cinematography) preselects that service.
 *
 * The browser's own validation bubbles are off (noValidate). Each field's
 * message shows under it when the visitor leaves the field or presses Send,
 * and clears as soon as the field is right.
 */
export function ContactForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [rejected, setRejected] = useState(false);
  const sentRef = useRef<HTMLDivElement>(null);

  /** Check one field and show or clear its message. */
  function validate(target: EventTarget) {
    if (!isFormField(target) || !target.name) return;
    const message = messageFor(target);
    setErrors((prev) => (prev[target.name] === message ? prev : { ...prev, [target.name]: message }));
  }

  /** Marks a field invalid and points it at its message (and its hint, if it has one). */
  const describe = (name: string, hintId?: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby":
      [hintId, errors[name] ? `${id}-${name}-error` : ""].filter(Boolean).join(" ") || undefined,
  });

  // The form collapses to a short note once sent: bring it into view, so the
  // confirmation isn't left above the screen on a phone.
  useEffect(() => {
    if (status !== "sent") return;
    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: "center" });
  }, [status]);

  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get("service");
    if (service && PROJECT_TYPES.some((type) => type.value === service)) {
      // Read after mount: the page is static, so the query string isn't known when it renders.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProjectType(service);
    }
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Check every field. If any fails, show all the messages, put the cursor
    // in the first one and send nothing.
    const fields = [...event.currentTarget.elements].filter(isFormField).filter((f) => f.name);
    const found = Object.fromEntries(fields.map((f) => [f.name, messageFor(f)]));
    setErrors(found);
    const first = fields.find((f) => found[f.name]);
    if (first) {
      first.focus();
      return;
    }

    setStatus("sending");
    setRejected(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      setRejected(response.status === 400);
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="border-t-2 border-petroglyph pt-8 focus:outline-none">
        <p className="font-display mb-4 text-[clamp(30px,3.4vw,44px)] leading-[1.1]">
          {CONTACT_PAGE.sentHeading}
        </p>
        <p className="max-w-[46ch] text-[17px]">{CONTACT.replyTime}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      onBlur={(event) => validate(event.target)}
      onChange={(event) => {
        if (isFormField(event.target) && errors[event.target.name]) validate(event.target);
      }}
      className="grid gap-6"
    >
      <p className="-mb-2 text-[14px] opacity-70">All fields are required unless marked optional.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={LABEL}>
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            required
            autoComplete="name"
            maxLength={FIELD_LIMITS.name}
            className={FIELD}
            {...describe("name")}
          />
          <FieldError id={`${id}-name-error`} message={errors.name} />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={LABEL}>
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={FIELD_LIMITS.email}
            className={FIELD}
            {...describe("email")}
          />
          <FieldError id={`${id}-email-error`} message={errors.email} />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-company`} className={LABEL}>
          Company or website
          <Optional />
        </label>
        <input
          id={`${id}-company`}
          name="company"
          autoComplete="organization"
          maxLength={FIELD_LIMITS.company}
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor={`${id}-type`} className={LABEL}>
          Project type
        </label>
        <div className="relative">
          <select
            id={`${id}-type`}
            name="projectType"
            required
            value={projectType}
            onChange={(event) => setProjectType(event.target.value)}
            className={`${FIELD} appearance-none pr-12 ${projectType ? "" : "text-varnish/55"}`}
            {...describe("projectType")}
          >
            <option value="">Select an option</option>
            {PROJECT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-2.5 -translate-y-3/4 rotate-45 border-r-2 border-b-2 border-varnish"
          />
        </div>
        <FieldError id={`${id}-projectType-error`} message={errors.projectType} />
      </div>

      <fieldset>
        <legend className={LABEL}>Approximate dates</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-start`} className="mb-2 block text-[14px] opacity-80">
              From
            </label>
            <input
              id={`${id}-start`}
              name="startDate"
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={`${FIELD} min-h-[55.5px] ${startDate ? "" : "text-varnish/55"}`}
              {...describe("startDate")}
            />
            <FieldError id={`${id}-startDate-error`} message={errors.startDate} />
          </div>
          <div>
            <label htmlFor={`${id}-end`} className="mb-2 block text-[14px] opacity-80">
              To
              <Optional />
            </label>
            <input
              id={`${id}-end`}
              name="endDate"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={`${FIELD} min-h-[55.5px] ${endDate ? "" : "text-varnish/55"}`}
              {...describe("endDate")}
            />
            <FieldError id={`${id}-endDate-error`} message={errors.endDate} />
          </div>
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-location`} className={LABEL}>
          Shoot location
        </label>
        <input
          id={`${id}-location`}
          name="location"
          required
          placeholder="e.g. Cusco"
          maxLength={FIELD_LIMITS.location}
          className={FIELD}
          {...describe("location")}
        />
        <FieldError id={`${id}-location-error`} message={errors.location} />
      </div>

      <div>
        <label htmlFor={`${id}-budget`} className={LABEL}>
          Budget
        </label>
        <div className="relative">
          <select
            id={`${id}-budget`}
            name="budget"
            required
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
            className={`${FIELD} appearance-none pr-12 ${budget ? "" : "text-varnish/55"}`}
            {...describe("budget")}
          >
            <option value="">Select a range</option>
            {BUDGET_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-2.5 -translate-y-3/4 rotate-45 border-r-2 border-b-2 border-varnish"
          />
        </div>
        <FieldError id={`${id}-budget-error`} message={errors.budget} />
      </div>

      <div>
        <label htmlFor={`${id}-message`} className={LABEL}>
          {CONTACT_PAGE.messageLabel}
        </label>
        <p id={`${id}-message-hint`} className="-mt-1 mb-2 text-[14px] opacity-70">
          {CONTACT_PAGE.messageHint}
        </p>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={7}
          maxLength={FIELD_LIMITS.message}
          className={`${FIELD} resize-y`}
          {...describe("message", `${id}-message-hint`)}
        />
        <FieldError id={`${id}-message-error`} message={errors.message} />
      </div>

      {/* Hidden from people and screen readers; a bot that fills it is ignored. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="label inline-flex cursor-pointer bg-petroglyph px-6.5 py-4 text-white disabled:cursor-wait disabled:opacity-70"
        >
          {status === "sending" ? "Sending…" : "Send inquiry"}
        </button>
        <p className="max-w-[44ch] text-[14px] leading-snug opacity-70">{CONTACT.replyTime}</p>
      </div>

      <p role="alert" className="text-[15px] text-petroglyph empty:hidden">
        {status === "error" && rejected && (
          <>Something in the form wasn&apos;t accepted. Check the fields above and try again.</>
        )}
        {status === "error" && !rejected && (
          <>
            That didn&apos;t send. Please try again, or email me at{" "}
            <a href={`mailto:${CONTACT.email}`} className="font-semibold underline">
              {CONTACT.email}
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
