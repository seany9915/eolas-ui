'use client';

/**
 * Radio, RadioGroup, RadioCard & RadioCardGroup primitives (@base-ui/react/radio, @base-ui/react/radio-group).
 *
 * Base UI Documentation: https://base-ui.com/react/components/radio-group
 *
 * TAXONOMY & USAGE:
 * - Use RadioGroup / Radio (or RadioGroupItem) for selecting a single option from a visible list of 2-7 mutually exclusive choices.
 * - Use RadioCardGroup / RadioCard for rich 1-of-N Selectable Cards following DESIGN.md's stretched-link ARIA pattern
 *   (outer container stays non-interactive with :has([data-card-trigger]:focus-visible) ring scoping so nested controls
 *   keep independent focus and semantic content stays intact for assistive tech).
 * - Supports roving tabindex arrow key navigation and full Base UI Field.Root / Fieldset.Root integration.
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   flush primary indicator, and WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets.
 */
import * as React from 'react';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Icon } from './icon';
import { cn, composeClassName } from '@/lib/utils';

export type RadioValue = string | number;

// Accessible Radio Group
export interface RadioGroupProps<Value = string>
  extends Omit<
    BaseRadioGroup.Props<Value>,
    'value' | 'defaultValue' | 'onValueChange' | 'onChange' | 'ref'
  > {
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value, eventDetails: BaseRadioGroup.ChangeEventDetails) => void;
  orientation?: 'horizontal' | 'vertical';
  /** @deprecated Use `aria-label` instead. */
  ariaLabel?: string;
  /** @deprecated Use `aria-labelledby` instead. */
  ariaLabelledBy?: string;
  error?: string;
  ref?: React.Ref<HTMLDivElement>;
  children?: React.ReactNode;
}

