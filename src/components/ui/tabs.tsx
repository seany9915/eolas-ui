'use client';

/**
 * Tabs primitive (@base-ui/react/tabs).
 *
 * Base UI Documentation: https://base-ui.com/react/components/tabs
 *
 * TAXONOMY & USAGE:
 * - Use Tabs for switching between mutually exclusive views/panels within the SAME page or context (role="tablist", role="tab", role="tabpanel").
 * - Do NOT use Tabs for site-wide navigation or URL page routing (use NavigationMenu or standard link anchors `<nav>` instead).
 * - Do NOT use Tabs for state/mode option toggles that don't switch separate DOM content panels (use ToggleGroup instead).
 * - Segmented container uses `rounded` (0.5rem / 8px) and segmented tabs use `rounded-sm` (0.25rem / 4px) per concentric radius law ($R_{outer} = R_{inner} + padding = 4px + 4px = 8px$).
 * - Line tabs use `rounded-t-sm` (0.25rem / 4px) with bottom underline or floating active indicator.
 * - Enforces WCAG 2.2 SC 2.5.8 compliant 44x44px touch targets on interactive tabs.
 */
import * as React from 'react';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { cn, resolveNativeButton, useMergedRefs } from '@/lib/utils';
import { Icon } from './icon';
import { useHorizontalScrollFade } from '@/lib/use-horizontal-scroll-fade';

export type TabValue = string | number | null;

export interface TabItemData<Value extends TabValue = string> {
  id?: string;
  value?: Value;
  label: React.ReactNode;
  icon?: string;
  content?: React.ReactNode;
  disabled?: boolean;
}

export type TabItem<Value extends TabValue = string> = TabItemData<Value>;

export type TabsVariant =
  | 'default'
  | 'line'
  | 'underline'
  | 'pills'
  | 'pill'
  | 'contained'
  | 'segmented'
  | 'segment'
  | 'unstyled';
export type TabsColorRole = 'primary' | 'secondary';
export type TabsSize = 'sm' | 'md' | 'lg';

interface TabsContextValue {
  variant: TabsVariant;
  colorRole: TabsColorRole;
  size: TabsSize;
  orientation: 'horizontal' | 'vertical';
  showIndicator: boolean;
  bordered: boolean;
  activateOnFocus?: boolean;
  loopFocus?: boolean;
  renderBeforeHydration?: boolean;
  indicatorClassName?: string;
  hiddenUntilFound?: boolean;
  indicatorReady?: boolean;
}

const TabsContext = React.createContext<TabsContextValue>({
  variant: 'line',
  colorRole: 'primary',
  size: 'md',
  orientation: 'horizontal',
  showIndicator: true,
  bordered: true,
});

function getTabsIndicatorClassName({
  variant,
  colorRole,
  indicatorReady,
  className,
}: {
  variant: TabsVariant;
  colorRole: TabsColorRole;
  indicatorReady: boolean;
  className?: string;
}): string {
  const isPills = variant === 'pills' || variant === 'pill';
  const isContained =
    variant === 'contained' || variant === 'segmented' || variant === 'segment';

  const transitionClass = indicatorReady
    ? 'transition-[translate,width,height] duration-[var(--duration-fast)] ease-[var(--ease-standard)]'
    : 'transition-none';

  if (isContained) {
    return cn(
      'absolute rounded-sm z-0 pointer-events-none motion-reduce:transition-none',
      colorRole === 'secondary' ? 'bg-secondary' : 'bg-primary',
      'inverted:bg-on-neutral',
      transitionClass,
      'data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:translate-x-[var(--active-tab-left)] data-[orientation=horizontal]:w-[var(--active-tab-width)] data-[orientation=horizontal]:inset-y-1',
      'data-[orientation=vertical]:top-0 data-[orientation=vertical]:translate-y-[var(--active-tab-top)] data-[orientation=vertical]:h-[var(--active-tab-height)] data-[orientation=vertical]:inset-x-1',
      className
    );
  }

  if (isPills) {
    return cn(
      'absolute rounded-full z-0 pointer-events-none motion-reduce:transition-none',
      colorRole === 'secondary' ? 'bg-secondary-container' : 'bg-primary-container',
      transitionClass,
      'data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:translate-x-[var(--active-tab-left)] data-[orientation=horizontal]:w-[var(--active-tab-width)] data-[orientation=horizontal]:inset-y-1',
      'data-[orientation=vertical]:top-0 data-[orientation=vertical]:translate-y-[var(--active-tab-top)] data-[orientation=vertical]:h-[var(--active-tab-height)] data-[orientation=vertical]:inset-x-1',
      className
    );
  }

  return cn(
    'absolute rounded-none z-10 pointer-events-none motion-reduce:transition-none forced-colors:bg-[Highlight]',
    colorRole === 'secondary' ? 'bg-secondary' : 'bg-primary',
    'inverted:bg-on-neutral',
    transitionClass,
    'data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:translate-x-[var(--active-tab-left)] data-[orientation=horizontal]:w-[var(--active-tab-width)] data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:h-[2px]',
    'data-[orientation=vertical]:top-0 data-[orientation=vertical]:translate-y-[var(--active-tab-top)] data-[orientation=vertical]:h-[var(--active-tab-height)] data-[orientation=vertical]:end-0 data-[orientation=vertical]:w-[2px]',
    className
  );
}

