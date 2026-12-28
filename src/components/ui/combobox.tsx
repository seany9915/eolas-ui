'use client';

/**
 * Combobox primitive (@base-ui/react/combobox).
 *
 * Base UI Documentation: https://base-ui.com/react/components/combobox
 *
 * TAXONOMY & USAGE:
 * - Use Combobox for selecting one or multiple values from a list of options with text filtering.
 * - Supports multi-selection with inline chips (Combobox.Chips, Combobox.Chip, Combobox.ChipRemove).
 * - For freeform text searches where custom unlisted queries are valid, use Autocomplete instead.
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   flush selection indicator, and WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets.
 */
import * as React from 'react';
import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';

const ComboboxPortalScopeContext = React.createContext<boolean>(false);

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type ComboboxItem = ComboboxOption;

export interface ComboboxGroupOption {
  label: string;
  items?: ComboboxOption[];
  options?: ComboboxOption[];
}

export type ComboboxGroupItem = ComboboxGroupOption;

interface ComboboxItemCollectionLike {
  data?: unknown;
  value: (item: unknown) => unknown;
  itemLabel: (item: unknown) => string;
}

function isComboboxItemCollection(val: unknown): val is ComboboxItemCollectionLike {
  return (
    typeof val === 'object' &&
    val !== null &&
    'value' in val &&
    typeof (val as { value?: unknown }).value === 'function' &&
    'itemLabel' in val &&
    typeof (val as { itemLabel?: unknown }).itemLabel === 'function'
  );
}

function isComboboxGroupEntry(
  val: unknown
): val is { label?: string; items: readonly unknown[] } {
  return (
    typeof val === 'object' &&
    val !== null &&
    'items' in val &&
    Array.isArray((val as { items?: unknown }).items)
  );
}

type ComboboxInputValue<Value, Multiple extends boolean | undefined> = Multiple extends true ? readonly Value[] : Value;
type ComboboxOutputValue<Value, Multiple extends boolean | undefined> = Multiple extends true ? Value[] : Value;

export interface ComboboxProps<
  Value = string,
  Multiple extends boolean | undefined = false,
  Item = Value
> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  label?: React.ReactNode;
  placeholder?: string;
  options?: ComboboxOption[];
  items?: BaseCombobox.Root.Props<Value, Multiple, Item>['items'];
  groups?: ComboboxGroupOption[];
  value?: ComboboxInputValue<Value, Multiple> | null;
  defaultValue?: ComboboxInputValue<Value, Multiple> | null;
  inputValue?: string;
  defaultInputValue?: string;
  onValueChange?: BaseCombobox.Root.Props<Value, Multiple, Item>['onValueChange'];
  onChange?: (value: ComboboxOutputValue<Value, Multiple> | (Multiple extends true ? never : null)) => void;
  onInputValueChange?: BaseCombobox.Root.Props<Value, Multiple, Item>['onInputValueChange'];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: BaseCombobox.Root.Props<Value, Multiple, Item>['onOpenChange'];
  onOpenChangeComplete?: BaseCombobox.Root.Props<Value, Multiple, Item>['onOpenChangeComplete'];
  onItemHighlighted?: BaseCombobox.Root.Props<Value, Multiple, Item>['onItemHighlighted'];
  multiple?: Multiple;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  form?: string;
  autoComplete?: string;
  autoHighlight?: boolean;
  highlightItemOnHover?: boolean;
  loopFocus?: boolean;
  openOnInputClick?: boolean;
  modal?: boolean;
  inline?: boolean;
  grid?: boolean;
  virtualized?: boolean;
  locale?: Intl.LocalesArgument;
  actionsRef?: React.RefObject<BaseCombobox.Root.Actions | null>;
  inputRef?: React.Ref<HTMLInputElement>;
  itemToStringLabel?: BaseCombobox.Root.Props<Value, Multiple, Item>['itemToStringLabel'];
  itemToStringValue?: BaseCombobox.Root.Props<Value, Multiple, Item>['itemToStringValue'];
  isItemEqualToValue?: BaseCombobox.Root.Props<Value, Multiple, Item>['isItemEqualToValue'];
  filter?: BaseCombobox.Root.Props<Value, Multiple, Item>['filter'];
  filteredItems?: BaseCombobox.Root.Props<Value, Multiple, Item>['filteredItems'];
  limit?: number;
  error?: boolean | string;
  description?: React.ReactNode;
  container?: BaseCombobox.Portal.Props['container'];
  keepMounted?: BaseCombobox.Portal.Props['keepMounted'];
  showBackdrop?: boolean;
  backdropClassName?: BaseCombobox.Backdrop.Props['className'];
  anchor?: BaseCombobox.Positioner.Props['anchor'];
  side?: BaseCombobox.Positioner.Props['side'];
  align?: BaseCombobox.Positioner.Props['align'];
  sideOffset?: BaseCombobox.Positioner.Props['sideOffset'];
  alignOffset?: BaseCombobox.Positioner.Props['alignOffset'];
  collisionPadding?: BaseCombobox.Positioner.Props['collisionPadding'];
  collisionBoundary?: BaseCombobox.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BaseCombobox.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BaseCombobox.Positioner.Props['arrowPadding'];
  sticky?: BaseCombobox.Positioner.Props['sticky'];
  positionMethod?: BaseCombobox.Positioner.Props['positionMethod'];
  disableAnchorTracking?: BaseCombobox.Positioner.Props['disableAnchorTracking'];
  initialFocus?: BaseCombobox.Popup.Props['initialFocus'];
  finalFocus?: BaseCombobox.Popup.Props['finalFocus'];
  positionerClassName?: BaseCombobox.Positioner.Props['className'];
  popupClassName?: BaseCombobox.Popup.Props['className'];
  listClassName?: BaseCombobox.List.Props['className'];
  inputGroupClassName?: BaseCombobox.InputGroup.Props['className'];
  inputClassName?: BaseCombobox.Input.Props['className'];
  emptyMessage?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  className?: string;
}

