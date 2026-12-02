import type { ReactNode } from "react";
import "./ui.css";

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  error?: string;
  children: ReactNode;
}

/** Reusable field wrapper with label, optional marker, helper text, and red error slot (US-09/16). */
export function FormField({
  label,
  htmlFor,
  required = false,
  optional = false,
  helperText,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="em-field">
      <div className="em-field-header">
        <label className="em-field-label" htmlFor={htmlFor}>
          {label}
          {required && <span style={{ color: "var(--color-danger)" }}> *</span>}
        </label>
        {optional && <span className="em-field-optional">Optional</span>}
      </div>
      {children}
      {error ? (
        <span className="em-field-error" role="alert">
          {error}
        </span>
      ) : (
        helperText && <span className="em-field-helper">{helperText}</span>
      )}
    </div>
  );
}