function hasExplicitTabsIndicator(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return false;
    if (child.type === React.Fragment) return hasExplicitTabsIndicator(child.props.children);
    if (child.type === TabsIndicator || child.type === BaseTabs.Indicator) return true;
    const displayName =
      (typeof child.type === 'object' || typeof child.type === 'function') &&
      'displayName' in child.type
        ? (child.type as { displayName?: string }).displayName
        : undefined;
    return displayName === 'TabsIndicator';
  });
}

export interface TabsRootProps<Value extends TabValue = TabValue>
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseTabs.Root>, 'value' | 'defaultValue' | 'onValueChange'> {
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value, eventDetails: BaseTabs.Root.ChangeEventDetails) => void;
  orientation?: 'horizontal' | 'vertical';
  variant?: TabsVariant;
  colorRole?: TabsColorRole;
  size?: TabsSize;
  showIndicator?: boolean;
  bordered?: boolean;
  activateOnFocus?: boolean;
  loopFocus?: boolean;
  renderBeforeHydration?: boolean;
  indicatorClassName?: string;
  hiddenUntilFound?: boolean;
}

export const TabsRoot = (
    {
      variant = 'line',
      colorRole = 'primary',
      size = 'md',
      orientation = 'horizontal',
      showIndicator = true,
      bordered = true,
      activateOnFocus,
      loopFocus,
      renderBeforeHydration,
      indicatorClassName,
      hiddenUntilFound,
      children,
      className,
      value,
      defaultValue,
      onValueChange,
      ref,
      ...props
    }: TabsRootProps<TabValue> & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const tabsContextValue = React.useMemo(
      () => ({
        variant,
        colorRole,
        size,
        orientation,
        showIndicator,
        bordered,
        activateOnFocus,
        loopFocus,
        renderBeforeHydration,
        indicatorClassName,
        hiddenUntilFound,
      }),
      [
        variant,
        colorRole,
        size,
        orientation,
        showIndicator,
        bordered,
        activateOnFocus,
        loopFocus,
        renderBeforeHydration,
        indicatorClassName,
        hiddenUntilFound,
      ]
    );
    return (
      <TabsContext.Provider value={tabsContextValue}>
        <BaseTabs.Root
          ref={ref}
          data-slot="tabs"
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          orientation={orientation}
          className={(state) =>
            cn(
              'flex',
              orientation === 'vertical' ? 'flex-row gap-6 items-start' : 'flex-col',
              typeof className === 'function' ? className(state) : className
            )
          }
          {...props}
        >
          {children}
        </BaseTabs.Root>
      </TabsContext.Provider>
    );
  };
TabsRoot.displayName = 'TabsRoot';

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.List> {
  variant?: TabsVariant;
  colorRole?: TabsColorRole;
  size?: TabsSize;
  showIndicator?: boolean;
  bordered?: boolean;
  renderBeforeHydration?: boolean;
  indicatorClassName?: string;
}

