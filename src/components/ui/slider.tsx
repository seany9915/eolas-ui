'use client';

/**
 * Slider primitive (@base-ui/react/slider).
 *
 * Base UI Documentation: https://base-ui.com/react/components/slider
 *
 * TAXONOMY & USAGE:
 * - Allows users to make selections from a range of values along a horizontal or vertical track.
 * - Supports single-value or multi-thumb range selections with collision behaviors ('push', 'swap', 'none').
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   WCAG 2.2 SC 2.5.8 compliant touch targets, and motion restraint.
 */
import * as React from 'react';
import { Slider as BaseSlider } from '@base-ui/react/slider';
import { composeClassName } from '@/lib/utils';

export interface SliderProps<Value extends number | readonly number[] = number | readonly number[]>
  extends Omit<
    BaseSlider.Root.Props<Value>,
    'value' | 'defaultValue' | 'onValueChange' | 'onValueCommitted'
  > {
  label?: React.ReactNode;
  description?: React.ReactNode;
  showValue?: boolean;
  formatValue?: (formattedValues: readonly string[], values: readonly number[]) => React.ReactNode;
  getAriaValueText?: BaseSlider.Thumb.Props['getAriaValueText'];
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (
    value: Value extends number ? number : Value,
    eventDetails: BaseSlider.Root.ChangeEventDetails
  ) => void;
  onValueCommitted?: (
    value: Value extends number ? number : Value,
    eventDetails: BaseSlider.Root.CommitEventDetails
  ) => void;
}

const SLIDER_ROOT_BASE_CLASS =
  'flex flex-col gap-2 w-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40';

function SliderComponent<Value extends number | readonly number[] = number | readonly number[]>(
  {
    label,
    description,
    showValue,
    formatValue,
    getAriaValueText,
    value,
    defaultValue,
    onValueChange,
    onValueCommitted,
    min = 0,
    max = 100,
    step = 1,
    minStepsBetweenValues,
    thumbCollisionBehavior,
    format,
    locale,
    orientation = 'horizontal',
    name,
    disabled,
    children,
    className,
    id,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ref,
    ...props
  }: SliderProps<Value> & { ref?: React.Ref<HTMLDivElement> }
) {
  const generatedId = React.useId();
  const sliderId = id || `slider-${generatedId}`;
  const descriptionId = description ? `${sliderId}-description` : undefined;
  const combinedDescribedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(' ') || undefined;
  const rangeValues = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : null;
  const isRange = rangeValues !== null;
  const thumbCount = rangeValues ? rangeValues.length : 1;
  const effectiveDefaultValue = value === undefined ? defaultValue : undefined;
  const effectiveMinSteps = minStepsBetweenValues ?? (isRange ? 1 : 0);
  const effectiveCollision = thumbCollisionBehavior ?? (isRange ? 'none' : 'push');
  const labelText = typeof label === 'string' && label.trim() ? label.trim() : undefined;
  const resolvedRangeLabel = labelText ?? ariaLabel;
  const rootClassName = composeClassName(SLIDER_ROOT_BASE_CLASS, className);
  const hasLabel = label !== undefined && label !== null && label !== false;
  const shouldShowValue = showValue ?? false;
  const shouldShowHeader = hasLabel || shouldShowValue;

  // Composable compound usage
  if (children) {
    return (
      <BaseSlider.Root<Value>
        ref={ref}
        id={id}
        data-slot="slider"
        value={value}
        defaultValue={effectiveDefaultValue}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
        min={min}
        max={max}
        step={step}
        minStepsBetweenValues={minStepsBetweenValues}
        thumbCollisionBehavior={thumbCollisionBehavior}
        format={format}
        locale={locale}
        orientation={orientation}
        name={name}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className={rootClassName}
        {...props}
      >
        {children}
      </BaseSlider.Root>
    );
  }

  return (
    <BaseSlider.Root<Value>
      ref={ref}
      id={sliderId}
      data-slot="slider"
      value={value}
      defaultValue={effectiveDefaultValue}
      onValueChange={onValueChange}
      onValueCommitted={onValueCommitted}
      min={min}
      max={max}
      step={step}
      minStepsBetweenValues={effectiveMinSteps}
      thumbCollisionBehavior={effectiveCollision}
      format={format}
      locale={locale}
      orientation={orientation}
      name={name}
      disabled={disabled}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={combinedDescribedBy}
      className={rootClassName}
      {...props}
    >
      {shouldShowHeader && (
        <div className="flex justify-between items-center font-label text-sm font-semibold text-on-surface inverted:text-on-neutral">
          {hasLabel && <BaseSlider.Label>{label}</BaseSlider.Label>}
          {shouldShowValue && (
            <BaseSlider.Value className="text-on-surface-variant inverted:text-on-neutral/80 font-mono text-sm font-medium tabular-nums ms-auto">
              {formatValue ??
                ((formattedValues, values) =>
                  formattedValues.length > 0
                    ? formattedValues.join(' – ')
                    : values.join(' – '))}
            </BaseSlider.Value>
          )}
        </div>
      )}

      {description && (
        <span id={descriptionId} className="font-sans text-sm text-on-surface-variant inverted:text-on-neutral/80">
          {description}
        </span>
      )}

      <BaseSlider.Control data-slot="slider-control" className="relative flex items-center w-full h-11 touch-none select-none cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[orientation=vertical]:justify-center data-[orientation=vertical]:w-11 data-[orientation=vertical]:h-full">
        <BaseSlider.Track data-slot="slider-track" className="relative h-2 w-full rounded-full bg-surface-container-high border border-outline inverted:border-on-neutral/40 data-[invalid]:border-error forced-colors:border-[CanvasText] data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2">
          <BaseSlider.Indicator data-slot="slider-range" className="rounded-full bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
          {isRange ? (
            Array.from({ length: thumbCount }, (_, thumbIndex) => (
              <BaseSlider.Thumb
                key={thumbIndex}
                data-slot="slider-thumb"
                index={thumbIndex}
                getAriaValueText={getAriaValueText}
                aria-label={
                  thumbCount === 2
                    ? thumbIndex === 0
                      ? resolvedRangeLabel
                        ? `${resolvedRangeLabel} minimum`
                        : 'Minimum value'
                      : resolvedRangeLabel
                        ? `${resolvedRangeLabel} maximum`
                        : 'Maximum value'
                    : resolvedRangeLabel
                      ? `${resolvedRangeLabel} thumb ${thumbIndex + 1}`
                      : `Slider value ${thumbIndex + 1}`
                }
                className="relative block size-5 rounded-full border-2 border-on-primary bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] forced-colors:border-[HighlightText] hover:brightness-95 transition-[filter,transform,box-shadow] duration-[var(--duration-micro)] ease-[var(--ease-standard)] active:scale-110 data-[dragging]:scale-110 data-[dragging]:ring-4 data-[dragging]:ring-primary/20 inverted:data-[dragging]:ring-on-neutral/25 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring cursor-pointer after:absolute after:-inset-3 after:content-[''] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
              />
            ))
          ) : (
            <BaseSlider.Thumb
              data-slot="slider-thumb"
              getAriaValueText={getAriaValueText}
              aria-label={!hasLabel && !ariaLabelledBy ? (ariaLabel ?? 'Slider value') : undefined}
              className="relative block size-5 rounded-full border-2 border-on-primary bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] forced-colors:border-[HighlightText] hover:brightness-95 transition-[filter,transform,box-shadow] duration-[var(--duration-micro)] ease-[var(--ease-standard)] active:scale-110 data-[dragging]:scale-110 data-[dragging]:ring-4 data-[dragging]:ring-primary/20 inverted:data-[dragging]:ring-on-neutral/25 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring cursor-pointer after:absolute after:-inset-3 after:content-[''] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
            />
          )}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

SliderComponent.displayName = 'Slider';

export function SliderRoot<Value extends number | readonly number[] = number | readonly number[]>(
  { className, ref, ...props }: BaseSlider.Root.Props<Value> & { ref?: React.Ref<HTMLDivElement> }
): React.JSX.Element {
  return (
    <BaseSlider.Root<Value>
      ref={ref}
      data-slot="slider"
      className={composeClassName(SLIDER_ROOT_BASE_CLASS, className)}
      {...props}
    />
  );
}

SliderRoot.displayName = 'SliderRoot';

export const SliderLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Label> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseSlider.Label
    ref={ref}
    data-slot="slider-label"
    className={composeClassName('font-label text-sm font-semibold text-on-surface inverted:text-on-neutral', className)}
    {...props}
  />
);
SliderLabel.displayName = 'SliderLabel';

export const SliderValue = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Value> & { ref?: React.Ref<HTMLOutputElement> }) => (
  <BaseSlider.Value
    ref={ref}
    data-slot="slider-value"
    className={composeClassName('text-on-surface-variant inverted:text-on-neutral/80 font-mono text-sm font-medium tabular-nums', className)}
    {...props}
  />
);
SliderValue.displayName = 'SliderValue';

