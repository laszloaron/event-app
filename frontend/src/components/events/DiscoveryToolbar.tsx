import { CloseIcon, FilterIcon, MapPinIcon, SearchIcon } from "../ui/Icons";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/Inputs";
import { SegmentedControl } from "../ui/SegmentedControl";
import "./events.css";

export interface DiscoveryToolbarProps {
  viewMode: "map" | "list";
  onChangeView: (view: "map" | "list") => void;
  searchText: string;
  onSearchChange: (value: string) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  resultCount: number;
  cityName: string;
  radiusKm: number;
  onOpenCityPrompt: () => void;
}

/** Shared search bar, Map|List switcher, filter trigger, and result count strip (US-01/02/23/24). */
export function DiscoveryToolbar({
  viewMode,
  onChangeView,
  searchText,
  onSearchChange,
  activeFilterCount,
  onOpenFilters,
  resultCount,
  cityName,
  radiusKm,
  onOpenCityPrompt,
}: DiscoveryToolbarProps) {
  return (
    <section className="em-discovery-toolbar" aria-label="Discover sports events">
      <div className="em-discovery-row">
        <div className="em-search-wrap">
          <SearchIcon size={16} className="em-search-icon" />
          <TextInput
            className="em-search-input"
            placeholder="Search sports events..."
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search events by name"
          />
          {searchText && (
            <Button
              variant="ghost"
              size="icon"
              className="em-search-clear"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
            >
              <CloseIcon size={16} />
            </Button>
          )}
        </div>

        <SegmentedControl
          className="em-view-switcher"
          ariaLabel="Map or List view"
          value={viewMode}
          onChange={onChangeView}
          options={[
            { value: "map", label: "Map" },
            { value: "list", label: "List" },
          ]}
        />

        <Button variant="outline" size="md" onClick={onOpenFilters}>
          <FilterIcon size={16} />
          <span>{activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"}</span>
        </Button>
      </div>

      <div className="em-discovery-status">
        <span className="tabular-nums" style={{ fontWeight: 600, color: "var(--text-primary)" }}>
          {resultCount} {resultCount === 1 ? "event" : "events"}
        </span>

        <button type="button" className="em-location-chip" onClick={onOpenCityPrompt}>
          <MapPinIcon size={13} style={{ color: "var(--color-primary)" }} />
          <span>
            {cityName} · {radiusKm} km
          </span>
        </button>
      </div>
    </section>
  );
}