function ComboboxComponent<
  Value = string,
  Multiple extends boolean | undefined = false,
  Item = Value
>(
  rawProps: ComboboxProps<Value, Multiple, Item> & {
    ref?: React.Ref<HTMLDivElement>;
  }
): React.JSX.Element {
  const {
    ref,
    label,
    placeholder = 'Select option...',
    options,
    items,
    groups,
    value,
    defaultValue,
    inputValue,
    defaultInputValue,
    onValueChange,
    onChange,
    onInputValueChange,
    open,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    onItemHighlighted,
    multiple,
    clearable = true,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    id,
    form,
    autoComplete,
    autoHighlight,
    highlightItemOnHover = true,
    loopFocus = true,
    openOnInputClick = true,
    modal = false,
    inline,
    grid,
    virtualized,
    locale,
    actionsRef,
    inputRef,
    itemToStringLabel,
    itemToStringValue,
    isItemEqualToValue,
    filter,
    filteredItems,
    limit,
    error,
    description,
    container,
    keepMounted,
    showBackdrop = false,
    backdropClassName,
    anchor,
    side = 'bottom',
    align = 'start',
    sideOffset = 4,
    alignOffset,
    collisionPadding = 8,
    collisionBoundary,
    collisionAvoidance,
    arrowPadding,
    sticky,
    positionMethod,
    disableAnchorTracking,
    initialFocus,
    finalFocus,
    positionerClassName,
    popupClassName,
    listClassName,
    inputGroupClassName,
    inputClassName,
    emptyMessage = 'No matching options found',
    size = 'md',
    children,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...props
  } = rawProps;

  // Unify onValueChange and onChange without suppressing eventDetails
  const handleValueChange = (
    val: ComboboxOutputValue<Value, Multiple> | (Multiple extends true ? never : null),
    eventDetails: BaseCombobox.Root.ChangeEventDetails
  ) => {
    onValueChange?.(val, eventDetails);
    onChange?.(val);
  };

  const generatedId = React.useId();
  const comboboxId = id || `combobox-${generatedId}`;
  const descriptionId = description ? `${comboboxId}-desc` : undefined;
  const errorId = typeof error === 'string' && error ? `${comboboxId}-error` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  // Normalize flat options only when caller passes `options` shorthand
  const normalizedOptions: ComboboxOption[] | null = React.useMemo(() => {
    if (!options) return null;
    return options.map((opt, index) => {
      if (typeof opt === 'string' || typeof opt === 'number') {
        return { value: String(opt), label: String(opt), disabled: false };
      }
      const optionObj = opt as Partial<ComboboxOption> | null | undefined;
      return {
        value: String(optionObj?.value ?? optionObj?.label ?? index),
        label: String(optionObj?.label ?? optionObj?.value ?? index),
        disabled: !!optionObj?.disabled,
      };
    });
  }, [options]);

  // Normalize grouped options (Base UI expects groups with an `items` array)
  const normalizedGroups = React.useMemo(() => {
    if (!groups || groups.length === 0) return null;
    return groups.map((g) => ({
      label: String(g.label || ''),
      items: (g.items || g.options || []).map((opt, index) => {
        if (typeof opt === 'string' || typeof opt === 'number') {
          return { value: String(opt), label: String(opt), disabled: false };
        }
        return {
          value: String(opt?.value ?? opt?.label ?? index),
          label: String(opt?.label ?? opt?.value ?? index),
          disabled: !!opt?.disabled,
        };
      }),
    }));
  }, [groups]);

  // Build memoized createItems collection only for `options` / `groups` shorthands; preserve raw `items` untouched
  const itemCollection = React.useMemo(() => {
    if (normalizedGroups && normalizedGroups.length > 0) {
      return BaseCombobox.createItems<ComboboxOption, string>(normalizedGroups, {
        getValue: (item: ComboboxOption) => item.value,
        getLabel: (item: ComboboxOption) => item.label,
      });
    }
    if (normalizedOptions) {
      return BaseCombobox.createItems<ComboboxOption, string>(normalizedOptions, {
        getValue: (item: ComboboxOption) => item.value,
        getLabel: (item: ComboboxOption) => item.label,
      });
    }
    return items;
  }, [normalizedOptions, normalizedGroups, items]);

  // Build O(1) value -> label lookup map for multi-select chips
  const valueToLabelMap = React.useMemo(() => {
    const map = new Map<string, string>();
    if (normalizedOptions) {
      for (const opt of normalizedOptions) {
        map.set(opt.value, opt.label);
      }
    }
    if (normalizedGroups) {
      for (const group of normalizedGroups) {
        for (const opt of group.items) {
          map.set(opt.value, opt.label);
        }
      }
    }
    if (!normalizedOptions && !normalizedGroups && Array.isArray(items)) {
      const collectRaw = (list: readonly unknown[]) => {
        for (const entry of list) {
          if (isComboboxGroupEntry(entry)) {
            collectRaw(entry.items);
          } else if (typeof entry === 'object' && entry !== null) {
            const obj = entry as { value?: unknown; label?: unknown };
            if (obj.value !== undefined && obj.label !== undefined) {
              map.set(String(obj.value), String(obj.label));
            }
          }
        }
      };
      collectRaw(items);
    }
    return map;
  }, [normalizedOptions, normalizedGroups, items]);

  const resolvedOpen = inline ? (open ?? true) : open;

  // If children are provided, this is a compositional/compound Combobox
  if (children) {
    const resolvedCompoundItems =
      options || groups
        ? (itemCollection as BaseCombobox.Root.Props<Value, Multiple, Item>['items'])
        : items;
    const rootNode = (
      <BaseCombobox.Root<Value, Multiple, Item>
        items={resolvedCompoundItems}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        inputValue={inputValue}
        defaultInputValue={defaultInputValue}
        onInputValueChange={onInputValueChange}
        open={resolvedOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        onItemHighlighted={onItemHighlighted}
        multiple={multiple}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        id={id}
        form={form}
        autoComplete={autoComplete}
        autoHighlight={autoHighlight}
        highlightItemOnHover={highlightItemOnHover}
        loopFocus={loopFocus}
        openOnInputClick={openOnInputClick}
        modal={modal}
        inline={inline}
        grid={grid}
        virtualized={virtualized}
        locale={locale}
        actionsRef={actionsRef}
        inputRef={inputRef}
        itemToStringLabel={itemToStringLabel}
        itemToStringValue={itemToStringValue}
        isItemEqualToValue={isItemEqualToValue}
        filter={filter}
        filteredItems={filteredItems}
        limit={limit}
      >
        {children}
      </BaseCombobox.Root>
    );

    const compoundAriaProps = props.role
      ? {
          ...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {}),
          ...(ariaLabelledBy !== undefined ? { 'aria-labelledby': ariaLabelledBy } : {}),
          ...(ariaDescribedBy !== undefined ? { 'aria-describedby': ariaDescribedBy } : {}),
        }
      : {};
    if (ref != null || 'className' in rawProps || Object.keys(props).length > 0 || Object.keys(compoundAriaProps).length > 0) {
      return (
        <div ref={ref} data-slot="combobox" className={className} {...compoundAriaProps} {...props}>
          {rootNode}
        </div>
      );
    }
    return rootNode;
  }

  const activeCollection = isComboboxItemCollection(itemCollection) ? itemCollection : null;

  const renderLeafItem = (entry: unknown, index: number) => {
    if (options || groups) {
      const opt = entry as ComboboxOption;
      return (
        <ComboboxItem key={opt.value} value={opt.value} disabled={opt.disabled}>
          {opt.label}
        </ComboboxItem>
      );
    }

    const itemDisabled = Boolean(
      typeof entry === 'object' &&
        entry !== null &&
        'disabled' in entry &&
        (entry as { disabled?: unknown }).disabled
    );
    const derivedValue = activeCollection ? activeCollection.value(entry) : entry;
    const derivedLabel = activeCollection
      ? activeCollection.itemLabel(entry)
      : itemToStringLabel
        ? itemToStringLabel(entry as Value)
        : typeof entry === 'object' && entry !== null && 'label' in entry
          ? String((entry as { label: unknown }).label)
          : typeof entry === 'object' && entry !== null && 'value' in entry
            ? String((entry as { value: unknown }).value)
            : String(entry);
    const keyVal = activeCollection
      ? String(derivedValue)
      : itemToStringValue
        ? itemToStringValue(entry as Value)
        : typeof entry === 'object' && entry !== null && 'value' in entry
          ? String((entry as { value: unknown }).value)
          : typeof entry === 'string' || typeof entry === 'number'
            ? String(entry)
            : `${derivedLabel}-${index}`;

    return (
      <ComboboxItem key={keyVal} value={derivedValue} disabled={itemDisabled}>
        {derivedLabel}
      </ComboboxItem>
    );
  };

  const listBlock = (
    <>
      <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
      <ComboboxList className={listClassName} scrollable={!virtualized}>
        {normalizedGroups ? (
          (group: { label: string; items: ComboboxOption[] }) => (
            <ComboboxGroup key={group.label} items={group.items}>
              {group.label && <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>}
              <BaseCombobox.Collection>
                {(opt: ComboboxOption) => renderLeafItem(opt, 0)}
              </BaseCombobox.Collection>
            </ComboboxGroup>
          )
        ) : (
          (entry: unknown, index: number) => {
            if (isComboboxGroupEntry(entry)) {
              return (
                <ComboboxGroup key={entry.label ?? index} items={entry.items}>
                  {entry.label && <ComboboxGroupLabel>{entry.label}</ComboboxGroupLabel>}
                  <BaseCombobox.Collection>
                    {(subEntry: unknown, subIdx: number) => renderLeafItem(subEntry, subIdx)}
                  </BaseCombobox.Collection>
                </ComboboxGroup>
              );
            }
            return renderLeafItem(entry, index);
          }
        )}
      </ComboboxList>
    </>
  );

  return (
    <div ref={ref} data-slot="combobox" className={cn('flex flex-col gap-1.5 w-full', className)} {...props}>
      <BaseCombobox.Root<Value, Multiple, Item>
        items={itemCollection as BaseCombobox.Root.Props<Value, Multiple, Item>['items']}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        inputValue={inputValue}
        defaultInputValue={defaultInputValue}
        onInputValueChange={onInputValueChange}
        open={resolvedOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        onItemHighlighted={onItemHighlighted}
        multiple={multiple}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        id={comboboxId}
        form={form}
        autoComplete={autoComplete}
        autoHighlight={autoHighlight}
        highlightItemOnHover={highlightItemOnHover}
        loopFocus={loopFocus}
        openOnInputClick={openOnInputClick}
        modal={modal}
        inline={inline}
        grid={grid}
        virtualized={virtualized}
        locale={locale}
        actionsRef={actionsRef}
        inputRef={inputRef}
        itemToStringLabel={itemToStringLabel}
        itemToStringValue={itemToStringValue}
        isItemEqualToValue={isItemEqualToValue}
        filter={filter}
        filteredItems={filteredItems}
        limit={limit}
      >
        <ComboboxStatus />
        {label && (
          <label
            htmlFor={comboboxId}
            id={`${comboboxId}-label`}
            className="block font-label text-sm font-semibold text-on-surface cursor-pointer select-none"
          >
            {label}
          </label>
        )}
        {description && (
          <p id={descriptionId} className="text-sm text-on-surface-variant font-sans">
            {description}
          </p>
        )}

        <ComboboxInputGroup
          size={size}
          className={composeClassName(
            [
              error && 'border-error has-[input:focus-visible]:border-error has-[input:focus-visible]:outline-error',
              disabled && 'bg-surface-container-low border-outline-variant text-on-surface-variant/60 cursor-not-allowed',
            ],
            inputGroupClassName
          )}
        >
          {(() => {
            const inputControl = (
              <BaseCombobox.Input
                data-slot="combobox-input"
                id={comboboxId}
                placeholder={placeholder}
                disabled={disabled}
                readOnly={readOnly}
                aria-invalid={!!error}
                aria-label={ariaLabel}
                aria-describedby={describedBy}
                aria-labelledby={label ? `${comboboxId}-label` : ariaLabelledBy}
                className={composeClassName(
                  [
                    'flex-1 min-w-0 self-stretch h-auto bg-transparent border-0 text-on-surface font-sans text-sm placeholder:text-on-surface-variant/80 outline-none',
                    multiple && 'min-w-24',
                    size === 'sm' && 'py-1.5 ps-3 pe-1 text-base sm:text-sm',
                    size === 'md' && 'py-2 ps-3.5 pe-1 text-base',
                    size === 'lg' && 'py-2.5 ps-5 pe-1 text-base',
                    'disabled:cursor-not-allowed',
                  ],
                  inputClassName
                )}
              />
            );

            if (!multiple) return inputControl;

            return (
              <ComboboxChips className="flex-1 min-w-0">
                <BaseCombobox.Value>
                  {(selected: unknown) => {
                    if (!Array.isArray(selected)) return null;
                    const seenCounts = new Map<string, number>();
                    return selected.map((val) => {
                      const strVal = itemToStringValue
                        ? itemToStringValue(val as Value)
                        : typeof val === 'object' && val !== null && 'value' in val
                          ? String((val as { value: unknown }).value)
                          : String(val);
                      const chipLabel = itemToStringLabel
                        ? itemToStringLabel(val as Value)
                        : typeof val === 'object' && val !== null && 'label' in val
                          ? String((val as { label: unknown }).label)
                          : valueToLabelMap.get(strVal) ?? strVal;
                      const count = (seenCounts.get(strVal) ?? 0) + 1;
                      seenCounts.set(strVal, count);
                      const chipKey = count === 1 ? strVal : `${strVal}__${count}`;
                      return (
                        <ComboboxChip key={chipKey}>
                          <span className="truncate">{chipLabel}</span>
                          <ComboboxChipRemove aria-label={`Remove ${chipLabel}`} />
                        </ComboboxChip>
                      );
                    });
                  }}
                </BaseCombobox.Value>
                {inputControl}
              </ComboboxChips>
            );
          })()}
          <div className="flex items-center gap-2 pe-1.5 shrink-0">
            {clearable && <ComboboxClear disabled={disabled || readOnly} />}
            <ComboboxTrigger disabled={disabled} />
          </div>

          {!inline && (
            <ComboboxPortal container={container} keepMounted={keepMounted}>
              {showBackdrop && <ComboboxBackdrop className={backdropClassName} />}
              <ComboboxPositioner
                anchor={anchor}
                side={side}
                align={align}
                sideOffset={sideOffset}
                alignOffset={alignOffset}
                collisionPadding={collisionPadding}
                collisionBoundary={collisionBoundary}
                collisionAvoidance={collisionAvoidance}
                arrowPadding={arrowPadding}
                sticky={sticky}
                positionMethod={positionMethod}
                disableAnchorTracking={disableAnchorTracking}
                className={positionerClassName}
              >
                <ComboboxPopup
                  initialFocus={initialFocus}
                  finalFocus={finalFocus}
                  className={popupClassName}
                >
                  {listBlock}
                </ComboboxPopup>
              </ComboboxPositioner>
            </ComboboxPortal>
          )}
        </ComboboxInputGroup>

        {inline && (
          <div
            className={cn(
              'mt-1.5 flex flex-col overflow-hidden p-1 rounded bg-surface border border-outline-variant shadow-card',
              typeof popupClassName === 'string' ? popupClassName : undefined
            )}
          >
            {listBlock}
          </div>
        )}
      </BaseCombobox.Root>
      {typeof error === 'string' && error && (
        <p id={errorId} className="text-xs text-error font-sans font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

ComboboxComponent.displayName = 'Combobox';

// Compound Subcomponents for Compositional API

export interface ComboboxInputProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseCombobox.Input>, 'size'> {
  error?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ComboboxInput = ({ className, size = 'md', error, ref, ...props }: ComboboxInputProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Input>> }) => (
  <BaseCombobox.Input
    data-slot="combobox-input"
    ref={ref}
    className={composeClassName(
      [
        'w-full rounded border border-outline bg-surface text-on-surface font-sans text-sm placeholder:text-on-surface-variant/80 transition-colors motion-reduce:transition-none',
        size === 'sm' && 'h-11 px-3 min-h-[44px] text-base sm:text-sm',
        size === 'md' && 'h-12 px-3.5 min-h-[48px] text-base',
        size === 'lg' && 'h-14 px-5 min-h-[56px] text-base',
        'hover:border-on-surface-variant/80',
        'focus-visible:border-primary focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-primary inverted:focus-visible:border-on-neutral inverted:focus-visible:outline-offset-2 inverted:focus-visible:outline-on-neutral',
        '[[data-slot=combobox-input-group]_&]:border-0 [[data-slot=combobox-input-group]_&]:bg-transparent [[data-slot=combobox-input-group]_&]:rounded-none [[data-slot=combobox-input-group]_&]:focus-visible:outline-none [[data-slot=combobox-input-group]_&]:hover:border-0 [[data-slot=combobox-input-group]_&]:flex-1 [[data-slot=combobox-input-group]_&]:min-w-0 [[data-slot=combobox-input-group]_&]:h-auto [[data-slot=combobox-input-group]_&]:min-h-0 [[data-slot=combobox-input-group]_&]:self-stretch',
        'disabled:bg-surface-container-low disabled:border-outline-variant disabled:text-on-surface-variant/60 disabled:cursor-not-allowed',
        error && 'border-error focus-visible:outline-error',
      ],
      className
    )}
    {...props}
  />
);
ComboboxInput.displayName = 'ComboboxInput';

export interface ComboboxTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.Trigger> {
  showIcon?: boolean;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const triggerSizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-11 px-3.5 min-h-[44px] text-sm',
  md: 'h-12 px-4 min-h-[48px] text-sm',
  lg: 'h-14 px-5 min-h-[56px] text-base',
};

export const ComboboxTrigger = ({ className, children, showIcon = true, icon, size = 'md', render, nativeButton, ref, ...props }: ComboboxTriggerProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Trigger>> }) => {
  const hasChildren = Boolean(children);

  return (
    <BaseCombobox.Trigger
      ref={ref}
      data-slot="combobox-trigger"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      tabIndex={hasChildren ? props.tabIndex : (props.tabIndex ?? -1)}
      aria-label={hasChildren ? undefined : 'Toggle options'}
      className={
        render
          ? className
          : composeClassName(
              hasChildren
                ? cn(
                    'inline-flex items-center justify-between gap-2 rounded border border-outline bg-surface text-on-surface font-sans hover:border-on-surface-variant/80 hover:bg-state-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-primary inverted:focus-visible:border-on-neutral inverted:focus-visible:outline-offset-2 inverted:focus-visible:outline-on-neutral transition-colors motion-reduce:transition-none cursor-pointer disabled:bg-surface-container-low disabled:border-outline-variant disabled:text-on-surface-variant/60 disabled:cursor-not-allowed',
                    triggerSizeClasses[size]
                  )
                : 'relative self-center shrink-0 size-9 min-w-[36px] min-h-[36px] rounded-sm flex items-center justify-center after:absolute after:-inset-1 after:content-[\'\'] text-on-surface-variant hover:text-on-surface hover:bg-state-hover transition-colors motion-reduce:transition-none cursor-pointer border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-40',
              className
            )
      }
      {...props}
    >
      {children}
      {showIcon && (
        <BaseCombobox.Icon data-slot="combobox-icon" className="shrink-0 text-on-surface-variant flex items-center justify-center">
          {icon ?? <Icon name="unfold_more" size="md" aria-hidden="true" />}
        </BaseCombobox.Icon>
      )}
    </BaseCombobox.Trigger>
  );
};
ComboboxTrigger.displayName = 'ComboboxTrigger';

export interface ComboboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.Item> {
  indicatorPosition?: 'start' | 'end';
  showIndicator?: boolean;
  indicator?: React.ReactNode;
}

export const ComboboxItem = ({ className, children, indicatorPosition = 'end', showIndicator, indicator, ref, ...props }: ComboboxItemProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Item>> }) => {
  const isSimpleChild = typeof children === 'string' || typeof children === 'number';
  const shouldRenderIndicator = showIndicator ?? isSimpleChild;

  return (
    <BaseCombobox.Item
      ref={ref}
      data-slot="combobox-item"
      className={composeClassName(
        [
          'relative flex items-center justify-between px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium text-on-surface cursor-pointer select-none outline-none transition-colors motion-reduce:transition-none',
          'hover:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface',
          'data-[selected]:bg-surface-container-low data-[selected]:text-primary data-[selected]:font-semibold',
          'data-[selected]:hover:bg-primary-container data-[selected]:hover:text-on-primary-container data-[selected]:data-[highlighted]:bg-primary-container data-[selected]:data-[highlighted]:text-on-primary-container',
          'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
          indicatorPosition === 'start' && 'flex-row-reverse justify-end gap-2.5',
        ],
        className
      )}
      {...props}
    >
      {isSimpleChild ? (
        <span className="truncate flex-1">{children}</span>
      ) : (
        children
      )}
      {shouldRenderIndicator && (
        <ComboboxItemIndicator>
          {indicator}
        </ComboboxItemIndicator>
      )}
    </BaseCombobox.Item>
  );
};
ComboboxItem.displayName = 'ComboboxItem';

export interface ComboboxItemIndicatorProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.ItemIndicator> {}

export const ComboboxItemIndicator = ({ className, children, ref, ...props }: ComboboxItemIndicatorProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.ItemIndicator>> }) => (
  <BaseCombobox.ItemIndicator
    ref={ref}
    data-slot="combobox-item-indicator"
    className={composeClassName('shrink-0 text-primary flex items-center justify-center', className)}
    {...props}
  >
    {children ?? <Icon name="check" size="xs" className="font-bold" aria-hidden="true" />}
  </BaseCombobox.ItemIndicator>
);
ComboboxItemIndicator.displayName = 'ComboboxItemIndicator';

export interface ComboboxContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.Popup> {
  container?: BaseCombobox.Portal.Props['container'];
  keepMounted?: boolean;
  showBackdrop?: boolean;
  backdropClassName?: BaseCombobox.Backdrop.Props['className'];
  anchor?: BaseCombobox.Positioner.Props['anchor'];
  side?: BaseCombobox.Positioner.Props['side'];
  sideOffset?: BaseCombobox.Positioner.Props['sideOffset'];
  align?: BaseCombobox.Positioner.Props['align'];
  alignOffset?: BaseCombobox.Positioner.Props['alignOffset'];
  collisionPadding?: BaseCombobox.Positioner.Props['collisionPadding'];
  collisionBoundary?: BaseCombobox.Positioner.Props['collisionBoundary'];
  collisionAvoidance?: BaseCombobox.Positioner.Props['collisionAvoidance'];
  arrowPadding?: BaseCombobox.Positioner.Props['arrowPadding'];
  sticky?: BaseCombobox.Positioner.Props['sticky'];
  positionMethod?: BaseCombobox.Positioner.Props['positionMethod'];
  disableAnchorTracking?: BaseCombobox.Positioner.Props['disableAnchorTracking'];
  positionerClassName?: BaseCombobox.Positioner.Props['className'];
}

export const ComboboxContent = (
    {
      className,
      container,
      keepMounted,
      showBackdrop = false,
      backdropClassName,
      anchor,
      side = 'bottom',
      sideOffset = 4,
      align = 'start',
      alignOffset,
      collisionPadding = 8,
      collisionBoundary,
      collisionAvoidance,
      arrowPadding,
      sticky,
      positionMethod,
      disableAnchorTracking,
      positionerClassName,
      children,
      ref,
      ...props
    }: ComboboxContentProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Popup>> }
  ) => (
    <ComboboxPortal container={container} keepMounted={keepMounted}>
      {showBackdrop && <ComboboxBackdrop className={backdropClassName} />}
      <ComboboxPositioner
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        collisionBoundary={collisionBoundary}
        collisionAvoidance={collisionAvoidance}
        arrowPadding={arrowPadding}
        sticky={sticky}
        positionMethod={positionMethod}
        disableAnchorTracking={disableAnchorTracking}
        className={positionerClassName}
      >
        <ComboboxPopup className={className} ref={ref} {...props}>
          {children}
        </ComboboxPopup>
      </ComboboxPositioner>
    </ComboboxPortal>
  );
ComboboxContent.displayName = 'ComboboxContent';

export const ComboboxClear = ({ className, children, render, nativeButton, 'aria-label': ariaLabel = 'Clear selection', ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Clear> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Clear>> }) => (
  <BaseCombobox.Clear
    ref={ref}
    data-slot="combobox-clear"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            'relative self-center shrink-0 size-9 min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center after:absolute after:-inset-1 after:content-[\'\'] text-on-surface-variant hover:text-on-surface hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring transition-colors motion-reduce:transition-none cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
            className
          )
    }
    aria-label={ariaLabel}
    {...props}
  >
    {children !== undefined ? (
      children
    ) : render ? undefined : (
      <Icon name="close" size="sm" aria-hidden="true" />
    )}
  </BaseCombobox.Clear>
);
ComboboxClear.displayName = 'ComboboxClear';

