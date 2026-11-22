import type{
  CSSProperties,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

interface SharedInputProps {
  label?: string;
  error?: string;
  className?: string;
}

type SingleLineInputProps = SharedInputProps &
  InputHTMLAttributes<HTMLInputElement> & {
    rows?: undefined;
  };

type MultiLineInputProps = SharedInputProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    rows: number;
  };

export type InputProps = SingleLineInputProps | MultiLineInputProps;

const labelStyles: CSSProperties = {
  fontSize: 13,
  fontWeight: 500,
  color: "var(--color-ink)",
};

const errorStyles: CSSProperties = {
  fontSize: 12,
  color: "#EF4444",
};

export const Input = (props: InputProps) => {
  const { label, error, className = "", rows } = props;
  const combinedClassName = `input ${error ? "error" : ""} ${className}`.trim();

  if (rows !== undefined) {
    const { label: _l, error: _e, className: _c, ...textareaProps } = props;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {label && <label style={labelStyles}>{label}</label>}
        <textarea className={combinedClassName} {...textareaProps} />
        {error && <span style={errorStyles}>{error}</span>}
      </div>
    );
  }

  const {
    label: _l,
    error: _e,
    className: _c,
    rows: _r,
    type = "text",
    ...inputProps
  } = props;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={labelStyles}>{label}</label>}
      <input className={combinedClassName} type={type} {...inputProps} />
      {error && <span style={errorStyles}>{error}</span>}
    </div>
  );
};