export const TabsList = (
    {
      children,
      activateOnFocus,
      loopFocus,
      variant,
      colorRole,
      size,
      showIndicator,
      bordered,
      renderBeforeHydration,
      indicatorClassName,
      className,
      ref,
      ...props
    }: TabsListProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const parentContext = React.useContext(TabsContext);
    const effectiveVariant = variant ?? parentContext.variant ?? 'line';
    const effectiveColorRole = colorRole ?? parentContext.colorRole ?? 'primary';
    const effectiveSize = size ?? parentContext.size ?? 'md';
    const effectiveShowIndicator = showIndicator ?? parentContext.showIndicator ?? true;
    const effectiveBordered = bordered ?? parentContext.bordered ?? true;
    const effectiveActivateOnFocus = activateOnFocus ?? parentContext.activateOnFocus ?? false;
    const effectiveLoopFocus = loopFocus ?? parentContext.loopFocus ?? true;
    const effectiveRenderBeforeHydration =
      renderBeforeHydration ?? parentContext.renderBeforeHydration ?? false;
    const effectiveIndicatorClassName = indicatorClassName ?? parentContext.indicatorClassName;
    const isPills = effectiveVariant === 'pills' || effectiveVariant === 'pill';
    const isContained =
      effectiveVariant === 'contained' ||
      effectiveVariant === 'segmented' ||
      effectiveVariant === 'segment';
    const enableScrollCue =
      effectiveVariant !== 'unstyled' && parentContext.orientation === 'horizontal';
    const { ref: listRef } = useHorizontalScrollFade<HTMLDivElement>(ref, {
      disabled: !enableScrollCue,
    });
    const [indicatorReady, setIndicatorReady] = React.useState(false);

    React.useEffect(() => {
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setIndicatorReady(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }, []);

    const tabsListContextValue = React.useMemo(
      () => ({
        ...parentContext,
        variant: effectiveVariant,
        colorRole: effectiveColorRole,
        size: effectiveSize,
        orientation: parentContext.orientation,
        showIndicator: effectiveShowIndicator,
        bordered: effectiveBordered,
        renderBeforeHydration: effectiveRenderBeforeHydration,
        indicatorClassName: effectiveIndicatorClassName,
        indicatorReady,
      }),
      [
        parentContext,
        effectiveVariant,
        effectiveColorRole,
        effectiveSize,
        effectiveShowIndicator,
        effectiveBordered,
        effectiveRenderBeforeHydration,
        effectiveIndicatorClassName,
        indicatorReady,
      ]
    );

    const explicitIndicatorPresent = hasExplicitTabsIndicator(children);

    return (
      <TabsContext.Provider value={tabsListContextValue}>
        <BaseTabs.List
          ref={listRef}
          data-slot="tabs-list"
          activateOnFocus={effectiveActivateOnFocus}
          loopFocus={effectiveLoopFocus}
          className={(state) =>
            cn(
              'relative flex items-center',
              effectiveVariant === 'unstyled'
                ? ''
                : isContained
                  ? cn(
                      'p-1 rounded bg-surface-container-high border border-outline-variant inverted:bg-on-neutral/12 inverted:border-on-neutral/25 gap-1 w-max max-w-full overflow-x-auto overflow-y-hidden scrollbar-none select-none data-[orientation=vertical]:flex-col data-[orientation=vertical]:w-max data-[orientation=vertical]:max-w-full data-[orientation=vertical]:items-stretch',
                      enableScrollCue && 'scroll-shadow-x'
                    )
                  : isPills
                    ? cn(
                        'p-1 -m-1 gap-1.5 w-max max-w-full overflow-x-auto scrollbar-none select-none data-[orientation=vertical]:flex-col data-[orientation=vertical]:w-max data-[orientation=vertical]:max-w-full data-[orientation=vertical]:items-stretch',
                        enableScrollCue && 'scroll-fade-x'
                      )
                    : cn(
                        'gap-1 overflow-x-auto overflow-y-hidden scrollbar-none select-none',
                        enableScrollCue && 'scroll-fade-x',
                        'data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:w-full',
                        'data-[orientation=vertical]:flex-col data-[orientation=vertical]:w-max data-[orientation=vertical]:max-w-full data-[orientation=vertical]:items-stretch',
                        effectiveBordered &&
                          cn(
                            "data-[orientation=horizontal]:before:content-[''] data-[orientation=horizontal]:before:pointer-events-none data-[orientation=horizontal]:before:absolute data-[orientation=horizontal]:before:inset-x-0 data-[orientation=horizontal]:before:bottom-0 data-[orientation=horizontal]:before:h-px data-[orientation=horizontal]:before:bg-outline-variant forced-colors:data-[orientation=horizontal]:before:bg-[CanvasText]",
                            "data-[orientation=vertical]:before:content-[''] data-[orientation=vertical]:before:pointer-events-none data-[orientation=vertical]:before:absolute data-[orientation=vertical]:before:inset-y-0 data-[orientation=vertical]:before:end-0 data-[orientation=vertical]:before:w-px data-[orientation=vertical]:before:bg-outline-variant forced-colors:data-[orientation=vertical]:before:bg-[CanvasText]"
                          )
                      ),
              typeof className === 'function' ? className(state) : className
            )
          }
          {...props}
        >
          {children}
          {!explicitIndicatorPresent && effectiveShowIndicator && effectiveVariant !== 'unstyled' && (
            <BaseTabs.Indicator
              data-slot="tabs-indicator"
              renderBeforeHydration={effectiveRenderBeforeHydration}
              className={getTabsIndicatorClassName({
                variant: effectiveVariant,
                colorRole: effectiveColorRole,
                indicatorReady,
                className: effectiveIndicatorClassName,
              })}
            />
          )}
        </BaseTabs.List>
      </TabsContext.Provider>
    );
  };
TabsList.displayName = 'TabsList';

export interface TabProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.Tab> {
  icon?: string;
  variant?: TabsVariant;
  colorRole?: TabsColorRole;
  size?: TabsSize;
}

export const Tab = (
    { value, children, icon, disabled, variant, colorRole, size, render, nativeButton, className, ref, ...props }: TabProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const context = React.useContext(TabsContext);
    const effectiveVariant = variant ?? context.variant ?? 'line';
    const effectiveColorRole = colorRole ?? context.colorRole ?? 'primary';
    const effectiveSize = size ?? context.size ?? 'md';
    const isPills = effectiveVariant === 'pills' || effectiveVariant === 'pill';
    const isContained =
      effectiveVariant === 'contained' ||
      effectiveVariant === 'segmented' ||
      effectiveVariant === 'segment';
    const hasSlidingIndicator = context.showIndicator;
    const isVertical = context.orientation === 'vertical';

    // Size height tokens: horizontal contained items subtract tray padding+border (+10px) to align outer height
    // with 44/48/56px sibling controls while expanding vertically via ::after (kept within tray padding to avoid
    // vertical scrollbars) and enforcing min-w-11 horizontally. Vertical contained items use full 44px+ height.
    const sizeClasses = isContained
      ? isVertical
        ? {
            sm: 'py-2 px-3 min-h-11 min-w-11 text-xs',
            md: 'py-2 px-4 min-h-11 min-w-11 text-sm',
            lg: 'py-2.5 px-5 min-h-12 min-w-12 text-base',
          }[effectiveSize]
        : {
            sm: "py-1.5 px-3 min-h-[34px] min-w-11 text-xs after:absolute after:inset-x-0 after:inset-y-[min(0px,calc((100%-44px)/2))] after:content-['']",
            md: "py-1.5 px-4 min-h-[38px] min-w-11 text-sm after:absolute after:inset-x-0 after:inset-y-[min(0px,calc((100%-44px)/2))] after:content-['']",
            lg: 'py-2.5 px-5 min-h-[46px] min-w-12 text-base',
          }[effectiveSize]
      : {
          sm: 'py-2 px-3.5 min-h-11 text-xs',
          md: 'py-2.5 px-4 min-h-12 text-sm',
          lg: 'py-3.5 px-5 min-h-14 text-base',
        }[effectiveSize];

    return (
      <BaseTabs.Tab
        ref={ref}
        data-slot="tabs-trigger"
        value={value}
        disabled={disabled}
        render={render}
        nativeButton={resolveNativeButton(render, nativeButton)}
        className={(state) =>
          cn(
            // Retain font-semibold across both active and inactive to prevent layout shift
            'inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-2 font-label font-semibold transition-[color,background-color,border-color] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none relative cursor-pointer select-none',
            sizeClasses,
            effectiveVariant === 'unstyled'
              ? ''
              : isContained
                ? cn(
                    'rounded-sm text-on-surface hover:bg-state-hover inverted:text-on-neutral/85 inverted:hover:text-on-neutral inverted:hover:bg-on-neutral/10 z-10 border border-transparent',
                    hasSlidingIndicator
                      ? cn(
                          'bg-transparent hover:bg-state-hover inverted:hover:bg-on-neutral/10',
                          effectiveColorRole === 'secondary'
                            ? 'data-[active]:delay-[60ms] data-[active]:text-on-secondary data-[active]:hover:bg-transparent data-[active]:hover:text-on-secondary inverted:data-[active]:text-neutral inverted:data-[active]:hover:bg-transparent inverted:data-[active]:hover:text-neutral'
                            : 'data-[active]:delay-[60ms] data-[active]:text-on-primary data-[active]:hover:bg-transparent data-[active]:hover:text-on-primary inverted:data-[active]:text-neutral inverted:data-[active]:hover:bg-transparent inverted:data-[active]:hover:text-neutral'
                        )
                      : cn(
                          'hover:bg-state-hover',
                          effectiveColorRole === 'secondary'
                            ? 'data-[active]:bg-secondary data-[active]:text-on-secondary data-[active]:hover:text-on-secondary inverted:data-[active]:bg-on-neutral inverted:data-[active]:text-neutral inverted:data-[active]:hover:text-neutral'
                            : 'data-[active]:bg-primary data-[active]:text-on-primary data-[active]:hover:text-on-primary inverted:data-[active]:bg-on-neutral inverted:data-[active]:text-neutral inverted:data-[active]:hover:text-neutral'
                        )
                  )
                : isPills
                  ? cn(
                      'rounded-full text-on-surface-variant hover:text-on-surface inverted:text-on-neutral/80 inverted:hover:text-on-neutral z-10 border border-transparent',
                      hasSlidingIndicator
                        ? cn(
                            'bg-transparent hover:bg-state-hover inverted:hover:bg-on-neutral/10',
                            effectiveColorRole === 'secondary'
                              ? 'data-[active]:text-on-secondary-container data-[active]:hover:bg-transparent data-[active]:hover:text-on-secondary-container inverted:data-[active]:hover:bg-transparent inverted:data-[active]:hover:text-on-secondary-container'
                              : 'data-[active]:text-on-primary-container data-[active]:hover:bg-transparent data-[active]:hover:text-on-primary-container inverted:data-[active]:hover:bg-transparent inverted:data-[active]:hover:text-on-primary-container'
                          )
                        : cn(
                            'hover:bg-state-hover inverted:hover:bg-on-neutral/10',
                            effectiveColorRole === 'secondary'
                              ? 'data-[active]:bg-secondary-container data-[active]:text-on-secondary-container data-[active]:hover:text-on-secondary-container inverted:data-[active]:hover:text-on-secondary-container'
                              : 'data-[active]:bg-primary-container data-[active]:text-on-primary-container data-[active]:hover:text-on-primary-container inverted:data-[active]:hover:text-on-primary-container'
                          )
                    )
                : cn(
                    'rounded-t-sm rounded-b-none text-on-surface-variant hover:text-on-surface hover:bg-state-hover inverted:text-on-neutral/80 inverted:hover:text-on-neutral inverted:hover:bg-on-neutral/10 border-b-2 border-transparent data-[orientation=vertical]:rounded-s-sm data-[orientation=vertical]:rounded-e-none data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e-2',
                    hasSlidingIndicator
                      ? effectiveColorRole === 'secondary'
                        ? 'data-[active]:text-secondary inverted:data-[active]:text-on-neutral'
                        : 'data-[active]:text-primary inverted:data-[active]:text-on-neutral'
                      : effectiveColorRole === 'secondary'
                        ? 'z-10 data-[active]:text-secondary data-[active]:border-secondary inverted:data-[active]:text-on-neutral inverted:data-[active]:border-on-neutral'
                        : 'z-10 data-[active]:text-primary data-[active]:border-primary inverted:data-[active]:text-on-neutral inverted:data-[active]:border-on-neutral'
                  ),
            isPills
              ? 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:z-20'
              : isContained
                ? cn(
                    'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:z-20',
                    effectiveColorRole === 'secondary'
                      ? 'data-[active]:focus-visible:outline-on-secondary inverted:data-[active]:focus-visible:outline-neutral'
                      : 'data-[active]:focus-visible:outline-on-primary inverted:data-[active]:focus-visible:outline-neutral'
                  )
                : 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:z-20',
            'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none',
            typeof className === 'function' ? className(state) : className
          )
        }
        {...props}
      >
        {icon && (
          <Icon name={icon} size="sm" className="shrink-0" aria-hidden="true" />
        )}
        {children}
      </BaseTabs.Tab>
    );
  };
Tab.displayName = 'Tab';

export interface TabsPanelProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.Panel> {
  /**
   * Allows the browser's built-in page search (Ctrl+F / Cmd+F) to find and reveal the panel contents.
   *
   * Overrides `keepMounted` and uses `hidden="until-found"` to keep the inactive panel in the DOM.
   * When matched by browser search, triggers a `beforematch` event to switch the active tab.
   *
   * @default false
   */
  hiddenUntilFound?: boolean;
  /** Removes default vertical padding (`py-4`) for edge-to-edge panel content. */
  flush?: boolean;
}

export const TabsPanel = ({ value, keepMounted = false, hiddenUntilFound, flush = false, children, className, ref: forwardedRef, ...props }: TabsPanelProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const context = React.useContext(TabsContext);
    const resolvedHiddenUntilFound = hiddenUntilFound ?? context.hiddenUntilFound ?? false;
    const internalRef = React.useRef<HTMLDivElement>(null);
    const resolvedKeepMounted = resolvedHiddenUntilFound || keepMounted;

    const mergedPanelRef = useMergedRefs(internalRef, forwardedRef);

    React.useEffect(() => {
      const panel = internalRef.current;
      if (!panel || !resolvedHiddenUntilFound) return;

      const syncHidden = () => {
        if (panel.hasAttribute('hidden') && panel.getAttribute('hidden') !== 'until-found') {
          panel.setAttribute('hidden', 'until-found');
        }
      };

      syncHidden();

      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.type === 'attributes' && mutation.attributeName === 'hidden') {
            syncHidden();
          }
        }
      });

      observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] });

      const handleBeforeMatch = () => {
        const tabId = panel.getAttribute('aria-labelledby');
        if (tabId) {
          const tabButton = document.getElementById(tabId);
          if (tabButton) {
            tabButton.click();
          }
        }
      };

      panel.addEventListener('beforematch', handleBeforeMatch);

      return () => {
        observer.disconnect();
        panel.removeEventListener('beforematch', handleBeforeMatch);
      };
    }, [resolvedHiddenUntilFound]);

    return (
      <BaseTabs.Panel
        ref={mergedPanelRef}
        data-slot="tabs-content"
        value={value}
        keepMounted={resolvedKeepMounted}
        className={(state) =>
          cn(
            'min-w-0 data-[orientation=vertical]:flex-1 font-sans outline-none transition-opacity duration-[var(--duration-quick)] ease-[var(--ease-standard)] data-[starting-style]:opacity-0 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2',
            flush ? 'py-0' : 'py-4',
            '[&[hidden]:not([hidden="until-found"])]:hidden',
            typeof className === 'function' ? className(state) : className
          )
        }
        {...props}
      >
        {children}
      </BaseTabs.Panel>
    );
  };
