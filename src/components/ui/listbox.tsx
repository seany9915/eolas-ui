'use client';

/**
 * Listbox primitive (@base-ui/react/listbox).
 *
 * Base UI Documentation: https://base-ui.com/react/components/listbox
 *
 * TAXONOMY & USAGE:
 * - Use Listbox for always-visible single- or multi-select option lists (`multiple={true | 'opt-in'}`),
 *   supporting Shift+Click / Shift+Arrow range selection, `activateOnFocus`, orientation, and typeahead.
 * - Inside standard HTML forms, prefer `<Select>` or `<Combobox>` instead — `Listbox` does not natively
 *   submit form values or integrate directly with `<Field>`.
 * - Follows DESIGN.md Tier B interactive controls: concentric `rounded-sm` options inside `rounded` `p-1`
 *   containers, 44px touch targets, AAA primary-container selection state, and reduced-motion fallbacks.
 */
import * as React from 'react';
import { ListboxPreview as BaseListbox } from '@base-ui/react/listbox';
import { Icon } from './icon';
import { ScrollArea } from './scroll-area';
import { cn, composeClassName, resolveNativeButton, useMergedRefs } from '@/lib/utils';

export type ListboxVariant = 'default' | 'plain';

const ListboxListRefContext = React.createContext<React.Ref<HTMLDivElement> | null>(null);
const ListboxOrientationContext = React.createContext<'vertical' | 'horizontal'>('vertical');
const ListboxListStyleContext = React.createContext<{ variant: ListboxVariant; scrollable: boolean }>({
  variant: 'default',
  scrollable: false,
});

export interface ListboxOption<Value = string> {
  /** Optional stable React key; recommended when `value` is an object. */
  key?: React.Key;
  value: Value;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Text string used for keyboard typeahead when `label` is a React node. */
  textLabel?: string;
  disabled?: boolean;
}

export interface ListboxGroupOption<Value = string> {
  label: string;
  options: ListboxOption<Value>[];
}

type ListboxOutputValue<Value, Multiple extends boolean | 'opt-in' | undefined> =
  Multiple extends true | 'opt-in' ? Value[] : Value;

export interface ListboxProps<
  Value = string,
  Multiple extends boolean | 'opt-in' | undefined = false,
> extends Omit<BaseListbox.Root.Props<Value, Multiple>, 'onValueChange'> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  options?: ListboxOption<Value>[];
  groups?: ListboxGroupOption<Value>[];
  onValueChange?: (
    value: ListboxOutputValue<Value, Multiple> | (Multiple extends true | 'opt-in' ? never : null),
    eventDetails: BaseListbox.Root.ChangeEventDetails
  ) => void;
  onChange?: (
    value: ListboxOutputValue<Value, Multiple> | (Multiple extends true | 'opt-in' ? never : null)
  ) => void;
  variant?: ListboxVariant;
  scrollable?: boolean;
  scrollAreaClassName?: string;
  listClassName?: BaseListbox.List.Props['className'];
  /** Accessible name for the list when no visible `label` is rendered. */
  'aria-label'?: string;
  /** References an external label or heading ID for the list. */
  'aria-labelledby'?: string;
  /** References an external description ID for the list. */
  'aria-describedby'?: string;
  className?: string;
}

function getOptionKey<Value>(opt: ListboxOption<Value>, index: number): React.Key {
  if (opt.key !== undefined) return opt.key;
  if (typeof opt.value === 'object' && opt.value !== null) return index;
  return String(opt.value);
}

export function ListboxComponent<
  Value = string,
  Multiple extends boolean | 'opt-in' | undefined = false,