export const ComboboxEmpty = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Empty> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Empty>> }) => (
  <BaseCombobox.Empty
    ref={ref}
    data-slot="combobox-empty"
    className={composeClassName(
      [
        'px-3 py-2.5 text-sm font-sans text-on-surface-variant text-center select-none',
        'empty:p-0 empty:m-0 empty:h-0 empty:min-h-0 empty:border-0 overflow-hidden',
      ],
      className
    )}
    {...props}
  >
    {children ?? 'No matching options found'}
  </BaseCombobox.Empty>
);
ComboboxEmpty.displayName = 'ComboboxEmpty';

export interface ComboboxListProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.List> {
  /** Wraps the list in `ScrollArea` for custom scrollbars. Set to `false` when using an external virtualizer. Defaults to `true`. */
  scrollable?: boolean;
}

export const ComboboxList = ({ className, scrollable = true, ref, ...props }: ComboboxListProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.List>> }) => {
  if (!scrollable) {
    return (
      <BaseCombobox.List
        ref={ref}
        data-slot="combobox-list"
        className={composeClassName(
          'max-h-[min(20rem,var(--available-height))] overflow-y-auto overscroll-contain py-1 scroll-py-1 flex flex-col gap-0.5 outline-none data-[empty]:p-0',
          className
        )}
        {...props}
      />
    );
  }

  return (
    <ScrollArea
      className="min-h-0 flex-[0_1_auto] max-h-[min(20rem,var(--available-height))]"
      viewportClassName="overscroll-contain scroll-py-1"
      viewportProps={{
        tabIndex: -1,
        onMouseDown: (e) => e.preventDefault(),
      }}
    >
      <BaseCombobox.List
        ref={ref}
        data-slot="combobox-list"
        className={composeClassName(
          'py-1 pe-1.5 flex flex-col gap-0.5 outline-none data-[empty]:p-0',
          className
        )}
        {...props}
      />
    </ScrollArea>
  );
};
ComboboxList.displayName = 'ComboboxList';

