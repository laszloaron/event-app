import { useCallback, useEffect, useState } from "react";
import { fetchSports, searchEvents } from "../api/events";
import type { CityOut, EventListItemOut, SportOut } from "../api/schema";
import { CityPromptModal } from "../components/events/CityPromptModal";
import { DiscoveryToolbar } from "../components/events/DiscoveryToolbar";
import { EventCardModal } from "../components/events/EventCardModal";
import { FilterPanel, type FilterState } from "../components/events/FilterPanel";
import { EventSummaryRow } from "../components/shared/EventSummaryRow";
import { MapCanvas } from "../components/shared/MapCanvas";
import { AlertBanner } from "../components/ui/AlertBanner";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { SearchIcon } from "../components/ui/Icons";
import { computeDateBounds } from "../utils/dates";
import "./pages.css";

const DEFAULT_FILTERS: FilterState = {
  sports: [],
  datePreset: "today",
  customFrom: "",
  customTo: "",
  price: "all",
  maxPrice: "",
  radiusKm: 10,
};

const DEFAULT_CENTER = { lat: 47.4979, lng: 19.0402 };

export interface DiscoveryShellProps {
  viewMode: "map" | "list";
  onNavigate: (path: string) => void;
}

/** Shared Discovery shell connecting Map (/) and List (/list) to `/api/v1/events` (US-01/02/03/04/23/24). */
export function DiscoveryShell({ viewMode, onNavigate }: DiscoveryShellProps) {
  const [sports, setSports] = useState<SportOut[]>([]);
  const [searchText, setSearchText] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cityPromptOpen, setCityPromptOpen] = useState(false);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [cityName, setCityName] = useState("Budapest");
  const [timeZone, setTimeZone] = useState("Europe/Budapest");
  const [events, setEvents] = useState<EventListItemOut[]>([]);
  const [resultCount, setResultCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [geoChecked, setGeoChecked] = useState(false);

  // Load sports list once
  useEffect(() => {
    void fetchSports()
      .then(setSports)
      .catch(() => {
        // Keep empty list cleanly if unavailable
      });
  }, []);

  // US-01 / US-04: Request browser location on initial mount; prompt city name if denied
  useEffect(() => {
    if (geoChecked) return;
    setGeoChecked(true);
    if (!("geolocation" in navigator)) {
      setCityPromptOpen(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setCityName("Near you");
      },
      () => {
        // US-04: location denied -> ask user for a city name
        setCityPromptOpen(true);
      },
      { timeout: 5000 },
    );
  }, [geoChecked]);

  // Debounce search text slightly so typing stays responsive
  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedQ(searchText), 180);
    return () => window.clearTimeout(handle);
  }, [searchText]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const bounds = computeDateBounds(filters.datePreset, filters.customFrom, filters.customTo, timeZone);
      const data = await searchEvents({
        lat: center.lat,
        lng: center.lng,
        radius_km: filters.radiusKm,
        date_from: bounds.date_from,
        date_to: bounds.date_to,
        sport: filters.sports.length > 0 ? filters.sports : undefined,
        price: filters.price === "all" ? null : filters.price,
        max_price: filters.price !== "free" && filters.maxPrice ? filters.maxPrice : null,
        q: debouncedQ || null,
      });
      setEvents(data.items);
      setResultCount(data.count);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load events");
    } finally {
      setLoading(false);
    }
  }, [center.lat, center.lng, debouncedQ, filters, timeZone]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const activeFilterCount =
    filters.sports.length +
    (filters.datePreset !== "today" ? 1 : 0) +
    (filters.price !== "all" ? 1 : 0) +
    (filters.radiusKm !== 10 ? 1 : 0);

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setSearchText("");
  }

  function handleSelectCity(city: CityOut) {
    setCenter({ lat: city.lat, lng: city.lng });
    setCityName(city.name);
    setTimeZone(city.timezone);
  }

  return (
    <>
      <DiscoveryToolbar
        viewMode={viewMode}
        onChangeView={(next) => onNavigate(next === "map" ? "/" : "/list")}
        searchText={searchText}
        onSearchChange={setSearchText}
        activeFilterCount={activeFilterCount}
        onOpenFilters={() => setFiltersOpen(true)}
        resultCount={resultCount}
        cityName={cityName}
        radiusKm={filters.radiusKm}
        onOpenCityPrompt={() => setCityPromptOpen(true)}
      />

      {loadError && (
        <div style={{ padding: "var(--space-3) var(--space-4)" }}>
          <AlertBanner tone="danger">{loadError}</AlertBanner>
        </div>
      )}

      {viewMode === "map" ? (
        <div style={{ position: "relative" }}>
          <MapCanvas
            mode="discovery"
            center={center}
            radiusKm={filters.radiusKm}
            events={events}
            onSelectEvent={setSelectedEventId}
          />
          {!loading && events.length === 0 && (
            <div className="em-map-empty-overlay">
              <div className="em-map-empty-card">
                <EmptyState
                  icon={<SearchIcon size={22} />}
                  title="No events found"
                  description="Try widening your distance radius or changing your filters."
                  action={
                    <Button variant="secondary" size="md" onClick={handleResetFilters}>
                      Reset filters
                    </Button>
                  }
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="em-page em-page--list">
          {!loading && events.length === 0 ? (
            <EmptyState
              icon={<SearchIcon size={22} />}
              title="No events found"
              description="Try widening your distance radius or changing your filters."
              action={
                <Button variant="secondary" size="md" onClick={handleResetFilters}>
                  Reset filters
                </Button>
              }
            />
          ) : (
            <div className="em-stack-md">
              {events.map((ev) => (
                <EventSummaryRow
                  key={ev.id}
                  title={ev.title}
                  sport={ev.sport}
                  startAt={ev.start_at}
                  timezone={ev.timezone}
                  venueName={ev.venue_name}
                  price={ev.price}
                  isFree={ev.is_free}
                  isOngoing={ev.is_ongoing}
                  distanceKm={ev.distance_km}
                  onClick={() => setSelectedEventId(ev.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <FilterPanel
        open={filtersOpen}
        sports={sports}
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
        onClose={() => setFiltersOpen(false)}
        resultCount={resultCount}
      />

      <CityPromptModal
        open={cityPromptOpen}
        currentCity={cityName === "Near you" ? "" : cityName}
        onClose={() => setCityPromptOpen(false)}
        onSelectCity={handleSelectCity}
      />

      <EventCardModal
        eventId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onNavigate={onNavigate}
        onMutated={() => void loadEvents()}
      />
    </>
  );
}
