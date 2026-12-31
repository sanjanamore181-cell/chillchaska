import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AuthField({
  id,
  label,
  type = 'text',
  icon: Icon,
  error,
  hint,
  autoComplete,
  value,
  onChange,
  placeholder,
  disabled = false,
  inputMode,
  name,
  required = true,
  autoFocus = false,
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && visible ? 'text' : type;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label
        htmlFor={fieldId}
        className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-espresso/50"
      >
        <span>{label}</span>
        {hint && !error ? (
          <span id={hintId} className="text-[11px] font-medium normal-case tracking-normal text-espresso/35">
            {hint}
          </span>
        ) : null}
      </label>

      <div
        className={`group mt-2 flex items-center gap-3 rounded-2xl border bg-white/70 px-4 py-3.5 transition-all duration-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-berry/20 ${
          error
            ? 'border-red-400/70'
            : 'border-espresso/10 hover:border-espresso/25 focus-within:border-berry/50'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        {Icon ? (
          <Icon
            className={`h-4 w-4 shrink-0 transition-colors ${
              error ? 'text-red-500/80' : 'text-espresso/35 group-focus-within:text-berry'
            }`}
            aria-hidden="true"
          />
        ) : null}

        <input
          id={fieldId}
          name={name || fieldId}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="w-full min-w-0 bg-transparent text-sm text-espresso placeholder:text-espresso/30 focus:outline-none disabled:cursor-not-allowed"
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            disabled={disabled}
            className="-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-espresso/40 transition hover:bg-espresso/[0.06] hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry/50 disabled:opacity-50"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
