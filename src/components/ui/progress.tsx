'use client';

/**
 * Progress primitive (@base-ui/react/progress).
 *
 * Base UI Documentation: https://base-ui.com/react/components/progress
 *
 * TAXONOMY & USAGE:
 * - Displays the completion status of a task or process.
 * - Supports determinate values as well as indeterminate loading state (value=null/undefined).
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, semantic tokens, and motion restraint.
 */
import * as React from 'react';
import { Progress as BaseProgress } from '@base-ui/react/progress';
import { cn, composeClassName } from '@/lib/utils';

export interface ProgressProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseProgress.Root>, 'value'> {
  value?: number | null;
  max?: number;
  min?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  trackClassName?: string;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  'aria-valuetext'?: string;
  getAriaValueText?: (formattedValue: string | null, value: number | null) => string;
  children?: React.ReactNode;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3',
};

const ProgressComponent = (
    {
      value,
      max = 100,
      min = 0,
      label,
      showValue,
      size = 'md',
      trackClassName,
      format,
      locale,
      'aria-valuetext': ariaValueText,
      getAriaValueText,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      children,
      className,
      ref,
      ...props
    }: ProgressProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const isIndeterminate =
      value === null || value === undefined || !Number.isFinite(value);
    const resolvedValue = isIndeterminate ? null : value;

    // Composable compound usage
    if (children) {
      return (
        <BaseProgress.Root
          ref={ref}
          data-slot="progress"
          value={resolvedValue}
          max={max}
          min={min}
          format={format}
          locale={locale}
          {...(ariaValueText !== undefined ? { 'aria-valuetext': ariaValueText } : {})}
          getAriaValueText={getAriaValueText}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={composeClassName('flex flex-col gap-1.5 w-full', className)}
          {...props}
        >
          {children}
        </BaseProgress.Root>
      );
    }

    const range = max - min;
    const percentage =
      isIndeterminate || range <= 0
        ? 0
        : Math.min(100, Math.max(0, ((value - min) / range) * 100));
    const shouldShowValue = showValue !== undefined ? showValue : label !== undefined;
    const hasHeader = Boolean(label || (shouldShowValue && !isIndeterminate));
    const resolvedAriaLabel = ariaLabel ?? (!label && !ariaLabelledBy ? 'Progress' : undefined);

    return (
      <BaseProgress.Root
        ref={ref}
        data-slot="progress"
        value={resolvedValue}
        max={max}
        min={min}
        format={format}
        locale={locale}
        {...(ariaValueText !== undefined ? { 'aria-valuetext': ariaValueText } : {})}
        getAriaValueText={getAriaValueText}
        aria-label={resolvedAriaLabel}
        aria-labelledby={ariaLabelledBy}
        className={composeClassName('flex flex-col gap-1.5 w-full', className)}
        {...props}
      >
        {hasHeader && (
          <div className="flex justify-between items-center font-label text-sm font-semibold text-on-surface">
            {label && <BaseProgress.Label data-slot="progress-label">{label}</BaseProgress.Label>}
            {shouldShowValue && !isIndeterminate && (
              <BaseProgress.Value data-slot="progress-value" className="font-mono text-sm font-bold text-on-surface tabular-nums">
                {(formattedValue) => formattedValue || `${Math.round(percentage)}%`}
              </BaseProgress.Value>
            )}
          </div>
        )}
        <BaseProgress.Track
          data-slot="progress-track"
          className={cn(
            'relative w-full rounded-full bg-surface-container-high overflow-hidden border border-outline-variant/30 forced-colors:border-[CanvasText]',
            sizeClasses[size],
            trackClassName
          )}
        >
          <BaseProgress.Indicator
            data-slot="progress-indicator"
            className={cn(
              'h-full bg-primary forced-colors:bg-[Highlight] transition-[width] duration-[var(--duration-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none',
              'data-[indeterminate]:w-full motion-safe:data-[indeterminate]:animate-pulse'
            )}
          />
        </BaseProgress.Track>
      </BaseProgress.Root>
    );
  };
ProgressComponent.displayName = 'Progress';

export const ProgressRoot = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseProgress.Root> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseProgress.Root
    ref={ref}
    data-slot="progress"
    className={composeClassName('flex flex-col gap-1.5 w-full', className)}
    {...props}
  />
);
ProgressRoot.displayName = 'ProgressRoot';

export const ProgressLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseProgress.Label> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseProgress.Label
    ref={ref}
    data-slot="progress-label"
    className={composeClassName('font-label text-sm font-semibold text-on-surface', className)}
    {...props}
  />
);
ProgressLabel.displayName = 'ProgressLabel';

export const ProgressValue = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseProgress.Value> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseProgress.Value
    ref={ref}
    data-slot="progress-value"
    className={composeClassName('font-mono text-sm font-bold text-on-surface tabular-nums', className)}
    {...props}
  />
);
ProgressValue.displayName = 'ProgressValue';

export const ProgressTrack = ({ className, size = 'md', ref, ...props }: (React.ComponentPropsWithoutRef<typeof BaseProgress.Track> & { size?: 'sm' | 'md' | 'lg' }) & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseProgress.Track
    ref={ref}
    data-slot="progress-track"
    className={composeClassName(
      cn(
        'relative w-full rounded-full bg-surface-container-high overflow-hidden border border-outline-variant/30 forced-colors:border-[CanvasText]',
        sizeClasses[size]
      ),
      className
    )}
    {...props}
  />
);
ProgressTrack.displayName = 'ProgressTrack';

export const ProgressIndicator = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseProgress.Indicator> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseProgress.Indicator
    ref={ref}
    data-slot="progress-indicator"
    className={composeClassName(
      'h-full bg-primary forced-colors:bg-[Highlight] transition-[width] duration-[var(--duration-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[indeterminate]:w-full motion-safe:data-[indeterminate]:animate-pulse',
      className
    )}
    {...props}
  />
);
ProgressIndicator.displayName = 'ProgressIndicator';

// Compound export mapping Base UI primitives
export const Progress = Object.assign(ProgressComponent, {
  Root: ProgressRoot,
  Track: ProgressTrack,
  Indicator: ProgressIndicator,
  Label: ProgressLabel,
  Value: ProgressValue,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseProgress };

export default Progress;
