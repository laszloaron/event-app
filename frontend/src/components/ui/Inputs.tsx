import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { CheckIcon } from "./Icons";
import "./ui.css";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

/** Standard 44px-tall single-line text, number, URL, or date-time input. */
export function TextInput({ hasError = false, className = "", ...rest }: TextInputProps) {
  return (
    <input
      className={`em-input ${hasError ? "em-input--error" : ""} ${className}`.trim()}
      {...rest}
    />
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

/** Multi-line textarea for descriptions, sport explainers, and cancel reasons. */
export function TextArea({ hasError = false, className = "", ...rest }: TextAreaProps) {
  return (
    <textarea
      className={`em-textarea ${hasError ? "em-textarea--error" : ""} ${className}`.trim()}
      {...rest}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

/** Standard 44px-tall select dropdown. */
export function Select({ hasError = false, className = "", children, ...rest }: SelectProps) {
  return (
    <select
      className={`em-select ${hasError ? "em-select--error" : ""} ${className}`.trim()}
      {...rest}
    >
      {children}
    </select>
  );
}

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
}

/** 44px-tall tappable checkbox row used for "I have paid" (US-08). */
export function Checkbox({ checked, onChange, label, hint }: CheckboxProps) {
  return (
    <label className="em-checkbox-row">
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={`em-checkbox-box ${checked ? "em-checkbox-box--checked" : ""}`} aria-hidden="true">
        {checked && <CheckIcon size={14} />}
      </span>
      <span style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: "var(--text-body-size)", fontWeight: 500 }}>{label}</span>
        {hint && (
          <span style={{ fontSize: "var(--text-caption-size)", color: "var(--text-muted)" }}>{hint}</span>
        )}
      </span>
    </label>
  );
}
