'use client';

/**
 * ToggleGroup primitive (@base-ui/react/toggle-group).
 *
 * Base UI Documentation: https://base-ui.com/react/components/toggle-group
 *
 * TAXONOMY & USAGE:
 * - Use ToggleGroup for mutually exclusive or multi-select option switches (e.g. text align, view mode grid/list, filter tags)
 *   where selection updates state/data in-place without switching or hiding full views or panels.
 * - Do NOT use ToggleGroup for switching tabs/panels (use Tabs instead, role="tablist").
 * - Do NOT use ToggleGroup for persistent command action bars (use Toolbar instead, role="toolbar").
 * - Inner items use `rounded-sm` (0.25rem / 4px) and outer container uses `rounded` (0.5rem / 8px) per concentric radius law ($R_{outer} = R_{inner} + padding = 4px + 4px = 8px$).
 * - Outer track uses `bg-surface-container-high` with `border-outline-variant`. Pressed items adapt by mode:
 *   single-select uses `bg-surface text-on-surface border-outline`, multi-select uses `bg-primary-container text-on-primary-container border-primary`.
 * - Enforces WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets on interactive items.
 */
import * as React from 'react';
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group';
import { Toggle as BaseToggle } from '@base-ui/react/toggle';
import { cn, resolveNativeButton } from '@/lib/utils';
import { useHorizontalScrollFade } from '@/lib/use-horizontal-scroll-fade';
import { Icon } from './icon';

/**
 * @deprecated `'outline'` and `'segmented'` are deprecated aliases of `'default'`.
 * ToggleGroup now uses one unified container shell and adapts pressed styling automatically from single vs. multiple selection mode.
 */
export type ToggleGroupVariant = 'default' | 'outline' | 'segmented';
export type ToggleGroupSize = 'sm' | 'md' | 'lg';

interface ToggleGroupContextValue {
  variant: ToggleGroupVariant;
  size: ToggleGroupSize;
  orientation: 'horizontal' | 'vertical';
  multiple: boolean;
  spacing: number;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  variant: 'default',
  size: 'md',
  orientation: 'horizontal',
  multiple: false,
  spacing: 0,
});

export interface ToggleGroupItemProps<Value extends string = string>
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseToggle>, 'children' | 'value'> {
  value: Value;
  /** @deprecated Use standard `aria-label` instead. Retained for backward compatibility. */
  ariaLabel?: string;
  'aria-label'?: string;
  children?: React.ReactNode;
  icon?: string;
  /** @deprecated Deprecated alias retained for backward compatibility; styling follows selection mode automatically. */
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
}

function ToggleGroupItemInner<Value extends string = string>(
  {
    value,
    ariaLabel,
    'aria-label': ariaLabelProp,
    children,
    icon,
    disabled,
    variant,
    size,
    render,
    nativeButton,
    className,
    ...props
  }: ToggleGroupItemProps<Value>,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
    void variant; // Destructured to avoid forwarding deprecated prop to the DOM button
    const groupContext = React.useContext(ToggleGroupContext);
    const effectiveSize = size ?? groupContext.size;
    const isSpaced = groupContext.spacing > 0;
    const isVertical = groupContext.orientation === 'vertical';
    const label = ariaLabelProp ?? ariaLabel;

    // Synchronize horizontal outer tray height (p-1 + 1px border = +10px) with 44px/48px/56px sibling controls.
    // Enforce >= 44px horizontal floor (`min-w-11`) and vertical-only `::after` hit-target expansion on compact
    // horizontal items so single-character options (1, 2, 4, A4) hit 44x44px without horizontal overlap.
    // Vertical trays have no sibling height-synchrony constraint and use real 44px+ height to avoid stacked overlap.
    const sizeClasses = isSpaced
      ? {
          sm: 'min-h-11 px-3.5 py-2 min-w-11 text-xs gap-1.5',
          md: 'min-h-12 px-4.5 py-2.5 min-w-12 text-sm gap-2',
          lg: 'min-h-14 px-6 py-3 min-w-14 text-base gap-2.5',
        }[effectiveSize]
      : isVertical
        ? {
            sm: 'min-h-11 px-3 py-2 min-w-11 text-xs gap-1.5',
            md: 'min-h-11 px-4 py-2 min-w-11 text-sm gap-2',
            lg: 'min-h-12 px-5 py-2.5 min-w-12 text-base gap-2.5',
          }[effectiveSize]
        : {
            sm: "relative self-stretch min-h-[34px] py-1.5 px-3 min-w-11 text-xs gap-1.5 after:absolute after:inset-x-0 after:inset-y-[min(0px,calc((100%-44px)/2))] after:content-['']",
            md: "relative self-stretch min-h-[38px] py-1.5 px-4 min-w-11 text-sm gap-2 after:absolute after:inset-x-0 after:inset-y-[min(0px,calc((100%-44px)/2))] after:content-['']",
            lg: 'self-stretch min-h-[46px] py-2 px-5 min-w-12 text-base gap-2.5',
          }[effectiveSize];

    const baseItemClasses = cn(
      'inline-flex items-center justify-center font-label font-semibold cursor-pointer select-none',
      isVertical ? 'max-w-full' : 'shrink-0 whitespace-nowrap',
      'transition-[color,background-color,border-color,transform] duration-[var(--duration-quick)] ease-[var(--ease-standard)]',
      'active:scale-[var(--scale-tiny)] motion-reduce:transform-none motion-reduce:transition-none',
      sizeClasses,
      isSpaced
        ? 'rounded border border-outline-variant bg-surface text-on-surface hover:bg-state-hover'
        : 'rounded-sm text-on-surface hover:bg-state-hover border border-transparent',
      groupContext.multiple
        ? 'data-[pressed]:bg-primary-container data-[pressed]:text-on-primary-container data-[pressed]:border-primary forced-colors:data-[pressed]:border-[Highlight]'
        : isSpaced
          ? 'data-[pressed]:bg-primary-container data-[pressed]:text-on-primary-container data-[pressed]:border-primary forced-colors:data-[pressed]:border-[Highlight]'
          : 'data-[pressed]:bg-surface data-[pressed]:text-on-surface data-[pressed]:shadow-toggle forced-colors:data-[pressed]:border-[Highlight]',
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary focus-visible:z-10',
      'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none'
    );

  return (
    <BaseToggle
      ref={ref}
      data-slot="toggle-group-item"
      data-spacing={groupContext.spacing}
      value={value}
      aria-label={label}
      disabled={disabled}
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      className={(state) =>
        cn(baseItemClasses, typeof className === 'function' ? className(state) : className)
      }
      {...props}
    >
      {icon && <Icon name={icon} size="sm" className="shrink-0" aria-hidden="true" />}
      {children}
    </BaseToggle>
  );
}