export const ComboboxPopup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Popup> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Popup>> }) => (
  <BaseCombobox.Popup
    ref={ref}
    data-slot="combobox-content"
    className={composeClassName(
      'min-w-[var(--anchor-width,200px)] max-w-[var(--available-width)] max-h-[var(--available-height)] p-1 rounded bg-surface border border-outline-variant shadow-ambient transition-[opacity,transform] duration-[var(--duration-fast)] data-[ending-style]:duration-[var(--duration-quick)] origin-[var(--transform-origin)] data-[starting-style]:opacity-0 data-[starting-style]:scale-[var(--scale-medium)] data-[ending-style]:opacity-0 data-[ending-style]:scale-[var(--scale-medium)] ease-[var(--ease-standard)] motion-reduce:transition-none motion-reduce:transform-none data-[instant]:transition-none data-[instant]:transform-none flex flex-col',
      className
    )}
    {...props}
  />
);
ComboboxPopup.displayName = 'ComboboxPopup';

export interface ComboboxPortalProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.Portal> {}

export const ComboboxPortal = ({ container, children, ref, ...props }: ComboboxPortalProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Portal>> }) => (
  <ComboboxPortalScopeContext.Provider value={Boolean(container)}>
    <BaseCombobox.Portal ref={ref} container={container} {...props}>
      {children}
    </BaseCombobox.Portal>
  </ComboboxPortalScopeContext.Provider>
);
ComboboxPortal.displayName = 'ComboboxPortal';