TabsPanel.displayName = 'TabsPanel';

export interface TabsProps<Value extends TabValue = string>
  extends Omit<TabsRootProps<Value>, 'children' | 'className'> {
  items?: TabItemData<Value>[];
  /** Legacy alias for items */
  tabs?: TabItemData<Value>[];
  activateOnFocus?: boolean;
  loopFocus?: boolean;
  renderBeforeHydration?: boolean;
  indicatorClassName?: string;
  /** When true, shrink-wraps the tabs container rather than stretching across full width */
  inline?: boolean;
  /** When true, configures tab panels with hidden="until-found" so browser Ctrl+F can find inactive tab content */
  hiddenUntilFound?: boolean;
  children?: React.ReactNode;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
}

function TabsComponent<Value extends TabValue = string>(
  {
    items,
    tabs,
    value,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activateOnFocus = false,
    loopFocus = true,
    variant = 'line',
    colorRole = 'primary',
    size = 'md',
    showIndicator = true,
    bordered = true,
    renderBeforeHydration = false,
    indicatorClassName,
    inline = false,
    hiddenUntilFound = false,
    children,
    className,
    listClassName,
    panelClassName,
    ref,
    ...props
  }: TabsProps<Value> & { ref?: React.Ref<HTMLDivElement> }
): React.JSX.Element {
  const tabList = items || tabs;
  const initialValue =
    defaultValue ??
    (value === undefined && tabList && tabList.length > 0
      ? (tabList[0]?.value ?? tabList[0]?.id)
      : undefined);
  const hasContent = Boolean(tabList?.some((t) => t.content !== undefined));

  return (
    <TabsRoot
      ref={ref}
      value={value}
      defaultValue={initialValue}
      onValueChange={
        onValueChange as
          | ((val: TabValue, eventDetails: BaseTabs.Root.ChangeEventDetails) => void)
          | undefined
      }
      orientation={orientation}
      variant={variant}
      colorRole={colorRole}
      size={size}
      showIndicator={showIndicator}
      bordered={bordered}
      activateOnFocus={activateOnFocus}
      loopFocus={loopFocus}
      renderBeforeHydration={renderBeforeHydration}
      indicatorClassName={indicatorClassName}
      hiddenUntilFound={hiddenUntilFound}
      className={cn(
        inline ? 'w-max max-w-full items-start' : 'w-full',
        className
      )}
      {...props}
    >
      {children ? (
        children
      ) : (
        <>
          <TabsList
            activateOnFocus={activateOnFocus}
            loopFocus={loopFocus}
            variant={variant}
            colorRole={colorRole}
            size={size}
            showIndicator={showIndicator}
            bordered={bordered}
            renderBeforeHydration={renderBeforeHydration}
            indicatorClassName={indicatorClassName}
            className={listClassName}
          >
            {tabList?.map((tab) => {
              const tabKey = (tab.value ?? tab.id) as string;
              return (
                <Tab
                  key={tabKey}
                  value={tabKey}
                  icon={tab.icon}
                  disabled={tab.disabled}
                  variant={variant}
                  colorRole={colorRole}
                  size={size}
                >
                  {tab.label}
                </Tab>
              );
            })}
          </TabsList>
          {hasContent &&
            tabList?.map((tab) => {
              const tabKey = (tab.value ?? tab.id) as string;
              if (tab.content === undefined || tab.content === null || tab.content === false) return null;
              return (
                <TabsPanel
                  key={tabKey}
                  value={tabKey}
                  hiddenUntilFound={hiddenUntilFound}
                  className={panelClassName}
                >
                  {tab.content}
                </TabsPanel>
              );
            })}
        </>
      )}
    </TabsRoot>
  );
}

