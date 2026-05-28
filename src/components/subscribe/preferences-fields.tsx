"use client";

import { cn } from "@/lib/utils";
import {
  FREQUENCY_LABELS,
  FREQUENCY_VALUES,
  PRESET_CATEGORIES,
  type SubscriberFrequency,
  type SubscriberPreferences,
} from "@/lib/preferences";

type PreferencesFieldsProps = {
  value: SubscriberPreferences;
  onChange: (next: SubscriberPreferences) => void;
  disabled?: boolean;
  variant?: "default" | "dark";
};

export function PreferencesFields({
  value,
  onChange,
  disabled,
  variant = "default",
}: PreferencesFieldsProps) {
  const isDark = variant === "dark";

  function toggleCategory(category: string) {
    const next = value.categories.includes(category)
      ? value.categories.filter((c) => c !== category)
      : [...value.categories, category];
    onChange({ ...value, categories: next });
  }

  function setFrequency(frequency: SubscriberFrequency) {
    onChange({ ...value, frequency });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span
          className={cn(
            "text-xs font-medium tracking-wide uppercase",
            isDark ? "text-neutral-400" : "text-muted-foreground",
          )}
        >
          관심 카테고리 (선택 안 하면 전체 발송)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_CATEGORIES.map((category) => {
            const active = value.categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                disabled={disabled}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-[#0066FF] bg-[#0066FF] text-white"
                    : isDark
                      ? "border-neutral-600 bg-neutral-800 text-neutral-200 hover:bg-neutral-700"
                      : "border-input bg-background text-foreground hover:bg-muted",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span
          className={cn(
            "text-xs font-medium tracking-wide uppercase",
            isDark ? "text-neutral-400" : "text-muted-foreground",
          )}
        >
          수신 빈도
        </span>
        <div className="flex flex-wrap gap-1.5">
          {FREQUENCY_VALUES.map((frequency) => {
            const active = value.frequency === frequency;
            return (
              <button
                key={frequency}
                type="button"
                onClick={() => setFrequency(frequency)}
                disabled={disabled}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-[#0066FF] bg-[#0066FF] text-white"
                    : isDark
                      ? "border-neutral-600 bg-neutral-800 text-neutral-200 hover:bg-neutral-700"
                      : "border-input bg-background text-foreground hover:bg-muted",
                )}
              >
                {FREQUENCY_LABELS[frequency]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
