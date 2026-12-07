'use client';

/**
 * CheckboxGroup primitive (@base-ui/react/checkbox-group).
 *
 * Base UI Documentation: https://base-ui.com/react/components/checkbox-group
 *
 * TAXONOMY & USAGE:
 * - Provides shared state and keyboard management for a list of related checkboxes.
 * - Supports `allValues` for parent indeterminate checkbox synchronization.
 * - Supports both declarative `options` array and composable `children`.
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   and WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets.
 */
import * as React from 'react';
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import { Checkbox } from './checkbox';
import { Icon } from './icon';
import { cn, composeClassName } from '@/lib/utils';

export interface CheckboxGroupOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof BaseCheckboxGroup>,
    'onChange'
  > {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  orientation?: 'vertical' | 'horizontal';
  options?: CheckboxGroupOption[];
  children?: React.ReactNode;
}

const CheckboxGroupComponent = (
    {
      label,
      description,
      error,
      orientation = 'vertical',
      options,
      value,
      defaultValue,
      allValues,
      onValueChange,
      disabled = false,
      children,
      className,
      ref,
      ...props
    }: CheckboxGroupProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const generatedId = React.useId();
    const labelId = label ? `${generatedId}-label` : undefined;
    const descId = description ? `${generatedId}-desc` : undefined;
    const errorId = error ? `${generatedId}-error` : undefined;
    const describedBy =
      [props['aria-describedby'], descId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <BaseCheckboxGroup
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        allValues={allValues}
        onValueChange={onValueChange}
        disabled={disabled}
        aria-labelledby={labelId}
        className={composeClassName('w-full', className)}
        {...props}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy}
      >
        {(label || description) && (
          <div className="flex flex-col gap-0.5 mb-2.5">
            {label && (
              <span id={labelId} className="font-label text-sm font-bold text-on-surface block">
                {label}
              </span>
            )}
            {description && (
              <span id={descId} className="font-sans text-sm text-on-surface-variant block">
                {description}
              </span>
            )}
          </div>
        )}
        <div
          className={cn(
            'flex',
            orientation === 'horizontal' ? 'flex-row flex-wrap gap-4' : 'flex-col gap-1'
          )}
        >
          {children
            ? children
            : options?.map((opt) => (
                <Checkbox
                  key={opt.value}
                  value={opt.value}
                  label={opt.label}
                  description={opt.description}
                  disabled={disabled || opt.disabled}
                />
              ))}
        </div>
        {error && (
          <span
            id={errorId}
            className="flex items-center gap-1 font-sans text-sm font-semibold text-error select-none mt-1.5"
          >
            <Icon name="error" size="sm" className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </span>
        )}
      </BaseCheckboxGroup>
    );
  };
CheckboxGroupComponent.displayName = 'CheckboxGroup';

// Compound export mapping Base UI primitives
export const CheckboxGroup = Object.assign(CheckboxGroupComponent, {
  Root: BaseCheckboxGroup,
  Checkbox: Checkbox,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseCheckboxGroup };
export const CheckboxGroupRoot = BaseCheckboxGroup;
export default CheckboxGroup;