TabsComponent.displayName = 'Tabs';

export const TabsIndicator = ({ className, renderBeforeHydration, ref, ...props }: React.ComponentPropsWithoutRef<typeof BaseTabs.Indicator> & { ref?: React.Ref<HTMLSpanElement> }) => {
  const context = React.useContext(TabsContext);
  const resolvedRenderBeforeHydration = renderBeforeHydration ?? context.renderBeforeHydration ?? false;
  return (
    <BaseTabs.Indicator
      ref={ref}
      data-slot="tabs-indicator"
      renderBeforeHydration={resolvedRenderBeforeHydration}
      className={(state) =>
        context.variant === 'unstyled'
          ? (typeof className === 'function' ? className(state) ?? '' : className ?? '')
          : cn(
              getTabsIndicatorClassName({
                variant: context.variant,
                colorRole: context.colorRole,
                indicatorReady: context.indicatorReady ?? true,
                className: context.indicatorClassName,
              }),
              typeof className === 'function' ? className(state) : className
            )
      }
      {...props}
    />
  );
};
TabsIndicator.displayName = 'TabsIndicator';

// Compound export mapping Base UI primitives & wrappers
export const Tabs = Object.assign(TabsComponent, {
  Root: TabsRoot,
  List: TabsList,
  Tab: Tab,
  Trigger: Tab,
  Panel: TabsPanel,
  Content: TabsPanel,
  Indicator: TabsIndicator,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BaseTabs };

// Backward-compatible named exports matching radix/shadcn conventions
export const TabsTrigger = Tab;
export const TabsContent = TabsPanel;
export default Tabs;
