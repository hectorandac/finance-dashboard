import { forwardRef, type SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, id, className = "", children, ...props },
  ref,
) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
        </label>
      ) : null}
      <select
        ref={ref}
        id={id}
        className={
          "rounded-md border border-border bg-surface px-3 py-2 text-sm text-text " +
          "outline-hidden focus:border-border-strong " +
          className
        }
        {...props}
      >
        {children}
      </select>
    </div>
  );
});
