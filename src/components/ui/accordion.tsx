'use client';

/**
 * Accordion primitive (@base-ui/react/accordion).
 *
 * Base UI Documentation: https://base-ui.com/react/components/accordion
 *
 * TAXONOMY & USAGE:
 * - Use Accordion for vertically stacked disclosure panels where one or more
 *   sections can be expanded at a time.
 * - Supports browser in-page search (hiddenUntilFound / hidden="until-found").
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   WCAG 2.2 SC 2.5.8 compliant 44x44px/48x48px touch targets, and motion restraint.
 */
import * as React from 'react';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';
import { Icon } from './icon';

export interface AccordionItemData {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionItemProps extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Item> {
  children?: React.ReactNode;
}

export const AccordionItem = ({ className, children, ref, ...props }: AccordionItemProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseAccordion.Item
      ref={ref}
      data-slot="accordion-item"
      className={composeClassName('w-full border-b border-outline-variant last:border-b-0', className)}
      {...props}
    >
      {children}
    </BaseAccordion.Item>
  );
AccordionItem.displayName = 'AccordionItem';

export interface AccordionHeaderProps extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Header> {
  children?: React.ReactNode;
}

export const AccordionHeader = ({ className, children, ref, ...props }: AccordionHeaderProps & { ref?: React.Ref<HTMLHeadingElement> }) => (
    <BaseAccordion.Header
      ref={ref}
      data-slot="accordion-header"
      className={composeClassName('flex w-full', className)}
      {...props}
    >
      {children}
    </BaseAccordion.Header>
  );
AccordionHeader.displayName = 'AccordionHeader';

export interface AccordionTriggerProps extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Trigger> {
  children: React.ReactNode;
  hideChevron?: boolean;
}

export const AccordionTrigger = ({ children, className, hideChevron, render, nativeButton, ref, ...props }: AccordionTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const shouldShowChevron = hideChevron !== undefined ? !hideChevron : !render;
    return (
      <BaseAccordion.Trigger
        ref={ref}
        data-slot="accordion-trigger"
        render={render}
        nativeButton={resolveNativeButton(render, nativeButton)}
        className={
          render
            ? className
            : composeClassName(
                cn(
                  'flex items-center justify-between w-full py-4 min-h-[48px] font-heading text-base font-semibold text-on-surface hover:text-primary transition-colors motion-reduce:transition-none cursor-pointer text-start group rounded',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                  'disabled:cursor-not-allowed disabled:opacity-50'
                ),
                className
              )
        }
        {...props}
      >
        {children}
        {shouldShowChevron && (
          <Icon
            name="expand_more"
            size="lg"
            className="text-on-surface-variant group-data-[panel-open]:rotate-180 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none shrink-0"
            aria-hidden="true"
          />
        )}
      </BaseAccordion.Trigger>
    );
  };
AccordionTrigger.displayName = 'AccordionTrigger';

export interface AccordionPanelProps extends React.ComponentPropsWithoutRef<typeof BaseAccordion.Panel> {
  children?: React.ReactNode;
  contentClassName?: string;
  unstyled?: boolean;
}

export const AccordionPanel = ({ children, className, contentClassName, unstyled = false, ref, ...props }: AccordionPanelProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <BaseAccordion.Panel
      ref={ref}
      data-slot="accordion-content"
      className={composeClassName(
        "overflow-hidden h-[var(--accordion-panel-height)] transition-[height] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[starting-style]:h-0 data-[ending-style]:h-0 [&[hidden]:not([hidden='until-found'])]:hidden",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          unstyled
            ? ''
            : 'pb-4 font-sans text-base text-on-surface-variant leading-relaxed',
          contentClassName
        )}
      >
        {children}
      </div>
    </BaseAccordion.Panel>
  );
AccordionPanel.displayName = 'AccordionPanel';

export const AccordionContent = AccordionPanel;
export type AccordionContentProps = AccordionPanelProps;

export interface AccordionProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseAccordion.Root>, 'value' | 'defaultValue' | 'onValueChange'> {
  items?: AccordionItemData[];
  level?: 1 | 2;
  value?: string | readonly string[] | null;
  defaultValue?: string | readonly string[] | null;
  onValueChange?: (value: string | string[], eventDetails?: BaseAccordion.Root.ChangeEventDetails) => void;
  multiple?: boolean;
  type?: 'single' | 'multiple';
  collapsible?: boolean;
  /**
   * Deprecated following the W3C APG guidance update to remove roving focus.
   * Tab order is now standard across items.
   * @deprecated
   */
  orientation?: 'horizontal' | 'vertical';
  /**
   * Deprecated following the W3C APG guidance update to remove roving focus.
   * Tab order is now standard across items.
   * @deprecated
   */
  loopFocus?: boolean;
  disabled?: boolean;
  hiddenUntilFound?: boolean;
  keepMounted?: boolean;
  children?: React.ReactNode;
}

const AccordionComponent = ({
  items,
  level = 1,
  value,
  defaultValue,
  onValueChange,
  multiple,
  type,
  collapsible,
  orientation,
  loopFocus,
  disabled,
  hiddenUntilFound,
  keepMounted,
  children,
  className,
  ref,
  ...props
}: AccordionProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const isMultiple = type ? type === 'multiple' : !!multiple;

  const normalizedValue = React.useMemo(() => {
    if (value === undefined) return undefined;
    if (value === null) return [];
    return typeof value === 'string' ? [value] : [...value];
  }, [value]);

  const normalizedDefaultValue = React.useMemo(() => {
    if (defaultValue === undefined) return undefined;
    if (defaultValue === null) return [];
    return typeof defaultValue === 'string' ? [defaultValue] : [...defaultValue];
  }, [defaultValue]);

  const handleValueChange = React.useCallback(
    (val: string[], eventDetails: BaseAccordion.Root.ChangeEventDetails) => {
      // Base UI accordions always allow closing; honor collapsible={false} by cancelling the close.
      if (!isMultiple && collapsible === false && val.length === 0) {
        eventDetails.cancel();
        return;
      }
      if (onValueChange) {
        if (!isMultiple && type === 'single') {
          onValueChange(val[val.length - 1] ?? '', eventDetails);
        } else {
          onValueChange(val, eventDetails);
        }
      }
    },
    [onValueChange, isMultiple, type, collapsible]
  );

  return (
    <BaseAccordion.Root
      ref={ref}
      data-slot="accordion"
      value={normalizedValue}
      defaultValue={normalizedDefaultValue}
      onValueChange={handleValueChange}
      multiple={isMultiple}
      orientation={orientation}
      loopFocus={loopFocus}
      disabled={disabled}
      hiddenUntilFound={hiddenUntilFound}
      keepMounted={keepMounted}
      className={composeClassName(
        cn(
          'w-full',
          level === 2 &&
            'p-4 rounded-lg bg-surface border-none shadow-card forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText]'
        ),
        className
      )}
      {...props}
    >
      {children
        ? children
        : items?.map((item, idx) => (
            <BaseAccordion.Item
              key={item.id}
              data-slot="accordion-item"
              value={item.id}
              disabled={item.disabled}
              className={cn(
                'w-full',
                level === 1 && idx < (items?.length ?? 0) - 1 && 'border-b border-outline-variant',
                level === 2 && idx < (items?.length ?? 0) - 1 && 'border-b border-outline-variant/60'
              )}
            >
              <BaseAccordion.Header data-slot="accordion-header" className="flex">
                <AccordionTrigger>{item.title}</AccordionTrigger>
              </BaseAccordion.Header>
              <AccordionPanel>{item.content}</AccordionPanel>
            </BaseAccordion.Item>
          ))}
    </BaseAccordion.Root>
  );
};
AccordionComponent.displayName = 'Accordion';

// Compound export mapping Base UI primitives
export const Accordion = Object.assign(AccordionComponent, {
  Root: AccordionComponent,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Panel: AccordionPanel,
  Content: AccordionContent,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseAccordion };
export const AccordionRoot = AccordionComponent;
export default Accordion;
