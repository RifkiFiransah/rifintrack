"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
} from "react";
import { Input } from "@/components/ui/input";
import { formatRupiah, parseRupiahInput } from "@/lib/money";

type MoneyInputProps = Omit<
  ComponentPropsWithRef<"input">,
  "type" | "value" | "defaultValue" | "onChange"
> & {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function MoneyInput({
  value,
  defaultValue,
  onChange,
  className,
  ...props
}: MoneyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalValue, setInternalValue] = useState(
    String(defaultValue ?? ""),
  );
  const isControlled = value !== undefined;
  const currentValue = isControlled ? String(value ?? "") : internalValue;

  useEffect(() => {
    if (isControlled) return;

    const form = inputRef.current?.form;
    if (!form) return;

    const handleReset = () => setInternalValue(String(defaultValue ?? ""));
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [defaultValue, isControlled]);

  const amount = parseRupiahInput(currentValue);

  return (
    <div>
      <Input
        {...props}
        ref={inputRef}
        className={className}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={currentValue}
        onChange={(event) => {
          if (!isControlled) setInternalValue(event.target.value);
          onChange?.(event);
        }}
      />
      <p
        aria-live="polite"
        className={`mt-1 text-xs ${
          amount > 0 ? "text-text-secondary" : "text-text-muted"
        }`}
      >
        {amount > 0 ? `Pratinjau: ${formatRupiah(amount)}` : "Masukkan nominal"}
      </p>
    </div>
  );
}
