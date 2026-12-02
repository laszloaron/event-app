import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { lookupCity } from "../../api/events";
import type { CityOut } from "../../api/schema";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { TextInput } from "../ui/Inputs";
import { Modal } from "../ui/Modal";

export interface CityPromptModalProps {
  open: boolean;
  currentCity: string;
  onClose: () => void;
  onSelectCity: (city: CityOut) => void;
}

/** Location-denied city lookup prompt calling `/api/v1/cities/lookup` (US-04). */
export function CityPromptModal({ open, currentCity, onClose, onSelectCity }: CityPromptModalProps) {
  const [cityInput, setCityInput] = useState(currentCity);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setCityInput(currentCity);
      setError("");
    }
  }, [open, currentCity]);

  async function handleSubmit() {
    const trimmed = cityInput.trim();
    if (!trimmed) {
      setError("Please enter a city name");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const city = await lookupCity(trimmed);
      onSelectCity(city);
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError("City not found");
      } else {
        setError(err instanceof Error ? err.message : "Could not look up city");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      title="Choose a city to explore"
      onClose={onClose}
      actions={
        <>
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="md" disabled={submitting} onClick={() => void handleSubmit()}>
            {submitting ? "Checking..." : "Set city"}
          </Button>
        </>
      }
    >
      <form
        className="em-stack-md"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <p style={{ color: "var(--text-secondary)" }}>
          Enter a city name to center the map and measure event distances from its centre.
        </p>
        <FormField label="City name" htmlFor="city-prompt-input" error={error || undefined}>
          <TextInput
            id="city-prompt-input"
            placeholder="e.g. Budapest"
            hasError={Boolean(error)}
            value={cityInput}
            onChange={(e) => {
              setCityInput(e.target.value);
              if (error) setError("");
            }}
          />
        </FormField>
      </form>
    </Modal>
  );
}