export const ComboboxPositioner = ({ className, sideOffset = 4, collisionPadding = 8, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Positioner> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Positioner>> }) => (
  <BaseCombobox.Positioner
    ref={ref}
    data-slot="combobox-positioner"
    sideOffset={sideOffset}
    collisionPadding={collisionPadding}
    className={composeClassName('z-50 outline-none', className)}
    {...props}
  />
);
ComboboxPositioner.displayName = 'ComboboxPositioner';

export interface ComboboxInputGroupProps
  extends React.ComponentPropsWithoutRef<typeof BaseCombobox.InputGroup> {
  size?: 'sm' | 'md' | 'lg';
}

export const ComboboxInputGroup = ({ className, size = 'md', ref, ...props }: ComboboxInputGroupProps & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.InputGroup>> }) => (
  <BaseCombobox.InputGroup
    data-slot="combobox-input-group"
    data-surface="default"
    ref={ref}
    className={composeClassName(
      [
        'relative flex items-stretch w-full rounded border border-outline bg-surface text-on-surface hover:border-on-surface-variant/80 transition-[border-color,outline-color] motion-reduce:transition-none [&:has(>[data-slot=combobox-trigger],>[data-slot=combobox-clear])]:gap-1.5 [&:has(>[data-slot=combobox-trigger],>[data-slot=combobox-clear])]:pe-1.5',
        size === 'sm' && 'min-h-11',
        size === 'md' && 'min-h-12',
        size === 'lg' && 'min-h-14',
        'data-[popup-open]:border-primary data-[popup-open]:outline-2 data-[popup-open]:-outline-offset-1 data-[popup-open]:outline-primary inverted:data-[popup-open]:border-on-neutral inverted:data-[popup-open]:outline-offset-2 inverted:data-[popup-open]:outline-on-neutral',
        'has-[input:focus-visible]:border-primary has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1 has-[input:focus-visible]:outline-primary inverted:has-[input:focus-visible]:border-on-neutral inverted:has-[input:focus-visible]:outline-offset-2 inverted:has-[input:focus-visible]:outline-on-neutral',
        'data-[disabled]:bg-surface-container-low data-[disabled]:border-outline-variant data-[disabled]:text-on-surface-variant/60 data-[disabled]:cursor-not-allowed',
        'data-[invalid]:border-error data-[invalid]:has-[input:focus-visible]:border-error data-[invalid]:has-[input:focus-visible]:outline-error',
      ],
      className
    )}
    {...props}
  />
);
ComboboxInputGroup.displayName = 'ComboboxInputGroup';