>({
  label,
  description,
  options,
  groups,
  value,
  defaultValue,
  onValueChange,
  onChange,
  onItemHighlighted,
  multiple,
  activateOnFocus,
  orientation = 'vertical',
  disabled,
  variant = 'default',
  scrollable = false,
  scrollAreaClassName,
  listClassName,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  className,
  children,
  ref,
}: ListboxProps<Value, Multiple> & { ref?: React.Ref<HTMLDivElement> }): React.JSX.Element {
  const generatedId = React.useId();
  const descriptionId = description ? `listbox-${generatedId}-desc` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(' ') || undefined;

  const handleValueChange = (
    nextVal: ListboxOutputValue<Value, Multiple> | (Multiple extends true | 'opt-in' ? never : null),
    details: BaseListbox.Root.ChangeEventDetails
  ) => {
    onValueChange?.(nextVal, details);
    onChange?.(nextVal);
  };

  // Compound mode when caller provides children
  if (children) {
    return (
      <ListboxListRefContext.Provider value={ref ?? null}>
        <ListboxOrientationContext.Provider value={orientation}>
          <BaseListbox.Root<Value, Multiple>
            value={value}
            defaultValue={defaultValue}
            onValueChange={handleValueChange}
            onItemHighlighted={onItemHighlighted}
            multiple={multiple}
            activateOnFocus={activateOnFocus}
            orientation={orientation}
            disabled={disabled}
          >
            {className ? <div className={className}>{children}</div> : children}
          </BaseListbox.Root>
        </ListboxOrientationContext.Provider>
      </ListboxListRefContext.Provider>
    );
  }

  return (
    <ListboxOrientationContext.Provider value={orientation}>
      <BaseListbox.Root<Value, Multiple>
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        onItemHighlighted={onItemHighlighted}
        multiple={multiple}
        activateOnFocus={activateOnFocus}
        orientation={orientation}
        disabled={disabled}
      >
        <div className={cn('flex flex-col gap-1.5 w-full', className)}>
          {label && <ListboxLabel>{label}</ListboxLabel>}
          {description && (
            <p id={descriptionId} className="text-sm text-on-surface-variant inverted:text-on-neutral/80 font-sans">
              {description}
            </p>
          )}
          <ListboxList
            ref={ref}
            variant={variant}
            scrollable={scrollable}
            scrollAreaClassName={scrollAreaClassName}
            {...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})}
            {...(ariaLabelledBy !== undefined ? { 'aria-labelledby': ariaLabelledBy } : {})}
            {...(describedBy !== undefined ? { 'aria-describedby': describedBy } : {})}
            className={listClassName}
          >
            {groups
              ? groups.map((group) => (
                  <ListboxGroup key={group.label}>
                    {group.label && <ListboxGroupLabel>{group.label}</ListboxGroupLabel>}
                    {group.options.map((opt, index) => (
                      <ListboxItem
                        key={getOptionKey(opt, index)}
                        value={opt.value}
                        label={opt.textLabel ?? (typeof opt.label === 'string' ? opt.label : undefined)}
                        description={opt.description}
                        disabled={opt.disabled}
                      >
                        {opt.label}
                      </ListboxItem>
                    ))}
                  </ListboxGroup>
                ))
              : options?.map((opt, index) => (
                  <ListboxItem
                    key={getOptionKey(opt, index)}
                    value={opt.value}
                    label={opt.textLabel ?? (typeof opt.label === 'string' ? opt.label : undefined)}
                    description={opt.description}
                    disabled={opt.disabled}
                  >
                    {opt.label}
                  </ListboxItem>
                ))}
          </ListboxList>
        </div>
      </BaseListbox.Root>
    </ListboxOrientationContext.Provider>
  );
}
ListboxComponent.displayName = 'Listbox';

export function ListboxRoot<
  Value = string,
  Multiple extends boolean | 'opt-in' | undefined = false,
>({ orientation = 'vertical', children, ...props }: BaseListbox.Root.Props<Value, Multiple>): React.JSX.Element {
  return (
    <ListboxOrientationContext.Provider value={orientation}>
      <BaseListbox.Root<Value, Multiple> orientation={orientation} {...props}>
        {children}
      </BaseListbox.Root>
    </ListboxOrientationContext.Provider>
  );
}
ListboxRoot.displayName = 'ListboxRoot';