export const ToggleGroupItem = React.forwardRef(ToggleGroupItemInner) as (<
  Value extends string = string,
>(
  props: ToggleGroupItemProps<Value> & React.RefAttributes<HTMLButtonElement>
) => React.ReactNode) & { displayName?: string };
ToggleGroupItem.displayName = 'ToggleGroupItem';

export interface ToggleGroupItemData<Value extends string = string> {
  value: Value;
  label: React.ReactNode;
  icon?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

interface BaseToggleGroupCommonProps<Value extends string = string>
  extends Omit<
    React.ComponentPropsWithoutRef<typeof BaseToggleGroup>,
    'defaultValue' | 'value' | 'onValueChange'
  > {
  orientation?: 'horizontal' | 'vertical';
  loopFocus?: boolean;
  disabled?: boolean;
  mandatory?: boolean;
  /** @deprecated `'outline'` and `'segmented'` are deprecated aliases of `'default'`. */
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  /** Spacing multiplier between toggle items (0 = unified segmented tray; >0 = separated rounded items with Tailwind spacing scale gap). */
  spacing?: number;
  /** @deprecated Use standard `aria-label` instead. Retained for backward compatibility. */
  ariaLabel?: string;
  'aria-label'?: string;
  items?: ToggleGroupItemData<Value>[];
  children?: React.ReactNode;
}

export interface ToggleGroupSingleProps<Value extends string = string>
  extends BaseToggleGroupCommonProps<Value> {
  type: 'single';
  multiple?: false;
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value, eventDetails: BaseToggleGroup.ChangeEventDetails) => void;
}

export interface ToggleGroupMultipleProps<Value extends string = string>
  extends BaseToggleGroupCommonProps<Value> {
  type?: 'multiple';
  multiple?: boolean;
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[], eventDetails: BaseToggleGroup.ChangeEventDetails) => void;
}

export type ToggleGroupProps<Value extends string = string> =
  | ToggleGroupSingleProps<Value>
  | ToggleGroupMultipleProps<Value>;

