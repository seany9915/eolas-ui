'use client';

/**
 * Collapsible primitive (@base-ui/react/collapsible).
 *
 * Base UI Documentation: https://base-ui.com/react/components/collapsible
 *
 * TAXONOMY & USAGE:
 * - Use Collapsible for an interactive disclosure element that shows or hides a single panel.
 * - Supports browser in-page search (hiddenUntilFound / hidden="until-found").
 * - Follows DESIGN.md Tier B interactive controls: concentric radius, floating 2px focus ring,
 *   WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets, and motion restraint.
 */
import * as React from 'react';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';
import { Icon } from './icon';

interface CollapsibleContextValue {
  hiddenUntilFound?: boolean;
  keepMounted?: boolean;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue>({});
export const useCollapsibleContext = () => React.useContext(CollapsibleContext);

export interface CollapsibleProps extends React.ComponentPropsWithoutRef<typeof BaseCollapsible.Root> {
  title?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean, eventDetails?: BaseCollapsible.Root.ChangeEventDetails) => void;
  disabled?: boolean;
  hiddenUntilFound?: boolean;
  keepMounted?: boolean;
  variant?: 'card' | 'unstyled';
}

export interface CollapsiblePanelProps extends React.ComponentPropsWithoutRef<typeof BaseCollapsible.Panel> {
  children?: React.ReactNode;
  contentClassName?: string;
  unstyled?: boolean;
}

export const CollapsiblePanel = ({ children, className, contentClassName, unstyled = false, hiddenUntilFound, keepMounted, ref, ...props }: CollapsiblePanelProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const context = React.useContext(CollapsibleContext);
    const resolvedHiddenUntilFound = hiddenUntilFound ?? context.hiddenUntilFound;
    const resolvedKeepMounted = keepMounted ?? context.keepMounted;

    return (
      <BaseCollapsible.Panel
        ref={ref}
        data-slot="collapsible-content"
        hiddenUntilFound={resolvedHiddenUntilFound}
        keepMounted={resolvedKeepMounted}
        className={composeClassName(
          "overflow-hidden h-[var(--collapsible-panel-height)] transition-[height] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[starting-style]:h-0 data-[ending-style]:h-0 [&[hidden]:not([hidden='until-found'])]:hidden",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            unstyled
              ? ''
              : 'pt-3 border-t border-outline-variant/40 font-sans text-sm text-on-surface-variant leading-relaxed',
            contentClassName
          )}
        >
          {children}
        </div>
      </BaseCollapsible.Panel>
    );
  };
CollapsiblePanel.displayName = 'CollapsiblePanel';

export const CollapsibleContent = CollapsiblePanel;
export type CollapsibleContentProps = CollapsiblePanelProps;

export interface CollapsibleTriggerProps extends React.ComponentPropsWithoutRef<typeof BaseCollapsible.Trigger> {
  children?: React.ReactNode;
  hideChevron?: boolean;
}

export const CollapsibleTrigger = ({ children, className, hideChevron, render, nativeButton, ref, ...props }: CollapsibleTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const shouldShowChevron = hideChevron !== undefined ? !hideChevron : !render;
    return (
      <BaseCollapsible.Trigger
        ref={ref}
        data-slot="collapsible-trigger"
        render={render}
        nativeButton={resolveNativeButton(render, nativeButton)}
        className={
          render
            ? className
            : composeClassName(
                cn(
                  'flex items-center justify-between w-full min-h-[44px] font-heading text-sm font-semibold text-on-surface hover:text-primary transition-colors motion-reduce:transition-none cursor-pointer text-start group rounded',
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
            size="md"
            className="text-on-surface-variant group-data-[panel-open]:rotate-180 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none shrink-0"
            aria-hidden="true"
          />
        )}
      </BaseCollapsible.Trigger>
    );
  };
CollapsibleTrigger.displayName = 'CollapsibleTrigger';

const CollapsibleComponent = ({
  title,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  disabled,
  hiddenUntilFound,
  keepMounted,
  variant,
  className,
  ref,
  ...props
}: CollapsibleProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const isCard = variant === 'card' || (variant === undefined && Boolean(title));

  const collapsibleContextValue = React.useMemo(
    () => ({ hiddenUntilFound, keepMounted }),
    [hiddenUntilFound, keepMounted]
  );

  return (
    <CollapsibleContext.Provider value={collapsibleContextValue}>
      <BaseCollapsible.Root
        ref={ref}
        data-slot="collapsible"
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
        disabled={disabled}
        className={composeClassName(
          cn(
            'w-full',
            isCard &&
              'rounded-lg bg-surface border border-transparent p-4 shadow-card forced-colors:border-[CanvasText]'
          ),
          className
        )}
        {...props}
      >
        {title ? (
          <>
            <CollapsibleTrigger>
              <span>{title}</span>
            </CollapsibleTrigger>
            <CollapsiblePanel>
              {children}
            </CollapsiblePanel>
          </>
        ) : (
          children
        )}
      </BaseCollapsible.Root>
    </CollapsibleContext.Provider>
  );
};
CollapsibleComponent.displayName = 'Collapsible';

// Compound export mapping Base UI primitives
export const Collapsible = Object.assign(CollapsibleComponent, {
  Root: CollapsibleComponent,
  Trigger: CollapsibleTrigger,
  Panel: CollapsiblePanel,
  Content: CollapsibleContent,
});

// Re-export Base UI primitives for compound composition
export { BaseCollapsible };
export const CollapsibleRoot = CollapsibleComponent;
export const CollapsiblePrimitive = BaseCollapsible.Root;
export const CollapsibleTriggerPrimitive = BaseCollapsible.Trigger;
export const CollapsiblePanelPrimitive = BaseCollapsible.Panel;
export default Collapsible;
