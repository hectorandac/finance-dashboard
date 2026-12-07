import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, id, className = "", ...props },
  ref,
) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={id}
        className={
          "rounded-md border border-border bg-surface px-3 py-2 text-sm text-text " +
          "outline-hidden focus:border-border-strong " +
          className
        }
        {...props}
      />
      {error ? <span className="text-sm text-danger">{error}</span> : null}
    </div>
  );
});