function RadioGroupComponent<Value = string>({
  value,
  defaultValue,
  onValueChange,
  disabled,
  readOnly,
  required,
  orientation = 'vertical',
  name,
  form,
  ariaLabel,
  ariaLabelledBy,
  error,
  children,
  className,
  ref,
  ...props
}: RadioGroupProps<Value>): React.JSX.Element {
  const resolvedAriaLabel = props['aria-label'] ?? ariaLabel;
  const resolvedAriaLabelledBy = props['aria-labelledby'] ?? ariaLabelledBy;
  const resolvedAriaInvalid = error ? true : props['aria-invalid'];

  return (
    <BaseRadioGroup<Value>
      ref={ref}
      data-slot="radio-group"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      form={form}
      className={composeClassName(
        cn(
          'flex w-full',
          orientation === 'horizontal' ? 'flex-row flex-wrap gap-4' : 'flex-col gap-1'
        ),
        className
      )}
      {...props}
      {...(resolvedAriaLabel !== undefined ? { 'aria-label': resolvedAriaLabel } : {})}
      {...(resolvedAriaLabelledBy !== undefined ? { 'aria-labelledby': resolvedAriaLabelledBy } : {})}
      {...(resolvedAriaInvalid !== undefined ? { 'aria-invalid': resolvedAriaInvalid } : {})}
    >
      {children}
      {error && (
        <span role="alert" className="flex items-center gap-1 font-sans text-sm font-semibold text-error select-none mt-1.5">
          <Icon name="error" size="sm" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </BaseRadioGroup>
  );
}
RadioGroupComponent.displayName = 'RadioGroup';

// Accessible Radio Item
export interface RadioProps<Value = string>
  extends Omit<BaseRadio.Root.Props<Value>, 'value' | 'ref'> {
  value: Value;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: boolean | string;
  compact?: boolean;
  ref?: React.Ref<HTMLElement>;
}

function RadioComponent<Value = string>({
  label,
  value,
  description,
  disabled,
  readOnly,
  required,
  id,
  error,
  compact = false,
  className,
  inputRef,
  children,
  ref,
  ...props
}: RadioProps<Value>): React.JSX.Element {
  const generatedId = React.useId();
  const radioId = id ?? (label ? generatedId : undefined);
  const descriptionId = label && description && radioId ? `${radioId}-description` : undefined;
  const hasErrorText = typeof error === 'string' && !!error;
  const errorId = label && hasErrorText && radioId ? `${radioId}-error` : undefined;
  const describedBy = [props['aria-describedby'], descriptionId, errorId].filter(Boolean).join(' ') || undefined;
  const resolvedAriaInvalid = error ? true : props['aria-invalid'];
  const isClassNameFn = typeof className === 'function';

  const radioNode = (
    <BaseRadio.Root<Value>
      ref={ref}
      data-slot="radio-group-item"
      {...(radioId !== undefined ? { id: radioId } : {})}
      value={value}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      inputRef={inputRef}
      className={composeClassName(
        cn(
          'relative size-5 rounded-full border bg-surface transition-[background-color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center shrink-0 cursor-pointer select-none after:absolute after:-inset-3 after:content-[\'\']',
          error
            ? 'border-error data-[checked]:border-2 data-[checked]:border-error focus-visible:outline-error'
            : 'border-outline data-[checked]:border-2 data-[checked]:border-primary focus-visible:outline-focus-ring data-[invalid]:border-error data-[invalid]:data-[checked]:border-error data-[invalid]:focus-visible:outline-error',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px]',
          'forced-colors:data-[checked]:border-[Highlight]',
          'data-[readonly]:cursor-default',
          'data-[disabled]:border-outline-variant data-[disabled]:bg-surface-container-high/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60'
        ),
        !label || isClassNameFn ? className : undefined
      )}
      {...props}
      {...(resolvedAriaInvalid !== undefined ? { 'aria-invalid': resolvedAriaInvalid } : {})}
      {...(describedBy !== undefined ? { 'aria-describedby': describedBy } : {})}
    >
      {children ?? (
        <BaseRadio.Indicator
          data-slot="radio-group-indicator"
          keepMounted
          className={cn(
            'size-2.5 rounded-full forced-colors:bg-[Highlight] transition-transform duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none scale-0 data-[checked]:scale-100',
            error ? 'bg-error' : 'bg-primary data-[invalid]:bg-error'
          )}
        />
      )}
    </BaseRadio.Root>
  );

  if (!label) {
    return radioNode;
  }

  return (
    <label
      htmlFor={radioId}
      className={cn(
        'flex items-start gap-3 cursor-pointer group rounded transition-colors motion-reduce:transition-none',
        compact
          ? 'p-1'
          : 'w-full min-h-[44px] py-2 px-3 hover:bg-state-hover',
        'has-[[data-readonly]]:cursor-default',
        'has-[[data-disabled]]:cursor-not-allowed has-[[data-disabled]]:opacity-60 has-[[data-disabled]]:hover:bg-transparent',
        disabled && 'cursor-not-allowed opacity-60 hover:bg-transparent',
        !isClassNameFn ? className : undefined
      )}
    >
      <span className="relative flex items-center justify-center size-6 mt-0.5 shrink-0">
        {radioNode}
      </span>
      <span className="flex flex-col flex-1 min-w-0 break-words">
        <span className="font-sans text-sm font-medium text-on-surface select-none group-has-[[data-disabled]]:text-on-surface-variant">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="font-sans text-sm text-on-surface-variant select-none mt-0.5">
            {description}
          </span>
        )}
        {hasErrorText && (
          <span id={errorId} role="alert" className="flex items-center gap-1 font-sans text-sm font-semibold text-error mt-1 select-none">
            <Icon name="error" size="sm" className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </span>
        )}
      </span>
    </label>
  );
}
RadioComponent.displayName = 'Radio';

export const RadioGroupItem = RadioComponent;

export const RadioGroupRoot = ({
  className,
  ref,
  ...props
}: Omit<React.ComponentPropsWithoutRef<typeof BaseRadioGroup>, 'ref'> & {
  ref?: React.Ref<HTMLDivElement>;
}) => (
  <BaseRadioGroup
    ref={ref}
    data-slot="radio-group"
    className={composeClassName('flex w-full flex-col gap-1', className)}
    {...props}
  />
);
RadioGroupRoot.displayName = 'RadioGroupRoot';

export const RadioRoot = ({
  className,
  error,
  ref,
  ...props
}: Omit<React.ComponentPropsWithoutRef<typeof BaseRadio.Root>, 'ref'> & {
  error?: boolean;
  ref?: React.Ref<HTMLElement>;
}) => (
  <BaseRadio.Root
    ref={ref}
    data-slot="radio-group-item"
    className={composeClassName(
      cn(
        'relative size-5 rounded-full border bg-surface transition-[background-color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center shrink-0 cursor-pointer select-none after:absolute after:-inset-3 after:content-[\'\']',
        error
          ? 'border-error data-[checked]:border-2 data-[checked]:border-error focus-visible:outline-error'
          : 'border-outline data-[checked]:border-2 data-[checked]:border-primary focus-visible:outline-focus-ring data-[invalid]:border-error data-[invalid]:data-[checked]:border-error data-[invalid]:focus-visible:outline-error',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px]',
        'forced-colors:data-[checked]:border-[Highlight]',
        'data-[readonly]:cursor-default',
        'data-[disabled]:border-outline-variant data-[disabled]:bg-surface-container-high/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60'
      ),
      className
    )}
    {...props}
  />
);
RadioRoot.displayName = 'RadioRoot';

