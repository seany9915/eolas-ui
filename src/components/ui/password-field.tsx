'use client';

/**
 * PasswordField primitive (@base-ui/react/password-field).
 *
 * Base UI Documentation: https://base-ui.com/react/components/password-field
 *
 * TAXONOMY & USAGE:
 * - Use PasswordField for password and passphrase entry requiring an accessible show/hide visibility toggle.
 * - Automatically resets visibility on form reset, hides plain text on form submit (`form.requestSubmit()`),
 *   and switches `autocomplete` to `"off"` while revealed so browsers do not store unmasked secrets in autofill history.
 * - Integrates natively with Base UI Field context (`<Field>` + `<FieldLabel>` + `<FieldDescription>` + `<FieldError>`).
 *   For sign-up or change-password flows, pass `autoComplete="new-password"`; defaults to `"current-password"`.
 * - Follows DESIGN.md Tier B interactive controls: outer group owns height tier (`sm` 44px, `md` 48px, `lg` 56px),
 *   flush 2px focus indicator with `-1px` offset, 44x44px effective toggle hit target, and reduced-motion fallbacks.
 */
import * as React from 'react';
import { PasswordFieldPreview as BasePasswordField } from '@base-ui/react/password-field';
import { Field as BaseField } from '@base-ui/react/field';
import { Icon } from './icon';
import { cn, composeClassName, resolveNativeButton } from '@/lib/utils';

export type PasswordFieldSize = 'sm' | 'md' | 'lg';

interface PasswordFieldContextValue {
  size: PasswordFieldSize;
  error?: boolean;
}

const PasswordFieldContext = React.createContext<PasswordFieldContextValue>({
  size: 'md',
});

const groupSizeClasses: Record<PasswordFieldSize, string> = {
  sm: 'h-11 min-h-11',
  md: 'h-12 min-h-12',
  lg: 'h-14 min-h-14',
};

const inputSizeClasses: Record<PasswordFieldSize, string> = {
  sm: 'text-base sm:text-sm',
  md: 'text-base',
  lg: 'text-base',
};

const inputStartPaddingClasses: Record<PasswordFieldSize, string> = {
  sm: 'ps-3.5',
  md: 'ps-4',
  lg: 'ps-4.5',
};

export interface PasswordFieldProps
  extends Omit<BasePasswordField.Input.Props, 'size' | 'className'> {
  /** Synchronizes outer group height with sibling Input/Button tiers: sm (44px), md (48px), lg (56px). */
  size?: PasswordFieldSize;
  /** Visible label rendered via Base UI Field when provided. */
  label?: React.ReactNode;
  /** Supplemental description rendered below the label. */
  description?: React.ReactNode;
  /** Validation error state or message. When a string/node is passed, renders a Field error alert. */
  error?: boolean | string;
  /** Optional leading decorative icon rendered inside the group before the input. */
  leadingIcon?: React.ReactNode;
  /** Static accessible label for the visibility toggle button (screen readers announce pressed state automatically). */
  toggleAriaLabel?: string;
  /** Layout class name applied to the outer wrapper (or Field / Group container). */
  className?: string;
  /** Optional class name applied to the inner `<input>` element. */
  inputClassName?: BasePasswordField.Input.Props['className'];
  /** Optional class name applied to the outer Field wrapper (or Root container). */
  wrapperClassName?: string;
  /** Optional class name applied to the outer bordered PasswordField.Group container. */
  groupClassName?: BasePasswordField.Group.Props['className'];
  /** Controlled visibility state indicating whether the password is shown as plain text. */
  revealed?: boolean;
  /** Initial uncontrolled visibility state. */
  defaultRevealed?: boolean;
  /** Callback fired when visibility changes via toggle click, form submit, or form reset. */
  onRevealedChange?: BasePasswordField.Root.Props['onRevealedChange'];
  /** Disables both the password input and the visibility toggle button. */
  disabled?: boolean;
  /** Custom compound children (`<PasswordField.Group>`, `<PasswordField.Input>`, etc.). */
  children?: React.ReactNode;
}

