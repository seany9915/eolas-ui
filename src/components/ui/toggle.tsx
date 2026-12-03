'use client';

/**
 * Toggle primitive (@base-ui/react/toggle).
 *
 * Base UI Documentation: https://base-ui.com/react/components/toggle
 *
 * TAXONOMY & USAGE:
 * - Use Toggle for standalone two-state buttons (e.g. Star, Bookmark, Pin, Mute) using `aria-pressed`.
 * - For groups of mutually exclusive or multi-select toggles, use ToggleGroup instead.
 * - For form on/off switches that submit form values, use Switch instead.
 * - Follows DESIGN.md Tier B interactive controls: floating 2px focus ring,
 *   2px `outline` resting border -> 2px `primary` border + `primary-container` pressed state,
 *   zero box-shadow, and WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets.
 */
import * as React from 'react';
import { Toggle as BaseToggle } from '@base-ui/react/toggle';
import { cn, resolveNativeButton } from '@/lib/utils';

export type ToggleVariant = 'default' | 'outline' | 'ghost' | 'subtle';
export type ToggleSize = 'sm' | 'md' | 'lg';

export interface ToggleProps<Value extends string = string>
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseToggle>, 'value' | 'onPressedChange'> {
  value?: Value;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, eventDetails: BaseToggle.ChangeEventDetails) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  ariaLabel?: string;
  'aria-label'?: string;
  children?: React.ReactNode;
}

const variantStyles: Record<ToggleVariant, string> = {
  default: cn(
    'bg-surface border-2 border-outline text-on-surface hover:bg-state-hover',
    'data-[pressed]:bg-primary-container data-[pressed]:text-on-primary-container data-[pressed]:border-primary data-[pressed]:hover:bg-primary-container data-[pressed]:hover:brightness-95'
  ),
  outline: cn(
    'bg-transparent border-2 border-outline text-on-surface hover:bg-state-hover',
    'data-[pressed]:bg-primary-container data-[pressed]:text-on-primary-container data-[pressed]:border-primary data-[pressed]:hover:bg-primary-container data-[pressed]:hover:brightness-95'
  ),
  ghost: cn(
    'bg-transparent border-2 border-transparent text-on-surface hover:bg-state-hover',
    'data-[pressed]:bg-primary-container data-[pressed]:text-on-primary-container data-[pressed]:border-primary data-[pressed]:hover:bg-primary-container data-[pressed]:hover:brightness-95'
  ),
  subtle: cn(
    'bg-surface border-2 border-outline-variant text-on-surface hover:bg-state-hover hover:border-outline',
    'data-[pressed]:bg-surface-container-high data-[pressed]:text-on-surface data-[pressed]:border-outline data-[pressed]:hover:bg-surface-container-high'
  ),
};

const sizeStyles: Record<ToggleSize, string> = {
  sm: 'min-h-11 px-3.5 py-2 min-w-[44px] text-xs gap-1.5 rounded',
  md: 'min-h-12 px-4.5 py-2.5 min-w-[48px] text-sm gap-2 rounded',
  lg: 'min-h-14 px-6 py-3 min-w-[56px] text-base gap-2.5 rounded',
};

function ToggleComponentInner<Value extends string = string>(
  {
    pressed,
    defaultPressed,
    onPressedChange,
    variant = 'default',
    size = 'md',
    ariaLabel,
    'aria-label': ariaLabelProp,
    children,
    disabled = false,
    render,
    nativeButton,
    className,
    value,
    ...props
  }: ToggleProps<Value>,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
  const label = ariaLabel ?? ariaLabelProp;

  return (
    <BaseToggle
      ref={ref}
      data-slot="toggle"
      value={value}
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={onPressedChange}
      aria-label={label}
      disabled={disabled}
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      className={(state) =>
        cn(
          'inline-flex items-center justify-center shrink-0 whitespace-nowrap font-label font-semibold cursor-pointer select-none',
          'transition-[color,background-color,border-color,transform] duration-[var(--duration-quick)] ease-[var(--ease-standard)]',
          'active:scale-[var(--scale-small)] motion-reduce:transform-none motion-reduce:transition-none',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary focus-visible:z-10',
          'forced-colors:data-[pressed]:border-[Highlight] forced-colors:data-[pressed]:bg-[Highlight] forced-colors:data-[pressed]:text-[HighlightText]',
          'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          typeof className === 'function' ? className(state) : className
        )
      }
      {...props}
    >
      {children}
    </BaseToggle>
  );
}

const ToggleComponent = React.forwardRef(ToggleComponentInner) as (<
  Value extends string = string,
>(
  props: ToggleProps<Value> & React.RefAttributes<HTMLButtonElement>
) => React.ReactNode) & { displayName?: string };
ToggleComponent.displayName = 'Toggle';

// Compound export mapping Base UI primitives
export const Toggle = Object.assign(ToggleComponent, {
  Root: BaseToggle,
});

export { BaseToggle };
export const ToggleRoot = BaseToggle;
export const TogglePrimitive = BaseToggle;
export default Toggle;