export const ComboboxLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Label> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Label>> }) => (
  <BaseCombobox.Label
    ref={ref}
    data-slot="combobox-label"
    className={composeClassName('block font-label text-sm font-semibold text-on-surface cursor-pointer select-none', className)}
    {...props}
  />
);
ComboboxLabel.displayName = 'ComboboxLabel';

export const ComboboxGroup = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Group> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Group>> }) => (
  <BaseCombobox.Group ref={ref} data-slot="combobox-group" className={composeClassName('py-1', className)} {...props} />
);
ComboboxGroup.displayName = 'ComboboxGroup';

export const ComboboxGroupLabel = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.GroupLabel> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.GroupLabel>> }) => (
  <BaseCombobox.GroupLabel
    ref={ref}
    data-slot="combobox-group-label"
    className={composeClassName(
      'sticky top-0 bg-surface z-10 px-3 py-1 font-label text-xs font-semibold text-on-surface-variant border-b border-outline-variant/40 select-none',
      className
    )}
    {...props}
  />
);
ComboboxGroupLabel.displayName = 'ComboboxGroupLabel';

export const ComboboxSeparator = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Separator> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Separator>> }) => (
  <BaseCombobox.Separator
    ref={ref}
    data-slot="combobox-separator"
    className={composeClassName('h-px my-1 bg-outline-variant/60 -mx-1', className)}
    {...props}
  />
);
ComboboxSeparator.displayName = 'ComboboxSeparator';