export const RadioIndicator = ({
  className,
  ref,
  ...props
}: Omit<React.ComponentPropsWithoutRef<typeof BaseRadio.Indicator>, 'ref'> & {
  ref?: React.Ref<HTMLSpanElement>;
}) => (
  <BaseRadio.Indicator
    ref={ref}
    data-slot="radio-group-indicator"
    keepMounted
    className={composeClassName(
      'size-2.5 rounded-full bg-primary data-[invalid]:bg-error forced-colors:bg-[Highlight] transition-transform duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none scale-0 data-[checked]:scale-100',
      className
    )}
    {...props}
  />
);
RadioIndicator.displayName = 'RadioIndicator';

/* -------------------------------------------------------------------------------------------------
 * RadioCardGroup & RadioCard (DESIGN.md Selectable Card 1-of-N Recipe)
 * -----------------------------------------------------------------------------------------------*/

export type RadioCardColumns = 1 | 2 | 3 | 4 | 'auto';
export type RadioCardSize = 'default' | 'sm';

const RADIO_CARD_GRID_COLUMNS: Record<RadioCardColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 @md:grid-cols-2',
  3: 'grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3',
  4: 'grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4',
  auto: 'grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]',
};

export interface RadioCardGroupProps<Value = string>
  extends Omit<RadioGroupProps<Value>, 'orientation'> {
  /** Container-query responsive grid columns for child RadioCards. Defaults to `1`. */
  columns?: RadioCardColumns;
  /** Optional layout classes for the inner card grid wrapper. */
  gridClassName?: string;
}