function ToggleGroupComponentInner<Value extends string = string>(
  props: ToggleGroupProps<Value>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
    const {
      type,
      value,
      defaultValue,
      onValueChange,
      ariaLabel,
      'aria-label': ariaLabelProp,
      items,
      multiple,
      mandatory = type === 'single',
      orientation = 'horizontal',
      loopFocus = true,
      disabled = false,
      variant = 'default',
      size = 'md',
      spacing = 0,
      children,
      className,
      style,
      ...domProps
    } = props;

    const isSingleStringMode = type === 'single';
    const isMultipleMode = multiple ?? (type === 'multiple');
    const label =
      ariaLabelProp ?? ariaLabel ?? (domProps['aria-labelledby'] ? undefined : 'Toggle selection group');

    // Normalize value into Base UI array contract
    const normalizedValue = React.useMemo(() => {
      if (value === undefined) return undefined;
      if (Array.isArray(value)) return [...value];
      return typeof value === 'string' && value ? [value] : [];
    }, [value]);

    const normalizedDefaultValue = React.useMemo(() => {
      if (defaultValue === undefined) return undefined;
      if (Array.isArray(defaultValue)) return [...defaultValue];
      return typeof defaultValue === 'string' && defaultValue ? [defaultValue] : [];
    }, [defaultValue]);

    const handleValueChange = React.useCallback(
      (val: string[], eventDetails: BaseToggleGroup.ChangeEventDetails) => {
        // Base UI toggle groups allow deselecting all items; honor mandatory by cancelling the empty transition.
        if (mandatory && val.length === 0) {
          eventDetails.cancel();
          return;
        }

        if (!onValueChange) return;

        if (isSingleStringMode) {
          // Unpack array to single string value for single-mode listeners
          const singleVal = (val.length > 0 ? val[val.length - 1] : '') as Value;
          (onValueChange as (v: Value, d: BaseToggleGroup.ChangeEventDetails) => void)(
            singleVal,
            eventDetails
          );
        } else {
          // Multiple mode listeners receive array of strings
          (onValueChange as (v: Value[], d: BaseToggleGroup.ChangeEventDetails) => void)(
            val as Value[],
            eventDetails
          );
        }
      },
      [mandatory, onValueChange, isSingleStringMode]
    );

    const mergedStyle: typeof style =
      spacing > 0
        ? typeof style === 'function'
          ? (state) =>
              ({ '--toggle-spacing': spacing, ...style(state) }) as React.CSSProperties
          : ({ '--toggle-spacing': spacing, ...style } as React.CSSProperties)
        : style;

    const enableScrollShadow = spacing === 0 && orientation === 'horizontal';
    const { ref: groupRef } = useHorizontalScrollFade<HTMLDivElement>(ref, {
      disabled: !enableScrollShadow,
    });

    const toggleGroupContextValue = React.useMemo(
      () => ({ variant, size, orientation, multiple: isMultipleMode, spacing }),
      [variant, size, orientation, isMultipleMode, spacing]
    );

    return (
      <ToggleGroupContext.Provider value={toggleGroupContextValue}>
        <BaseToggleGroup
          ref={groupRef}
          data-slot="toggle-group"
          data-spacing={spacing}
          value={normalizedValue}
          defaultValue={normalizedDefaultValue}
          onValueChange={handleValueChange}
          multiple={isMultipleMode}
          orientation={orientation}
          loopFocus={loopFocus}
          disabled={disabled}
          aria-label={label}
          style={mergedStyle}
          className={(state) =>
            cn(
              spacing > 0
                ? 'inline-flex w-fit max-w-full flex-wrap gap-[calc(var(--spacing)*var(--toggle-spacing))] select-none'
                : cn(
                    'inline-flex w-fit max-w-full p-1 rounded select-none bg-surface-container-high border border-outline-variant gap-1',
                    orientation === 'vertical'
                      ? 'flex-wrap'
                      : cn(
                          'flex-nowrap overflow-x-auto overflow-y-hidden scrollbar-none scroll-shadow-x',
                          size === 'sm' && 'min-h-11',
                          size === 'md' && 'min-h-12',
                          size === 'lg' && 'min-h-14'
                        )
                  ),
              orientation === 'vertical' ? 'flex-col items-stretch w-max max-w-full' : 'flex-row items-stretch',
              typeof className === 'function' ? className(state) : className
            )
          }
          {...domProps}
        >
          {children
            ? children
            : items?.map((item) => (
                <ToggleGroupItem
                  key={item.value}
                  value={item.value}
                  icon={item.icon}
                  disabled={item.disabled}
                  aria-label={item.ariaLabel}
                  variant={variant}
                  size={size}
                >
                  {item.label}
                </ToggleGroupItem>
              ))}
        </BaseToggleGroup>
      </ToggleGroupContext.Provider>
    );
}

const ToggleGroupComponent = React.forwardRef(ToggleGroupComponentInner) as (<
  Value extends string = string,
>(
  props: ToggleGroupProps<Value> & React.RefAttributes<HTMLDivElement>
) => React.ReactNode) & { displayName?: string };
ToggleGroupComponent.displayName = 'ToggleGroup';

// Compound export mapping Base UI primitives
export const ToggleGroup = Object.assign(ToggleGroupComponent, {
  Root: ToggleGroupComponent,
  Item: ToggleGroupItem,
});

export { BaseToggleGroup };
export const ToggleGroupRoot = ToggleGroupComponent;
export const ToggleGroupPrimitive = BaseToggleGroup;
export default ToggleGroup;
