import type { SportOut } from "../../api/schema";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { CloseIcon } from "../ui/Icons";
import { TextInput } from "../ui/Inputs";
import { SegmentedControl } from "../ui/SegmentedControl";
import "./events.css";

export interface FilterState {
  sports: string[];
  datePreset: "today" | "weekend" | "all" | "custom";
  customFrom: string;
  customTo: string;
  price: "all" | "free" | "paid";
  maxPrice: string;
  radiusKm: number;
}

export interface FilterPanelProps {
  open: boolean;
  sports: SportOut[];
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
  resultCount: number;
}

const RADIUS_OPTIONS = [5, 10, 25, 50];

/** Slide-up mobile sheet / desktop popover for Sport, Date, Price, and Radius filters (US-01/02). */
export function FilterPanel({
  open,
  sports,
  filters,
  onChange,
  onReset,
  onClose,
  resultCount,
}: FilterPanelProps) {
  if (!open) return null;

  function toggleSport(slug: string) {
    const exists = filters.sports.includes(slug);
    const nextSports = exists
      ? filters.sports.filter((s) => s !== slug)
      : [...filters.sports, slug];
    onChange({ ...filters, sports: nextSports });
  }

  return (
    <div className="em-filter-backdrop" role="dialog" aria-modal="true" aria-label="Filter events" onClick={onClose}>
      <div className="em-filter-panel" onClick={(e) => e.stopPropagation()}>
        <div className="em-filter-header">
          <h2>Filters</h2>
          <Button variant="ghost" size="icon" aria-label="Close filters" onClick={onClose}>
            <CloseIcon />
          </Button>
        </div>

        <div className="em-filter-body">
          <FormField label="Sport">
            <div className="em-chip-group">
              {sports.map((sport) => {
                const active = filters.sports.includes(sport.slug);
                return (
                  <button
                    key={sport.slug}
                    type="button"
                    className={`em-filter-chip ${active ? "em-filter-chip--active" : ""}`}
                    onClick={() => toggleSport(sport.slug)}
                  >
                    {sport.name}
                  </button>
                );
              })}
            </div>
          </FormField>

          <FormField label="Date">
            <SegmentedControl
              ariaLabel="Date filter"
              value={filters.datePreset}
              onChange={(datePreset) => onChange({ ...filters, datePreset })}
              options={[
                { value: "today", label: "Today" },
                { value: "weekend", label: "This weekend" },
                { value: "all", label: "All" },
                { value: "custom", label: "Custom" },
              ]}
            />
          </FormField>

          {filters.datePreset === "custom" && (
            <div className="em-form-grid-2">
              <FormField label="From">
                <TextInput
                  type="date"
                  value={filters.customFrom}
                  onChange={(e) => onChange({ ...filters, customFrom: e.target.value })}
                />
              </FormField>
              <FormField label="To">
                <TextInput
                  type="date"
                  value={filters.customTo}
                  onChange={(e) => onChange({ ...filters, customTo: e.target.value })}
                />
              </FormField>
            </div>
          )}

          <FormField label="Price">
            <SegmentedControl
              ariaLabel="Price filter"
              value={filters.price}
              onChange={(price) => onChange({ ...filters, price })}
              options={[
                { value: "all", label: "All" },
                { value: "free", label: "Free" },
                { value: "paid", label: "Paid" },
              ]}
            />
          </FormField>

          {filters.price !== "free" && (
            <FormField label="Max price" optional>
              <TextInput
                type="number"
                min={0}
                placeholder="e.g. 3000"
                value={filters.maxPrice}
                onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
              />
            </FormField>
          )}

          <FormField label="Distance radius">
            <div className="em-chip-group">
              {RADIUS_OPTIONS.map((km) => (
                <button
                  key={km}
                  type="button"
                  className={`em-filter-chip ${filters.radiusKm === km ? "em-filter-chip--active" : ""}`}
                  onClick={() => onChange({ ...filters, radiusKm: km })}
                >
                  {km} km
                </button>
              ))}
            </div>
          </FormField>
        </div>

        <div className="em-filter-footer">
          <Button variant="ghost" size="md" onClick={onReset}>
            Clear filters
          </Button>
          <Button variant="primary" size="md" onClick={onClose}>
            Show {resultCount} {resultCount === 1 ? "event" : "events"}
          </Button>
        </div>
      </div>
    </div>
  );
}