export function RadioCardGroup<Value = string>({
  value,
  defaultValue,
  onValueChange,
  disabled,
  readOnly,
  required,
  columns = 1,
  name,
  form,
  ariaLabel,
  ariaLabelledBy,
  error,
  children,
  className,
  gridClassName,
  ref,
  ...props
}: RadioCardGroupProps<Value>): React.JSX.Element {
  const resolvedAriaLabel = props['aria-label'] ?? ariaLabel;
  const resolvedAriaLabelledBy = props['aria-labelledby'] ?? ariaLabelledBy;
  const resolvedAriaInvalid = error ? true : props['aria-invalid'];

  return (
    <BaseRadioGroup<Value>
      ref={ref}
      data-slot="radio-card-group"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      form={form}
      className={composeClassName('@container flex w-full flex-col gap-2', className)}
      {...props}
      {...(resolvedAriaLabel !== undefined ? { 'aria-label': resolvedAriaLabel } : {})}
      {...(resolvedAriaLabelledBy !== undefined ? { 'aria-labelledby': resolvedAriaLabelledBy } : {})}
      {...(resolvedAriaInvalid !== undefined ? { 'aria-invalid': resolvedAriaInvalid } : {})}
    >
      <div
        data-slot="radio-card-grid"
        className={cn('grid gap-3', RADIO_CARD_GRID_COLUMNS[columns], gridClassName)}
      >
        {children}
      </div>
      {error && (
        <span role="alert" className="flex items-center gap-1 font-sans text-sm font-semibold text-error select-none">
          <Icon name="error" size="sm" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </BaseRadioGroup>
  );
}
RadioCardGroup.displayName = 'RadioCardGroup';

export interface RadioCardProps<Value = string>
  extends Omit<BaseRadio.Root.Props<Value>, 'value' | 'title' | 'children' | 'className' | 'ref'> {
  value: Value;
  /** Primary card heading/label bound to the internal radio control via aria-labelledby. */
  title?: React.ReactNode;
  /** Convenience alias for `title`. */
  label?: React.ReactNode;
  /** Semantic element for the card title. Defaults to `'span'` to preserve document heading hierarchy. */
  titleAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div' | 'span';
  /** Supporting text bound to the internal radio control via aria-describedby. */
  description?: React.ReactNode;
  /** Optional leading decorative icon/visual rendered beside the card title. */
  icon?: React.ReactNode;
  /** Optional trailing status badge rendered alongside the title. */
  badge?: React.ReactNode;
  /** Optional auxiliary interactive control elevated above the stretched-link trigger (`relative z-10`). */
  action?: React.ReactNode;
  /** Optional footer row elevated above the stretched-link trigger (`relative z-10`). */
  footer?: React.ReactNode;
  /** Placement of the visual radio indicator inside the card header. Defaults to `'start'`. */
  indicatorPosition?: 'start' | 'end';
  /** Card padding density matching `<Card size="..." />`. */
  size?: RadioCardSize;
  /** Highlights invalid state on the card perimeter and shows an inline alert message if a string is provided. */
  error?: boolean | string;
  /** Layout classes applied to the outer card container. */
  className?: string;
  /** Optional classes applied to the internal radio trigger circle. */
  triggerClassName?: BaseRadio.Root.Props<Value>['className'];
  /** Optional ref attached to the outer card container element. */
  cardRef?: React.Ref<HTMLDivElement>;
  /** Ref forwarded to the internal `<BaseRadio.Root>` trigger control. */
  ref?: React.Ref<HTMLElement>;
  /** Custom body content rendered inside the card below the header. */
  children?: React.ReactNode;
}

export function RadioCard<Value = string>({
  value,
  title,
  label,
  titleAs: TitleTag = 'span',
  description,
  icon,
  badge,
  action,
  footer,
  indicatorPosition = 'start',
  size = 'default',
  disabled,
  readOnly,
  required,
  id,
  error,
  className,
  triggerClassName,
  inputRef,
  cardRef,
  ref,
  children,
  ...props
}: RadioCardProps<Value>): React.JSX.Element {
  const generatedId = React.useId();
  const radioId = id || generatedId;
  const resolvedTitle = title ?? label;
  const titleId = resolvedTitle ? `${radioId}-title` : undefined;
  const descriptionId = description ? `${radioId}-description` : undefined;
  const hasErrorText = typeof error === 'string' && !!error;
  const errorId = hasErrorText ? `${radioId}-error` : undefined;
  const labelledBy = props['aria-labelledby'] ?? titleId;
  const describedBy =
    [props['aria-describedby'], descriptionId, errorId].filter(Boolean).join(' ') || undefined;
  const resolvedAriaInvalid = error ? true : props['aria-invalid'];

  const radioTrigger = (
    <span className="static flex items-center justify-center size-6 mt-0.5 shrink-0">
      <BaseRadio.Root<Value>
        ref={ref}
        data-slot="radio-card-trigger"
        data-card-trigger=""
        id={radioId}
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        inputRef={inputRef}
        className={composeClassName(
          cn(
            'static size-5 rounded-full border bg-surface transition-[background-color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center shrink-0 cursor-pointer select-none focus-visible:outline-none',
            "after:absolute after:inset-0 after:z-0 after:rounded-[1rem] after:content-['']",
            error
              ? 'border-error data-[checked]:border-2 data-[checked]:border-error'
              : 'border-outline data-[checked]:border-2 data-[checked]:border-primary data-[invalid]:border-error data-[invalid]:data-[checked]:border-error',
            'forced-colors:data-[checked]:border-[Highlight]',
            'data-[readonly]:cursor-default',
            'data-[disabled]:border-outline-variant data-[disabled]:bg-surface-container-high/50 data-[disabled]:cursor-not-allowed'
          ),
          triggerClassName
        )}
        {...props}
        {...(labelledBy !== undefined ? { 'aria-labelledby': labelledBy } : {})}
        {...(describedBy !== undefined ? { 'aria-describedby': describedBy } : {})}
        {...(resolvedAriaInvalid !== undefined ? { 'aria-invalid': resolvedAriaInvalid } : {})}
      >
        <BaseRadio.Indicator
          data-slot="radio-group-indicator"
          keepMounted
          className={cn(
            'size-2.5 rounded-full forced-colors:bg-[Highlight] transition-transform duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none scale-0 data-[checked]:scale-100',
            error ? 'bg-error' : 'bg-primary data-[invalid]:bg-error'
          )}
        />
      </BaseRadio.Root>
    </span>
  );

  return (
    <div
      ref={cardRef}
      data-slot="radio-card"
      data-size={size}
      data-invalid={error ? 'true' : undefined}
      className={cn(
        'group/radio-card relative flex flex-col gap-3 rounded-[1rem] cursor-pointer select-none touch-manipulation',
        'transition-[box-shadow,border-color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none',
        size === 'sm' ? 'p-4' : 'p-[var(--density-card-padding,1.5rem)]',
        error
          ? cn(
              'bg-surface border-2 border-error text-on-surface shadow-card hover:shadow-ambient-hover forced-colors:border-[CanvasText]',
              'has-[[data-card-trigger][data-checked]]:bg-error-container has-[[data-card-trigger][data-checked]]:border-error has-[[data-card-trigger][data-checked]]:shadow-card',
              'has-[[data-card-trigger]:focus-visible]:outline-2 has-[[data-card-trigger]:focus-visible]:outline-offset-2 has-[[data-card-trigger]:focus-visible]:outline-error'
            )
          : cn(
              'bg-surface border-2 border-transparent text-on-surface shadow-card hover:shadow-ambient-hover hover:border-outline-variant/50 forced-colors:border-[CanvasText]',
              'has-[[data-card-trigger][data-checked]]:bg-primary-container has-[[data-card-trigger][data-checked]]:border-primary has-[[data-card-trigger][data-checked]]:shadow-card',
              'has-[[data-card-trigger]:focus-visible]:outline-2 has-[[data-card-trigger]:focus-visible]:outline-offset-2 has-[[data-card-trigger]:focus-visible]:outline-focus-ring',
              'has-[[data-card-trigger][data-invalid]]:border-error has-[[data-card-trigger][data-invalid][data-checked]]:bg-error-container has-[[data-card-trigger][data-invalid][data-checked]]:border-error has-[[data-card-trigger][data-invalid]:focus-visible]:outline-error'
            ),
        'has-[[data-card-trigger][data-checked]]:forced-colors:border-[Highlight]',
        'has-[[data-card-trigger][data-readonly]]:cursor-default',
        'has-[[data-card-trigger][data-disabled]]:cursor-not-allowed has-[[data-card-trigger][data-disabled]]:opacity-60 has-[[data-card-trigger][data-disabled]]:hover:shadow-card',
        !error && 'has-[[data-card-trigger][data-disabled]]:hover:border-transparent',
        disabled && 'cursor-not-allowed opacity-60 hover:shadow-card',
        disabled && !error && 'hover:border-transparent',
        className
      )}
    >
      <div data-slot="radio-card-header" className="static flex items-start gap-3">
        {indicatorPosition === 'start' && radioTrigger}
        {icon && (
          <span
            data-slot="radio-card-icon"
            className="static flex items-center justify-center shrink-0 text-primary mt-0.5 group-has-[[data-card-trigger][data-disabled]]/radio-card:text-on-surface-variant"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <div className="static flex flex-col flex-1 min-w-0 gap-1 break-words">
          {(resolvedTitle || badge) && (
            <div className="static flex flex-wrap items-center gap-2">
              {resolvedTitle && (
                <TitleTag
                  id={titleId}
                  data-slot="radio-card-title"
                  className="font-heading text-base font-semibold leading-snug text-on-surface group-has-[[data-card-trigger][data-disabled]]/radio-card:text-on-surface-variant"
                >
                  {resolvedTitle}
                </TitleTag>
              )}
              {badge && (
                <span data-slot="radio-card-badge" className="static inline-flex items-center shrink-0">
                  {badge}
                </span>
              )}
            </div>
          )}
          {description && (
            <p
              id={descriptionId}
              data-slot="radio-card-description"
              className="font-sans text-base leading-relaxed text-on-surface-variant text-pretty"
            >
              {description}
            </p>
          )}
        </div>
        {action && (
          <div data-slot="radio-card-action" className="relative z-10 shrink-0">
            {action}
          </div>
        )}
        {indicatorPosition === 'end' && radioTrigger}
      </div>

      {children && (
        <div data-slot="radio-card-content" className="static text-base text-on-surface-variant">
          {children}
        </div>
      )}

      {hasErrorText && (
        <span
          id={errorId}
          role="alert"
          className="flex items-center gap-1 font-sans text-sm font-semibold text-error select-none"
        >
          <Icon name="error" size="sm" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}

      {footer && (
        <div
          data-slot="radio-card-footer"
          className="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-1"
        >
          {footer}
        </div>
      )}
    </div>
  );
}
RadioCard.displayName = 'RadioCard';

// Compound export mapping Base UI primitives
export const RadioGroup = Object.assign(RadioGroupComponent, {
  Root: RadioGroupRoot,
  Item: RadioComponent,
  Card: RadioCard,
  CardGroup: RadioCardGroup,
});

export const Radio = Object.assign(RadioComponent, {
  Root: RadioRoot,
  Indicator: RadioIndicator,
  Card: RadioCard,
  CardGroup: RadioCardGroup,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseRadio, BaseRadioGroup };

export default Radio;