export interface ListboxLabelProps extends BaseListbox.Label.Props {}

export const ListboxLabel = ({
  className,
  ref,
  ...props
}: ListboxLabelProps & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseListbox.Label
    ref={ref}
    data-slot="listbox-label"
    className={composeClassName(
      'font-label text-sm font-semibold text-on-surface inverted:text-on-neutral cursor-pointer select-none',
      className
    )}
    {...props}
  />
);
ListboxLabel.displayName = 'ListboxLabel';

export interface ListboxListProps extends BaseListbox.List.Props {
  variant?: ListboxVariant;
  scrollable?: boolean;
  scrollAreaClassName?: string;
}

export const ListboxList = ({
  className,
  variant = 'default',
  scrollable = false,
  scrollAreaClassName,
  ref,
  ...props
}: ListboxListProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const rootListRef = React.useContext(ListboxListRefContext);
  const mergedRef = useMergedRefs(rootListRef, ref);
  const listStyleContext = React.useMemo(() => ({ variant, scrollable }), [variant, scrollable]);

  const listNode = (
    <ListboxListStyleContext.Provider value={listStyleContext}>
      <BaseListbox.List
        ref={mergedRef}
        data-slot="listbox-list"
        data-surface={!scrollable && variant === 'default' ? 'default' : undefined}
        className={composeClassName(
          [
            'flex flex-col gap-1 p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            'data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap',
            'data-[disabled]:opacity-50',
            scrollable && 'pe-1.5',
            !scrollable && variant === 'default' && 'rounded border border-outline-variant bg-surface',
          ],
          className
        )}
        {...props}
      />
    </ListboxListStyleContext.Provider>
  );

  if (!scrollable) {
    return listNode;
  }

  return (
    <ScrollArea
      data-surface={variant === 'default' ? 'default' : undefined}
      className={cn(
        'min-h-0 max-h-72',
        variant === 'default' && 'rounded border border-outline-variant bg-surface',
        scrollAreaClassName
      )}
      viewportClassName="overscroll-contain scroll-py-1"
      viewportProps={{ tabIndex: -1 }}
    >
      {listNode}
    </ScrollArea>
  );
};
ListboxList.displayName = 'ListboxList';

export interface ListboxItemIndicatorProps extends BaseListbox.ItemIndicator.Props {}

export const ListboxItemIndicator = ({
  className,
  children,
  keepMounted,
  ref,
  ...props
}: ListboxItemIndicatorProps & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BaseListbox.ItemIndicator
    ref={ref}
    data-slot="listbox-item-indicator"
    keepMounted={keepMounted}
    className={composeClassName(
      [
        'shrink-0 text-primary flex items-center justify-center',
        keepMounted && 'opacity-0 data-[selected]:opacity-100 transition-opacity duration-[var(--duration-quick)] motion-reduce:transition-none',
      ],
      className
    )}
    {...props}
  >
    {children ?? <Icon name="check" size="xs" aria-hidden="true" />}
  </BaseListbox.ItemIndicator>
);
ListboxItemIndicator.displayName = 'ListboxItemIndicator';

export interface ListboxItemProps extends BaseListbox.Item.Props {
  indicatorPosition?: 'start' | 'end';
  showIndicator?: boolean;
  indicator?: React.ReactNode;
  description?: React.ReactNode;
}