export const ComboboxChips = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Chips> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Chips>> }) => (
  <BaseCombobox.Chips
    ref={ref}
    data-slot="combobox-chips"
    className={composeClassName('flex flex-wrap items-center gap-2 p-1', className)}
    {...props}
  />
);
ComboboxChips.displayName = 'ComboboxChips';

export const ComboboxChip = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Chip> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Chip>> }) => (
  <BaseCombobox.Chip
    ref={ref}
    data-slot="combobox-chip"
    className={composeClassName(
      'inline-flex items-center gap-1 ps-2.5 pe-1 py-0.5 min-h-7 max-w-full rounded-sm text-xs font-medium bg-surface text-on-surface border border-outline select-none data-[disabled]:opacity-40',
      className
    )}
    {...props}
  />
);
ComboboxChip.displayName = 'ComboboxChip';

export const ComboboxChipRemove = ({ className, children, render, nativeButton, 'aria-label': ariaLabel = 'Remove', ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.ChipRemove> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.ChipRemove>> }) => (
  <BaseCombobox.ChipRemove
    ref={ref}
    data-slot="combobox-chip-remove"
    render={render}
    nativeButton={resolveNativeButton(render, nativeButton)}
    className={
      render
        ? className
        : composeClassName(
            'relative size-6 shrink-0 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring cursor-pointer transition-colors motion-reduce:transition-none after:absolute after:-inset-y-2.5 after:-inset-s-4 after:-inset-e-1 after:content-[\'\']',
            className
          )
    }
    aria-label={ariaLabel}
    {...props}
  >
    {children !== undefined ? (
      children
    ) : render ? undefined : (
      <Icon name="close" size="xs" aria-hidden="true" />
    )}
  </BaseCombobox.ChipRemove>
);
ComboboxChipRemove.displayName = 'ComboboxChipRemove';