export const SliderControl = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Control> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseSlider.Control
    ref={ref}
    data-slot="slider-control"
    className={composeClassName(
      'relative flex items-center w-full h-11 touch-none select-none cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[orientation=vertical]:justify-center data-[orientation=vertical]:w-11 data-[orientation=vertical]:h-full',
      className
    )}
    {...props}
  />
);
SliderControl.displayName = 'SliderControl';

export const SliderTrack = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Track> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseSlider.Track
    ref={ref}
    data-slot="slider-track"
    className={composeClassName(
      'relative h-2 w-full rounded-full bg-surface-container-high border border-outline inverted:border-on-neutral/40 data-[invalid]:border-error forced-colors:border-[CanvasText] data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2',
      className
    )}
    {...props}
  />
);
SliderTrack.displayName = 'SliderTrack';

export const SliderIndicator = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Indicator> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseSlider.Indicator
    ref={ref}
    data-slot="slider-range"
    className={composeClassName(
      'rounded-full bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full',
      className
    )}
    {...props}
  />
);
SliderIndicator.displayName = 'SliderIndicator';

export const SliderThumb = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseSlider.Thumb> & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseSlider.Thumb
    ref={ref}
    data-slot="slider-thumb"
    className={composeClassName(
      "relative block size-5 rounded-full border-2 border-on-primary bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] forced-colors:border-[HighlightText] hover:brightness-95 transition-[filter,transform,box-shadow] duration-[var(--duration-micro)] ease-[var(--ease-standard)] active:scale-110 data-[dragging]:scale-110 data-[dragging]:ring-4 data-[dragging]:ring-primary/20 inverted:data-[dragging]:ring-on-neutral/25 motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring cursor-pointer after:absolute after:-inset-3 after:content-[''] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
      className
    )}
    {...props}
  />
);
SliderThumb.displayName = 'SliderThumb';

// Compound export mapping Base UI primitives
export const Slider = Object.assign(SliderComponent, {
  Root: SliderRoot,
  Label: SliderLabel,
  Value: SliderValue,
  Control: SliderControl,
  Track: SliderTrack,
  Indicator: SliderIndicator,
  Thumb: SliderThumb,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseSlider };

export default Slider;