const PasswordFieldComponent = ({
  id,
  size = 'md',
  label,
  description,
  error,
  leadingIcon,
  toggleAriaLabel = 'Show password',
  wrapperClassName,
  groupClassName,
  revealed,
  defaultRevealed,
  onRevealedChange,
  disabled,
  className,
  inputClassName,
  children,
  'aria-invalid': ariaInvalidProp,
  ref,
  ...props
}: PasswordFieldProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const hasError = Boolean(error);
  const errorMessage = typeof error === 'string' && error ? error : undefined;
  const hasFieldWrapper = Boolean(label || description || errorMessage);

  const contextValue = React.useMemo<PasswordFieldContextValue>(
    () => ({ size, error: hasError }),
    [size, hasError]
  );

  // Compound usage when children are provided
  if (children) {
    return (
      <PasswordFieldContext.Provider value={contextValue}>
        <BasePasswordField.Root
          id={id}
          revealed={revealed}
          defaultRevealed={defaultRevealed}
          onRevealedChange={onRevealedChange}
          disabled={disabled}
        >
          {className ? <div className={className}>{children}</div> : children}
        </BasePasswordField.Root>
      </PasswordFieldContext.Provider>
    );
  }

  const rootControl = (
    <PasswordFieldContext.Provider value={contextValue}>
      <BasePasswordField.Root
        id={id}
        revealed={revealed}
        defaultRevealed={defaultRevealed}
        onRevealedChange={onRevealedChange}
        disabled={disabled}
      >
        <PasswordFieldGroup
          size={size}
          error={hasError}
          className={composeClassName(
            hasFieldWrapper ? undefined : cn(className, wrapperClassName) || undefined,
            groupClassName
          )}
        >
          {leadingIcon && (
            <span
              className={cn(
                'flex items-center shrink-0 text-on-surface-variant select-none pointer-events-none',
                size === 'sm' ? 'ps-3' : size === 'lg' ? 'ps-4' : 'ps-3.5'
              )}
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          )}
          <PasswordFieldInput
            ref={ref}
            size={size}
            hasLeadingIcon={Boolean(leadingIcon)}
            {...(hasError
              ? { 'aria-invalid': true }
              : ariaInvalidProp !== undefined
                ? { 'aria-invalid': ariaInvalidProp }
                : {})}
            className={inputClassName}
            {...props}
          />
          <PasswordFieldToggle aria-label={toggleAriaLabel} />
        </PasswordFieldGroup>
      </BasePasswordField.Root>
    </PasswordFieldContext.Provider>
  );

  if (!hasFieldWrapper) {
    return rootControl;
  }

  return (
    <BaseField.Root
      name={props.name}
      disabled={disabled}
      invalid={hasError}
      className={cn('flex flex-col gap-1.5 w-full', className, wrapperClassName)}
    >
      {label && (
        <BaseField.Label className="font-label text-sm font-semibold text-on-surface inverted:text-on-neutral cursor-pointer flex items-center justify-between gap-2">
          <span>{label}</span>
          {props.required && (
            <span className="text-sm text-on-surface-variant font-normal">(required)</span>
          )}
        </BaseField.Label>
      )}
      {description && (
        <BaseField.Description className="text-sm text-on-surface-variant inverted:text-on-neutral/80 font-sans">
          {description}
        </BaseField.Description>
      )}
      {rootControl}
      {errorMessage && (
        <BaseField.Error
          match={true}
          className="flex items-center gap-1.5 text-sm text-error font-sans font-semibold"
        >
          <Icon name="error" size="xs" className="shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
};
PasswordFieldComponent.displayName = 'PasswordField';

export interface PasswordFieldRootProps extends BasePasswordField.Root.Props {
  /** Synchronizes child group/input height tiers: sm (44px), md (48px), lg (56px). */
  size?: PasswordFieldSize;
  /** Marks the field group as invalid for error border/focus styling. */
  error?: boolean;
}

export const PasswordFieldRoot = ({
  size = 'md',
  error,
  children,
  ...props
}: PasswordFieldRootProps) => {
  const contextValue = React.useMemo<PasswordFieldContextValue>(
    () => ({ size, error }),
    [size, error]
  );
  return (
    <PasswordFieldContext.Provider value={contextValue}>
      <BasePasswordField.Root {...props}>{children}</BasePasswordField.Root>
    </PasswordFieldContext.Provider>
  );
};
PasswordFieldRoot.displayName = 'PasswordFieldRoot';

export interface PasswordFieldGroupProps extends BasePasswordField.Group.Props {
  size?: PasswordFieldSize;
  error?: boolean;
}

export const PasswordFieldGroup = ({
  className,
  size,
  error,
  ref,
  ...props
}: PasswordFieldGroupProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const context = React.useContext(PasswordFieldContext);
  const resolvedSize = size ?? context.size;
  const resolvedError = error ?? context.error;

  return (
    <BasePasswordField.Group
      ref={ref}
      data-slot="password-field-group"
      data-surface="default"
      data-size={resolvedSize}
      className={composeClassName(
        cn(
          'inline-flex w-full items-stretch rounded border bg-surface text-on-surface pe-1.5 transition-[border-color,background-color] duration-[var(--duration-quick)] ease-[var(--ease-standard)] motion-reduce:transition-none',
          groupSizeClasses[resolvedSize],
          resolvedError
            ? 'border-error has-[input:focus-visible]:border-error has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1 has-[input:focus-visible]:outline-error'
            : 'border-outline hover:border-on-surface-variant/80 has-[input:focus-visible]:border-primary has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1 has-[input:focus-visible]:outline-primary inverted:has-[input:focus-visible]:border-on-neutral inverted:has-[input:focus-visible]:outline-offset-2 inverted:has-[input:focus-visible]:outline-on-neutral',
          'data-[invalid]:border-error data-[invalid]:has-[input:focus-visible]:border-error data-[invalid]:has-[input:focus-visible]:outline-error',
          'has-[:user-invalid]:border-error has-[:user-invalid]:has-[input:focus-visible]:border-error has-[:user-invalid]:has-[input:focus-visible]:outline-error',
          'has-[[aria-invalid=true]]:border-error has-[[aria-invalid=true]]:has-[input:focus-visible]:border-error has-[[aria-invalid=true]]:has-[input:focus-visible]:outline-error',
          'data-[disabled]:bg-surface-container-low data-[disabled]:border-outline-variant data-[disabled]:hover:border-outline-variant data-[disabled]:text-on-surface-variant/60 data-[disabled]:cursor-not-allowed'
        ),
        className
      )}
      {...props}
    />
  );
};
PasswordFieldGroup.displayName = 'PasswordFieldGroup';

export interface PasswordFieldInputProps extends Omit<BasePasswordField.Input.Props, 'size'> {
  size?: PasswordFieldSize;
  /** Adjusts start padding when placed after a leading icon inside `PasswordField.Group`. */
  hasLeadingIcon?: boolean;
}

export const PasswordFieldInput = ({
  className,
  size,
  hasLeadingIcon = false,
  ref,
  ...props
}: PasswordFieldInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const context = React.useContext(PasswordFieldContext);
  const resolvedSize = size ?? context.size;

  return (
    <BasePasswordField.Input
      ref={ref}
      data-slot="password-field-input"
      data-slot-control="true"
      className={composeClassName(
        cn(
          'h-full w-full flex-1 min-w-0 bg-transparent border-0 pe-1.5 font-sans text-on-surface leading-normal outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 shadow-none',
          inputSizeClasses[resolvedSize],
          hasLeadingIcon ? 'ps-2' : inputStartPaddingClasses[resolvedSize],
          'placeholder:text-on-surface-variant/80',
          'disabled:cursor-not-allowed disabled:text-on-surface-variant/60'
        ),
        className
      )}
      {...props}
    />
  );
};
PasswordFieldInput.displayName = 'PasswordFieldInput';

export interface PasswordFieldToggleIndicatorProps
  extends BasePasswordField.ToggleIndicator.Props {}

export const PasswordFieldToggleIndicator = ({
  className,
  ref,
  ...props
}: PasswordFieldToggleIndicatorProps & { ref?: React.Ref<HTMLSpanElement> }) => (
  <BasePasswordField.ToggleIndicator
    ref={ref}
    data-slot="password-field-toggle-indicator"
    className={composeClassName('flex items-center justify-center', className)}
    {...props}
  />
);
PasswordFieldToggleIndicator.displayName = 'PasswordFieldToggleIndicator';

export interface PasswordFieldToggleProps extends BasePasswordField.Toggle.Props {}

export const PasswordFieldToggle = ({
  className,
  children,
  render,
  nativeButton,
  'aria-label': ariaLabel,
  ref,
  ...props
}: PasswordFieldToggleProps & { ref?: React.Ref<HTMLButtonElement> }) => {
  const hasVisibleTextChildren = React.useMemo(() => {
    if (children === undefined) return false;
    return React.Children.toArray(children).some((child) => {
      if (typeof child === 'string') return child.trim().length > 0;
      if (typeof child === 'number') return true;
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
      const isIconOrIndicator =
        type === PasswordFieldToggleIndicator ||
        type === BasePasswordField.ToggleIndicator ||
        type === Icon ||
        type === 'svg' ||
        displayName === 'PasswordFieldToggleIndicator' ||
        elementProps?.['data-slot'] === 'password-field-toggle-indicator';
      return !isIconOrIndicator;
    });
  }, [children]);

  const resolvedAriaLabel =
    ariaLabel ?? (hasVisibleTextChildren || Boolean(render) ? undefined : 'Show password');

  return (
    <BasePasswordField.Toggle
      ref={ref}
      data-slot="password-field-toggle"
      render={render}
      nativeButton={resolveNativeButton(render, nativeButton)}
      {...(resolvedAriaLabel !== undefined ? { 'aria-label': resolvedAriaLabel } : {})}
      className={
        render
          ? className
          : composeClassName(
              [
                'relative self-center shrink-0 flex items-center justify-center gap-1 text-on-surface-variant hover:text-on-surface hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring transition-colors motion-reduce:transition-none cursor-pointer touch-manipulation select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-on-surface-variant',
                hasVisibleTextChildren
                  ? "h-9 min-h-[36px] min-w-[36px] px-2.5 rounded-sm font-label text-xs font-semibold whitespace-nowrap after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']"
                  : "size-9 min-w-[36px] min-h-[36px] rounded-full after:absolute after:-inset-1 after:content-['']",
              ],
              className
            )
      }
      {...props}
    >
      {children !== undefined ? (
        children
      ) : render ? undefined : (
        <>
          <PasswordFieldToggleIndicator match="off">
            <Icon name="visibility" size="sm" aria-hidden="true" />
          </PasswordFieldToggleIndicator>
          <PasswordFieldToggleIndicator match="on">
            <Icon name="visibility_off" size="sm" aria-hidden="true" />
          </PasswordFieldToggleIndicator>
        </>
      )}
    </BasePasswordField.Toggle>
  );
};
PasswordFieldToggle.displayName = 'PasswordFieldToggle';

// Compound export mapping Base UI primitives & styled composites
export const PasswordField = Object.assign(PasswordFieldComponent, {
  Root: PasswordFieldRoot,
  Group: PasswordFieldGroup,
  Input: PasswordFieldInput,
  Toggle: PasswordFieldToggle,
  ToggleIndicator: PasswordFieldToggleIndicator,
});

// Type-only Base UI namespace re-export (use styled compound subcomponents at runtime)
export type { BasePasswordField };

export default PasswordField;
