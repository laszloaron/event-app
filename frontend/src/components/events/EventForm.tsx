import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { createEvent, fetchSports, publishEvent, updateEvent } from "../../api/events";
import type { EventCreateIn, EventDetailOut, SocialLinkSchema, SportOut } from "../../api/schema";
import { useAuth } from "../../context/AuthContext";
import { utcIsoToZonedInput, zonedWallTimeToUtcIso } from "../../utils/dates";
import { MapCanvas } from "../shared/MapCanvas";
import { AlertBanner } from "../ui/AlertBanner";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { CloseIcon, PlusIcon } from "../ui/Icons";
import { Select, TextArea, TextInput } from "../ui/Inputs";
import { SegmentedControl } from "../ui/SegmentedControl";
import { EventCardModal } from "./EventCardModal";
import "./events.css";

export interface EventFormProps {
  mode: "create" | "edit-draft" | "edit-published";
  initialEvent?: EventDetailOut;
  onNavigate: (path: string) => void;
}

const DEFAULT_TZ = "Europe/Budapest";
const DEFAULT_MAP_CENTER = { lat: 47.4979, lng: 19.0402 };

function isValidHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Event Creation & Edit Form wired to POST/PATCH/publish endpoints with full US-09/15/16/17 validation. */
export function EventForm({ mode, initialEvent, onNavigate }: EventFormProps) {
  const { user } = useAuth();
  const tz = initialEvent?.timezone ?? DEFAULT_TZ;

  const [sports, setSports] = useState<SportOut[]>([]);
  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [sportSlug, setSportSlug] = useState(initialEvent?.sport?.slug ?? "");
  const [startAt, setStartAt] = useState(() => utcIsoToZonedInput(initialEvent?.start_at, tz));
  const [endAt, setEndAt] = useState(() => utcIsoToZonedInput(initialEvent?.end_at, tz));
  const [venueName, setVenueName] = useState(initialEvent?.venue_name ?? "");
  const [venueAddress, setVenueAddress] = useState(initialEvent?.venue_address ?? "");
  const [pinPos, setPinPos] = useState<{ lat: number; lng: number } | null>(
    initialEvent?.lat !== null &&
      initialEvent?.lat !== undefined &&
      initialEvent?.lng !== null &&
      initialEvent?.lng !== undefined
      ? { lat: initialEvent.lat, lng: initialEvent.lng }
      : null,
  );
  const [priceType, setPriceType] = useState<"free" | "paid">(
    initialEvent && !initialEvent.is_free ? "paid" : "free",
  );
  const [priceAmount, setPriceAmount] = useState(initialEvent?.price?.amount ?? "");
  const [priceCurrency, setPriceCurrency] = useState(initialEvent?.price?.currency ?? "HUF");
  const [ticketUrl, setTicketUrl] = useState(initialEvent?.ticket_url ?? "");
  const [capacity, setCapacity] = useState(
    initialEvent?.capacity !== null && initialEvent?.capacity !== undefined
      ? String(initialEvent.capacity)
      : "",
  );
  const [description, setDescription] = useState(initialEvent?.description ?? "");
  const [sportExplainer, setSportExplainer] = useState(initialEvent?.sport_explainer ?? "");
  const [registrationUrl, setRegistrationUrl] = useState(initialEvent?.registration_url ?? "");
  const [socialLinks, setSocialLinks] = useState<SocialLinkSchema[]>(
    initialEvent?.social_links.length ? initialEvent.social_links : [{ label: "", url: "" }],
  );

  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    void fetchSports()
      .then(setSports)
      .catch(() => {
        // Keep empty sports gracefully
      });
  }, []);

  // Compute live format errors (block BOTH Save as draft & Publish per US-09)
  const formatErrors: Record<string, string> = {};
  const trimmedTitle = title.trim();
  if (trimmedTitle && (trimmedTitle.length < 3 || trimmedTitle.length > 100)) {
    formatErrors.title = "Title must be 3–100 characters";
  }
  if (startAt && endAt && new Date(endAt).getTime() <= new Date(startAt).getTime()) {
    formatErrors.end_at = "End date & time must be after start";
  }
  if (priceType === "paid") {
    if (priceAmount !== "" && (Number.isNaN(Number(priceAmount)) || Number(priceAmount) <= 0)) {
      formatErrors.price_amount = "Amount must be greater than 0";
    }
    if (priceCurrency.trim() && !/^[A-Z]{3}$/.test(priceCurrency.trim())) {
      formatErrors.price_currency = "Use a 3-letter currency code (e.g. HUF)";
    }
    if (ticketUrl.trim() && !isValidHttpUrl(ticketUrl.trim())) {
      formatErrors.ticket_url = "Enter a valid URL starting with http:// or https://";
    }
  }
  if (registrationUrl.trim() && !isValidHttpUrl(registrationUrl.trim())) {
    formatErrors.registration_url = "Enter a valid URL starting with http:// or https://";
  }
  if (capacity.trim()) {
    const capNum = Number(capacity.trim());
    if (!Number.isInteger(capNum) || capNum <= 0) {
      formatErrors.capacity = "Capacity must be a positive whole number";
    }
  }
  for (const link of socialLinks) {
    const hasLabel = link.label.trim().length > 0;
    const hasUrl = link.url.trim().length > 0;
    if (hasLabel !== hasUrl) {
      formatErrors.social_links = "Provide both a label and a URL for each social link";
      break;
    }
    if (hasUrl && !isValidHttpUrl(link.url.trim())) {
      formatErrors.social_links = "Every social link must be a valid URL";
      break;
    }
  }

  const hasFormatErrors = Object.keys(formatErrors).length > 0;

  // Missing required fields block Publish & Preview, NOT Save as draft (US-09, US-15)
  const missingRequired =
    !trimmedTitle ||
    !sportSlug ||
    !startAt ||
    !endAt ||
    !venueName.trim() ||
    !venueAddress.trim() ||
    !pinPos ||
    (priceType === "paid" && (!priceAmount.trim() || !priceCurrency.trim()));

  const fieldErrors: Record<string, string> = { ...serverFieldErrors, ...formatErrors };

  function buildPayload(): Omit<EventCreateIn, "action"> {
    const cleanedSocials = socialLinks
      .filter((l) => l.label.trim() && l.url.trim())
      .map((l) => ({ label: l.label.trim(), url: l.url.trim() }));

    return {
      title: trimmedTitle || null,
      sport: sportSlug || null,
      start_at: startAt ? zonedWallTimeToUtcIso(startAt, tz) : null,
      end_at: endAt ? zonedWallTimeToUtcIso(endAt, tz) : null,
      timezone: tz,
      venue_name: venueName.trim() || null,
      venue_address: venueAddress.trim() || null,
      lat: pinPos?.lat ?? null,
      lng: pinPos?.lng ?? null,
      price_amount: priceType === "paid" && priceAmount.trim() ? priceAmount.trim() : null,
      price_currency: priceType === "paid" && priceCurrency.trim() ? priceCurrency.trim() : null,
      ticket_url: priceType === "paid" ? ticketUrl.trim() || null : null,
      registration_url: registrationUrl.trim() || null,
      capacity: capacity.trim() ? Number(capacity.trim()) : null,
      description: description.trim() || null,
      sport_explainer: sportExplainer.trim() || null,
      social_links: cleanedSocials,
    };
  }

  function handleApiError(err: unknown) {
    if (err instanceof ApiError) {
      if (err.field) {
        setServerFieldErrors({ [err.field]: err.detail });
        // Also surface an alert if the failing field is currently hidden or off-screen
        setGeneralError(`${err.field}: ${err.detail}`);
      } else {
        setGeneralError(err.detail);
      }
    } else {
      setGeneralError(err instanceof Error ? err.message : "Could not save event");
    }
  }

  async function handleSaveDraft() {
    if (hasFormatErrors) return;
    setSubmitting(true);
    setServerFieldErrors({});
    setGeneralError("");
    try {
      const payload = buildPayload();
      if (mode === "create") {
        await createEvent({ ...payload, action: "draft" });
      } else if (initialEvent) {
        await updateEvent(initialEvent.id, payload);
      }
      onNavigate("/drafts");
    } catch (err) {
      handleApiError(err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePublishOrSave() {
    if (hasFormatErrors || missingRequired) return;
    setSubmitting(true);
    setServerFieldErrors({});
    setGeneralError("");
    try {
      const payload = buildPayload();
      let saved: EventDetailOut;
      if (mode === "create") {
        saved = await createEvent({ ...payload, action: "publish" });
      } else if (mode === "edit-draft" && initialEvent) {
        await updateEvent(initialEvent.id, payload);
        saved = await publishEvent(initialEvent.id);
      } else if (initialEvent) {
        saved = await updateEvent(initialEvent.id, payload);
      } else {
        return;
      }
      onNavigate(`/events/${saved.id}`);
    } catch (err) {
      handleApiError(err);
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === "create" ? "Create event" : mode === "edit-draft" ? "Edit draft" : "Edit event";

  const previewEvent: EventDetailOut = {
    id: initialEvent?.id ?? 0,
    title: trimmedTitle || "Untitled event",
    sport: sports.find((s) => s.slug === sportSlug) ?? null,
    start_at: startAt ? zonedWallTimeToUtcIso(startAt, tz) : null,
    end_at: endAt ? zonedWallTimeToUtcIso(endAt, tz) : null,
    timezone: tz,
    venue_name: venueName.trim(),
    venue_address: venueAddress.trim(),
    lat: pinPos?.lat ?? null,
    lng: pinPos?.lng ?? null,
    price:
      priceType === "paid" && priceAmount
        ? { amount: priceAmount, currency: priceCurrency || "HUF" }
        : null,
    is_free: priceType === "free",
    is_ongoing: false,
    is_ended: false,
    is_cancelled: false,
    status: "draft",
    published_at: null,
    attendee_count: initialEvent?.attendee_count ?? 0,
    capacity: capacity.trim() ? Number(capacity.trim()) : null,
    description: description.trim(),
    sport_explainer: sportExplainer.trim(),
    ticket_url: priceType === "paid" ? ticketUrl.trim() : "",
    registration_url: registrationUrl.trim(),
    social_links: socialLinks.filter((l) => l.label.trim() && l.url.trim()),
    organizer: initialEvent?.organizer ?? { id: user?.id ?? 0, username: user?.username ?? "organizer" },
    viewer: {
      is_going: false,
      has_paid: false,
      can_edit: false,
      can_cancel: false,
      can_rsvp: true,
      can_mark_paid: false,
      can_publish: false,
      can_delete: false,
    },
  };

  function updateSocialLink(index: number, patch: Partial<SocialLinkSchema>) {
    setSocialLinks((prev) => prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
    setServerFieldErrors((prev) => ({ ...prev, social_links: "" }));
  }

  function clearServerError(field: string) {
    if (serverFieldErrors[field]) {
      setServerFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  return (
    <>
      <div className="em-page em-page--form">
        <div className="em-page-header">
          <h1>{heading}</h1>
        </div>

        {generalError && (
          <div style={{ marginBottom: "var(--space-4)" }}>
            <AlertBanner tone="danger">{generalError}</AlertBanner>
          </div>
        )}

        <form className="em-stack-lg" onSubmit={(e) => e.preventDefault()}>
          <section className="em-form-card">
            <h3>Core details</h3>
            <FormField
              label="Title"
              htmlFor="ef-title"
              required
              helperText="3–100 characters"
              error={fieldErrors.title}
            >
              <TextInput
                id="ef-title"
                placeholder="e.g. Budapest Evening Fencing Open"
                hasError={Boolean(fieldErrors.title)}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearServerError("title");
                }}
              />
            </FormField>

            <FormField label="Sport" htmlFor="ef-sport" required error={fieldErrors.sport}>
              <Select
                id="ef-sport"
                hasError={Boolean(fieldErrors.sport)}
                value={sportSlug}
                onChange={(e) => {
                  setSportSlug(e.target.value);
                  clearServerError("sport");
                }}
              >
                <option value="">Select a sport...</option>
                {sports.map((sport) => (
                  <option key={sport.slug} value={sport.slug}>
                    {sport.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </section>

          <section className="em-form-card">
            <h3>Schedule ({tz})</h3>
            <div className="em-form-grid-2">
              <FormField label="Start date & time" htmlFor="ef-start" required error={fieldErrors.start_at}>
                <TextInput
                  id="ef-start"
                  type="datetime-local"
                  hasError={Boolean(fieldErrors.start_at)}
                  value={startAt}
                  onChange={(e) => {
                    setStartAt(e.target.value);
                    clearServerError("start_at");
                  }}
                />
              </FormField>

              <FormField label="End date & time" htmlFor="ef-end" required error={fieldErrors.end_at}>
                <TextInput
                  id="ef-end"
                  type="datetime-local"
                  hasError={Boolean(fieldErrors.end_at)}
                  value={endAt}
                  onChange={(e) => {
                    setEndAt(e.target.value);
                    clearServerError("end_at");
                  }}
                />
              </FormField>
            </div>
          </section>

          <section className="em-form-card">
            <h3>Venue & location</h3>
            <div className="em-form-grid-2">
              <FormField label="Venue name" htmlFor="ef-venue-name" required error={fieldErrors.venue_name}>
                <TextInput
                  id="ef-venue-name"
                  placeholder="e.g. Ludovika Campus Arena"
                  hasError={Boolean(fieldErrors.venue_name)}
                  value={venueName}
                  onChange={(e) => {
                    setVenueName(e.target.value);
                    clearServerError("venue_name");
                  }}
                />
              </FormField>

              <FormField
                label="Venue address"
                htmlFor="ef-venue-addr"
                required
                error={fieldErrors.venue_address}
              >
                <TextInput
                  id="ef-venue-addr"
                  placeholder="e.g. Ludovika tér 2, 1083 Budapest"
                  hasError={Boolean(fieldErrors.venue_address)}
                  value={venueAddress}
                  onChange={(e) => {
                    setVenueAddress(e.target.value);
                    clearServerError("venue_address");
                  }}
                />
              </FormField>
            </div>

            <FormField
              label="Map pin"
              required
              helperText="Click on the map to place the exact venue pin"
              error={fieldErrors.lat || fieldErrors.lng}
            >
              <MapCanvas
                mode="picker"
                center={pinPos ?? DEFAULT_MAP_CENTER}
                pinPosition={pinPos}
                onPickLocation={(pos) => {
                  setPinPos(pos);
                  clearServerError("lat");
                  clearServerError("lng");
                }}
              />
              <div
                className="tabular-nums"
                style={{ fontSize: "var(--text-caption-size)", color: "var(--text-secondary)", marginTop: 4 }}
              >
                {pinPos
                  ? `Selected coordinates: ${pinPos.lat}, ${pinPos.lng}`
                  : "No pin placed yet — click the map above"}
              </div>
            </FormField>
          </section>

          <section className="em-form-card">
            <h3>Price & tickets</h3>
            <FormField label="Price" required>
              <SegmentedControl
                ariaLabel="Event price type"
                value={priceType}
                onChange={setPriceType}
                options={[
                  { value: "free", label: "Free" },
                  { value: "paid", label: "Paid" },
                ]}
              />
            </FormField>

            {priceType === "paid" && (
              <>
                <div className="em-form-grid-2">
                  <FormField
                    label="Amount"
                    htmlFor="ef-amount"
                    required
                    error={fieldErrors.price_amount}
                  >
                    <TextInput
                      id="ef-amount"
                      type="number"
                      min={1}
                      placeholder="2500"
                      hasError={Boolean(fieldErrors.price_amount)}
                      value={priceAmount}
                      onChange={(e) => {
                        setPriceAmount(e.target.value);
                        clearServerError("price_amount");
                      }}
                    />
                  </FormField>
                  <FormField
                    label="Currency"
                    htmlFor="ef-currency"
                    required
                    error={fieldErrors.price_currency}
                  >
                    <TextInput
                      id="ef-currency"
                      placeholder="HUF"
                      maxLength={3}
                      hasError={Boolean(fieldErrors.price_currency)}
                      value={priceCurrency}
                      onChange={(e) => {
                        setPriceCurrency(e.target.value.toUpperCase());
                        clearServerError("price_currency");
                      }}
                    />
                  </FormField>
                </div>

                <FormField label="Ticket link" htmlFor="ef-ticket-url" optional error={fieldErrors.ticket_url}>
                  <TextInput
                    id="ef-ticket-url"
                    type="url"
                    placeholder="https://tickets.example.org/event"
                    hasError={Boolean(fieldErrors.ticket_url)}
                    value={ticketUrl}
                    onChange={(e) => {
                      setTicketUrl(e.target.value);
                      clearServerError("ticket_url");
                    }}
                  />
                </FormField>
              </>
            )}
          </section>

          <section className="em-form-card">
            <h3>Details & external links</h3>

            <FormField label="Capacity" htmlFor="ef-capacity" optional error={fieldErrors.capacity}>
              <TextInput
                id="ef-capacity"
                type="number"
                min={1}
                placeholder="Unlimited"
                hasError={Boolean(fieldErrors.capacity)}
                value={capacity}
                onChange={(e) => {
                  setCapacity(e.target.value);
                  clearServerError("capacity");
                }}
              />
            </FormField>

            <FormField label="Description" htmlFor="ef-description" optional error={fieldErrors.description}>
              <TextArea
                id="ef-description"
                placeholder="Schedule, spectator tips, what to bring..."
                hasError={Boolean(fieldErrors.description)}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormField>

            <FormField
              label="Sport explainer"
              htmlFor="ef-explainer"
              optional
              helperText="Helps newcomers understand the sport"
            >
              <TextArea
                id="ef-explainer"
                placeholder="Briefly explain how this sport works for first-time spectators..."
                value={sportExplainer}
                onChange={(e) => setSportExplainer(e.target.value)}
              />
            </FormField>

            <FormField
              label="Registration link"
              htmlFor="ef-reg-url"
              optional
              error={fieldErrors.registration_url}
            >
              <TextInput
                id="ef-reg-url"
                type="url"
                placeholder="https://signup.example.org"
                hasError={Boolean(fieldErrors.registration_url)}
                value={registrationUrl}
                onChange={(e) => {
                  setRegistrationUrl(e.target.value);
                  clearServerError("registration_url");
                }}
              />
            </FormField>

            <FormField label="Organizer social links" optional error={fieldErrors.social_links}>
              <div className="em-stack-sm">
                {socialLinks.map((row, idx) => (
                  <div key={idx} className="em-social-input-row">
                    <TextInput
                      placeholder="Label (e.g. Instagram)"
                      value={row.label}
                      onChange={(e) => updateSocialLink(idx, { label: e.target.value })}
                    />
                    <TextInput
                      type="url"
                      placeholder="https://..."
                      value={row.url}
                      onChange={(e) => updateSocialLink(idx, { url: e.target.value })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Remove social link"
                      onClick={() =>
                        setSocialLinks((prev) =>
                          prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ label: "", url: "" }],
                        )
                      }
                    >
                      <CloseIcon size={16} />
                    </Button>
                  </div>
                ))}
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSocialLinks((prev) => [...prev, { label: "", url: "" }])}
                  >
                    <PlusIcon size={15} />
                    <span>Add social link</span>
                  </Button>
                </div>
              </div>
            </FormField>
          </section>
        </form>
      </div>

      <div className="em-form-sticky-bar">
        <div className="em-form-sticky-inner">
          <div>
            {mode !== "edit-published" && (
              <Button
                variant="secondary"
                size="md"
                disabled={submitting || hasFormatErrors}
                onClick={() => void handleSaveDraft()}
              >
                Save as draft
              </Button>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            {missingRequired && (
              <span
                className="em-desktop-only"
                style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}
              >
                Fill all * fields &amp; map pin to publish
              </span>
            )}
            <Button
              variant="outline"
              size="md"
              disabled={submitting || hasFormatErrors || missingRequired}
              onClick={() => setPreviewOpen(true)}
            >
              Preview
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={submitting || hasFormatErrors || missingRequired}
              onClick={() => void handlePublishOrSave()}
            >
              {submitting ? "Saving..." : mode === "edit-published" ? "Save changes" : "Publish"}
            </Button>
          </div>
        </div>
      </div>

      <EventCardModal
        previewEvent={previewOpen ? previewEvent : null}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
}