export const ComboboxBackdrop = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Backdrop> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Backdrop>> }) => {
  const isScoped = React.useContext(ComboboxPortalScopeContext);

  return (
    <BaseCombobox.Backdrop
      ref={ref}
      data-slot="combobox-backdrop"
      className={composeClassName(
        cn(
          isScoped ? 'absolute inset-0' : 'fixed inset-0',
          'z-40 bg-on-surface/40 transition-opacity duration-[var(--duration-quick)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none'
        ),
        className
      )}
      {...props}
    />
  );
};
ComboboxBackdrop.displayName = 'ComboboxBackdrop';

export const ComboboxArrow = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Arrow> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Arrow>> }) => (
  <BaseCombobox.Arrow
    ref={ref}
    data-slot="combobox-arrow"
    className={composeClassName(
      [
        'z-10 fill-surface stroke-outline-variant',
        'data-[side=top]:bottom-[-5px] data-[side=bottom]:top-[-5px] data-[side=left]:right-[-7.5px] data-[side=right]:left-[-7.5px]',
        'data-[side=inline-start]:end-[-7.5px] data-[side=inline-end]:start-[-7.5px]',
        'data-[side=top]:rotate-180 data-[side=left]:rotate-90 data-[side=right]:-rotate-90',
        'data-[side=inline-start]:rotate-90 rtl:data-[side=inline-start]:-rotate-90 data-[side=inline-end]:-rotate-90 rtl:data-[side=inline-end]:rotate-90',
      ],
      className
    )}
    {...props}
  >
    {children ?? (
      <svg
        width="10"
        height="5"
        viewBox="0 0 10 5"
        className="block fill-surface stroke-outline-variant"
        aria-hidden="true"
      >
        <path d="M0 5 L5 0 L10 5" />
      </svg>
    )}
  </BaseCombobox.Arrow>
);
ComboboxArrow.displayName = 'ComboboxArrow';

export const ComboboxIcon = ({ className, children, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Icon> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Icon>> }) => (
  <BaseCombobox.Icon
    ref={ref}
    data-slot="combobox-icon"
    className={composeClassName('shrink-0 text-on-surface-variant', className)}
    {...props}
  >
    {children ?? <Icon name="unfold_more" size="md" aria-hidden="true" />}
  </BaseCombobox.Icon>
);
ComboboxIcon.displayName = 'ComboboxIcon';

export const ComboboxRow = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Row> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Row>> }) => (
  <BaseCombobox.Row ref={ref} data-slot="combobox-row" className={composeClassName('flex items-center gap-1', className)} {...props} />
);
ComboboxRow.displayName = 'ComboboxRow';

export const ComboboxStatus = ({ className, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseCombobox.Status> & { ref?: React.Ref<React.ComponentRef<typeof BaseCombobox.Status>> }) => (
  <BaseCombobox.Status ref={ref} data-slot="combobox-status" className={composeClassName('sr-only', className)} {...props} />
);
ComboboxStatus.displayName = 'ComboboxStatus';

export function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

// Compound Base UI exports
export const Combobox = Object.assign(ComboboxComponent, {
  Root: BaseCombobox.Root,
  Label: ComboboxLabel,
  Input: ComboboxInput,
  InputGroup: ComboboxInputGroup,
  Trigger: ComboboxTrigger,
  Clear: ComboboxClear,
  Icon: ComboboxIcon,
  Value: BaseCombobox.Value,
  Status: ComboboxStatus,
  Chips: ComboboxChips,
  Chip: ComboboxChip,
  ChipRemove: ComboboxChipRemove,
  Portal: ComboboxPortal,
  Backdrop: ComboboxBackdrop,
  Positioner: ComboboxPositioner,
  Popup: ComboboxPopup,
  Arrow: ComboboxArrow,
  Empty: ComboboxEmpty,
  List: ComboboxList,
  Row: ComboboxRow,
  Item: ComboboxItem,
  ItemIndicator: ComboboxItemIndicator,
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Separator: ComboboxSeparator,
  Collection: BaseCombobox.Collection,
  Content: ComboboxContent,
  useAnchor: useComboboxAnchor,
  useFilter: BaseCombobox.useFilter,
  useFilteredItems: BaseCombobox.useFilteredItems,
  createItems: BaseCombobox.createItems,
});

export type { BaseCombobox };
export const ComboboxRoot = BaseCombobox.Root;
export const ComboboxValue = BaseCombobox.Value;
export const ComboboxCollection = BaseCombobox.Collection;
export const useComboboxFilter = BaseCombobox.useFilter;
export const useComboboxFilteredItems = BaseCombobox.useFilteredItems;
export const createComboboxItems = BaseCombobox.createItems;

export default Combobox;