export const ListboxItem = ({
  className,
  children,
  indicatorPosition = 'end',
  showIndicator = true,
  indicator,
  description,
  render,
  nativeButton,
  ref,
  ...props
}: ListboxItemProps & { ref?: React.Ref<HTMLElement> }) => {
  const orientation = React.useContext(ListboxOrientationContext);
  const isSimpleChild = typeof children === 'string' || typeof children === 'number';
  const hasItemIndicator = React.useMemo(() => {
    return React.Children.toArray(children).some((child) => {
      if (!React.isValidElement(child)) return false;
      const type = child.type;
      const displayName =
        type !== null && (typeof type === 'object' || typeof type === 'function') && 'displayName' in type
          ? (type as { displayName?: string }).displayName
          : undefined;
      const elementProps =
        typeof child.props === 'object' && child.props !== null
          ? (child.props as Record<string, unknown>)
          : null;
      return (
        type === ListboxItemIndicator ||
        type === BaseListbox.ItemIndicator ||
        displayName === 'ListboxItemIndicator' ||
        elementProps?.['data-slot'] === 'listbox-item-indicator'
      );
    });
  }, [children]);

  return (
    <BaseListbox.Item
      ref={ref}
      data-slot="listbox-item"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      className={
        render
          ? className
          : composeClassName(
              [
                'group/listbox-item relative flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] rounded-sm font-sans text-sm font-medium text-on-surface cursor-pointer select-none outline-none transition-colors motion-reduce:transition-none',
                'hover:bg-state-hover data-[highlighted]:bg-state-hover data-[highlighted]:text-on-surface',
                'data-[selected]:bg-primary-container data-[selected]:text-on-primary-container data-[selected]:font-semibold',
                'data-[selected]:hover:bg-primary-container data-[selected]:hover:text-on-primary-container data-[selected]:data-[highlighted]:bg-primary-container data-[selected]:data-[highlighted]:text-on-primary-container',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
                'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent',
                indicatorPosition === 'start' && 'flex-row-reverse justify-end',
              ],
              className
            )
      }
      {...props}
    >
      {description ? (
        <span className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span className="truncate">{children}</span>
          <span className="text-xs font-normal text-on-surface-variant group-data-[selected]/listbox-item:text-on-primary-container/80">
            {description}
          </span>
        </span>
      ) : hasItemIndicator || !isSimpleChild || render ? (
        children
      ) : (
        <span className="truncate flex-1">{children}</span>
      )}
      {showIndicator && !hasItemIndicator && !render && (
        <ListboxItemIndicator keepMounted={orientation === 'horizontal'}>
          {indicator}
        </ListboxItemIndicator>
      )}
    </BaseListbox.Item>
  );
};
ListboxItem.displayName = 'ListboxItem';

export interface ListboxGroupProps extends BaseListbox.Group.Props {}

export const ListboxGroup = ({
  className,
  ref,
  ...props
}: ListboxGroupProps & { ref?: React.Ref<HTMLDivElement> }) => (
  <BaseListbox.Group
    ref={ref}
    data-slot="listbox-group"
    className={composeClassName('flex flex-col gap-1 py-1', className)}
    {...props}
  />
);
ListboxGroup.displayName = 'ListboxGroup';

export interface ListboxGroupLabelProps extends BaseListbox.GroupLabel.Props {}

export const ListboxGroupLabel = ({
  className,
  ref,
  ...props
}: ListboxGroupLabelProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const { variant, scrollable } = React.useContext(ListboxListStyleContext);

  return (
    <BaseListbox.GroupLabel
      ref={ref}
      data-slot="listbox-group-label"
      className={composeClassName(
        [
          'px-3 py-1 font-label text-xs font-semibold text-on-surface-variant border-b border-outline-variant/40 select-none',
          scrollable && 'sticky top-0 z-10',
          variant === 'default' ? 'bg-surface' : 'bg-transparent',
        ],
        className
      )}
      {...props}
    />
  );
};
ListboxGroupLabel.displayName = 'ListboxGroupLabel';

// Compound export mapping Base UI primitives & styled composites
export const Listbox = Object.assign(ListboxComponent, {
  Root: ListboxRoot,
  Label: ListboxLabel,
  List: ListboxList,
  Item: ListboxItem,
  ItemIndicator: ListboxItemIndicator,
  Group: ListboxGroup,
  GroupLabel: ListboxGroupLabel,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseListbox };

export default Listbox;
