'use client';

/**
 * Questionnaire composite block.
 *
 * Layer: Composite Block (`src/components/blocks/`)
 * Foundation: Built strictly from Base UI primitives and design tokens:
 *             - `Button` (`src/components/ui/button.tsx`)
 *             - `Input` (`src/components/ui/input.tsx`)
 *             - `Progress` (`src/components/ui/progress.tsx`)
 *             - `Icon` (`src/components/ui/icon.tsx`)
 *             - `Kbd` (`src/components/ui/kbd.tsx`)
 *
 * TAXONOMY & USAGE:
 * - Multi-step guided question primitive and flow engine for intake forms, assessments,
 *   onboarding sequences, configuration wizards, and conversational agent clarification prompts.
 * - Follows the shadcn/ui Questionnaire part structure and API: Root, Progress, Item, Title,
 *   Description, Choices, Choice, ChoiceInput, ChoiceLabel, ChoiceShortcut, Input, Error, Actions,
 *   Previous, Skip, Next, and Submit. Items take `multiple` (the legacy `type="multiple"` still works)
 *   and answers serialize to FormData with one repeated entry per selected value
 *   (`FormData.getAll(name)`). Choices are role-based rather than native radio/checkbox inputs.
 * - Supports single-choice, multiple-choice, freeform text entry, keyboard shortcuts (A-Z, 1-9),
 *   roving tabindex arrow key navigation, form validation, draft restoration, and native FormData serialization.
 * - Accessible: WCAG 2.2 SC 2.5.8 compliant (min-h-11 touch targets), floating 2px focus indicators,
 *   fieldset/legend semantics, inert inactive items, live error regions, and container-query responsiveness (@container).
 */
import * as React from 'react';
import { cn, useMergedRefs } from '@/lib/utils';
import { useIsomorphicLayoutEffect } from '@/lib/use-isomorphic-layout-effect';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Icon } from '@/components/ui/icon';
import { Kbd } from '@/components/ui/kbd';

/* -------------------------------------------------------------------------------------------------
 * Types & Interfaces
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceDef {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
}

export interface QuestionnaireItemDef {
  name: string;
  prompt?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  /** Accept more than one fixed answer */
  multiple?: boolean;
  /** @deprecated Use `multiple` */
  type?: 'single' | 'multiple';
  choices?: QuestionnaireChoiceDef[];
  input?: {
    name?: string;
    label?: string;
    placeholder?: string;
  };
}

export interface QuestionnaireStatus {
  activeItem: string;
  activeIndex: number;
  totalItems: number;
  isFirst: boolean;
  isLast: boolean;
  progress: number;
  canSubmit: boolean;
  canSkip: boolean;
  canGoBack: boolean;
}

export interface QuestionnaireItemMeta {
  required?: boolean;
  type?: 'single' | 'multiple';
}

function resolveItemType(multiple?: boolean, type?: 'single' | 'multiple'): 'single' | 'multiple' {
  if (multiple !== undefined) return multiple ? 'multiple' : 'single';
  return type ?? 'single';
}

export interface RegisteredChoice {
  value: string;
  shortcut?: string;
  disabled?: boolean;
}

export type QuestionnaireValue =
  | string
  | number
  | boolean
  | readonly string[]
  | null
  | undefined;

const EMPTY_VALUES: Record<string, QuestionnaireValue> = {};

/* -------------------------------------------------------------------------------------------------
 * Root Context
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireMessages {
  required?: string;
  cannotSkip?: string;
  questionProgress?: (current: number, total: number) => string;
  progressAriaLabel?: (current: number, total: number) => string;
  otherAnswerLabel?: string;
  otherAnswerPlaceholder?: string;
}

export interface QuestionnaireContextValue {
  itemNames: string[];
  registerItem: (name: string, meta?: QuestionnaireItemMeta) => () => void;
  updateItemMeta: (name: string, meta: QuestionnaireItemMeta) => void;
  getItemMeta: (name: string) => QuestionnaireItemMeta | undefined;
  registerInput: (itemName: string, fieldName: string) => void;
  getInputNames: (itemName: string) => string[];
  isItemReachable: (name: string) => boolean;
  activeItem: string;
  setActiveItem: (name: string) => void;
  direction: 'forward' | 'backward';
  goToPrevious: () => void;
  goToNext: () => void;
  skipCurrent: () => void;
  resetQuestionnaire: () => void;
  isFirst: boolean;
  isLast: boolean;
  canGoBack: boolean;
  canSkip: boolean;
  activeIndex: number;
  totalItems: number;
  percentage: number;
  values: Record<string, QuestionnaireValue>;
  setAnswer: (fieldName: string, value: QuestionnaireValue, itemName?: string) => void;
  errors: Record<string, string>;
  setError: (name: string, error: string | null) => void;
  errorShakeKey: number;
  messages?: QuestionnaireMessages;
  shortcuts?: 'letters' | 'numbers' | boolean;
  items?: QuestionnaireItemDef[];
  hiddenUntilFound?: boolean;
  hasUserNavigatedRef: React.RefObject<boolean>;
}

const QuestionnaireContext = React.createContext<QuestionnaireContextValue | null>(null);

export function useQuestionnaire(): QuestionnaireContextValue {
  const context = React.useContext(QuestionnaireContext);
  if (!context) {
    throw new Error('Questionnaire compound subcomponents must be used within a Questionnaire.Root');
  }
  return context;
}

/* -------------------------------------------------------------------------------------------------
 * Item Context
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireItemContextValue {
  name: string;
  required: boolean;
  type: 'single' | 'multiple';
  isActive: boolean;
  direction: 'forward' | 'backward';
  registerChoice: (choice: RegisteredChoice) => () => void;
  choices: RegisteredChoice[];
  getShortcutForChoice: (choiceValue: string, explicitShortcut?: string) => string | undefined;
  error?: string;
  titleId: string;
  errorId: string;
  hiddenUntilFound?: boolean;
}

const QuestionnaireItemContext = React.createContext<QuestionnaireItemContextValue | null>(null);

export function useQuestionnaireItem(): QuestionnaireItemContextValue | null {
  return React.useContext(QuestionnaireItemContext);
}

/* -------------------------------------------------------------------------------------------------
 * Choice Context
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceContextValue {
  value: string;
  isSelected: boolean;
  isMultiple: boolean;
  shortcutKey?: string;
  disabled?: boolean;
  description?: React.ReactNode;
  labelId: string;
  descriptionId: string;
}

const QuestionnaireChoiceContext = React.createContext<QuestionnaireChoiceContextValue | null>(null);

export function useQuestionnaireChoice(): QuestionnaireChoiceContextValue | null {
  return React.useContext(QuestionnaireChoiceContext);
}

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Root
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireProps
  extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  items?: QuestionnaireItemDef[];
  /** Controlled active item name */
  item?: string;
  /** Alias for item */
  value?: string;
  /** Uncontrolled initial active item name */
  defaultItem?: string;
  /** Alias for defaultItem */
  defaultValue?: string;
  /** Callback fired when active item changes */
  onItemChange?: (item: string) => void;
  /** Alias for onItemChange */
  onValueChange?: (item: string) => void;
  /** Controlled answers map */
  values?: Record<string, QuestionnaireValue>;
  /** Alias for values */
  answers?: Record<string, QuestionnaireValue>;
  /** Uncontrolled initial answers map */
  defaultValues?: Record<string, QuestionnaireValue>;
  /** Alias for defaultValues */
  defaultAnswers?: Record<string, QuestionnaireValue>;
  /** Callback fired when answers update */
  onValuesChange?: (values: Record<string, QuestionnaireValue>) => void;
  /** Alias for onValuesChange */
  onAnswersChange?: (answers: Record<string, QuestionnaireValue>) => void;
  /** Keyboard shortcuts mode: 'letters' (A-Z), 'numbers' (1-9), or boolean */
  shortcuts?: 'letters' | 'numbers' | boolean;
  /** Native form submit handler */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  /** Completion handler called with finalized answers on last step */
  onComplete?: (data: Record<string, QuestionnaireValue>) => void;
  /** Callback fired when navigating backward */
  onPrevious?: (item: string) => void;
  /** Callback fired when navigating forward */
  onNext?: (item: string) => void;
  /** Callback fired when skipping an optional step */
  onSkip?: (item: string) => void;
  /** Real-time flow state status callback */
  onStatusChange?: (status: QuestionnaireStatus) => void;
  /** Container style variant: 'card' (default with elevation) or 'plain' (unadorned) */
  variant?: 'card' | 'plain';
  /** Supports hidden="until-found" so browser search (Ctrl+F) finds inactive questions */
  hiddenUntilFound?: boolean;
  /** Optional localized/custom validation and progress strings */
  messages?: QuestionnaireMessages;
  children?: React.ReactNode;
}

export type QuestionnaireRootProps = QuestionnaireProps;

export const QuestionnaireRoot = (
    {
      className,
      items,
      item: controlledItemProp,
      value: controlledValueProp,
      defaultItem: defaultItemProp,
      defaultValue: defaultValueProp,
      onItemChange,
      onValueChange,
      values: controlledValuesProp,
      answers: controlledAnswersProp,
      defaultValues = EMPTY_VALUES,
      defaultAnswers,
      onValuesChange,
      onAnswersChange,
      shortcuts = 'letters',
      onSubmit,
      onComplete,
      onPrevious,
      onNext,
      onSkip,
      onStatusChange,
      variant = 'card',
      hiddenUntilFound = false,
      messages,
      children,
      ref,
      ...props
    }: QuestionnaireProps & { ref?: React.Ref<HTMLFormElement> }
  ) => {
    // Unify alias props
    const controlledItem = controlledItemProp ?? controlledValueProp;
    const defaultItem = defaultItemProp ?? defaultValueProp;
    const handleItemChange = onItemChange ?? onValueChange;

    const controlledValues = controlledValuesProp ?? controlledAnswersProp;
    const initialValues = defaultAnswers ?? defaultValues;
    const handleValuesChange = onValuesChange ?? onAnswersChange;

    // Collect item definitions from prop if provided
    const propItemNames = React.useMemo(() => items?.map((i) => i.name) ?? [], [items]);

    // Registered item state (supports both dynamic declarative children and static items array)
    const [itemMap, setItemMap] = React.useState<Map<string, QuestionnaireItemMeta>>(() => {
      const map = new Map<string, QuestionnaireItemMeta>();
      if (items) {
        for (const it of items) {
          map.set(it.name, { required: it.required, type: resolveItemType(it.multiple, it.type) });
        }
      }
      return map;
    });

    const [declaredItemNames, setDeclaredItemNames] = React.useState<string[]>(propItemNames);

    const itemNames = React.useMemo(() => {
      const merged = new Set([...propItemNames, ...declaredItemNames]);
      return Array.from(merged);
    }, [propItemNames, declaredItemNames]);

    const registerItem = React.useCallback((name: string, meta?: QuestionnaireItemMeta) => {
      setDeclaredItemNames((prev) => (prev.includes(name) ? prev : [...prev, name]));
      if (meta) {
        setItemMap((prev) => {
          const existing = prev.get(name);
          if (existing?.required === meta.required && existing?.type === meta.type) {
            return prev;
          }
          const next = new Map(prev);
          next.set(name, meta);
          return next;
        });
      }
      return () => {
        setDeclaredItemNames((prev) => prev.filter((n) => n !== name));
      };
    }, []);

    const updateItemMeta = React.useCallback((name: string, meta: QuestionnaireItemMeta) => {
      setItemMap((prev) => {
        const existing = prev.get(name);
        if (existing?.required === meta.required && existing?.type === meta.type) {
          return prev;
        }
        const next = new Map(prev);
        next.set(name, { ...existing, ...meta });
        return next;
      });
    }, []);

    const getItemMeta = React.useCallback(
      (name: string) => {
        return itemMap.get(name);
      },
      [itemMap]
    );

    // Free-text field names per item; kept across unmounts so inactive steps still serialize and validate
    const [itemInputNames, setItemInputNames] = React.useState<Map<string, Set<string>>>(() => {
      const map = new Map<string, Set<string>>();
      if (items) {
        for (const it of items) {
          const set = new Set<string>([`${it.name}_text`]);
          if (it.input?.name) set.add(it.input.name);
          map.set(it.name, set);
        }
      }
      return map;
    });

    const registeredInputNames = React.useMemo(() => {
      const set = new Set<string>();
      if (items) {
        for (const it of items) {
          set.add(`${it.name}_text`);
          if (it.input?.name) set.add(it.input.name);
        }
      }
      itemInputNames.forEach((names) => {
        names.forEach((name) => set.add(name));
      });
      return set;
    }, [items, itemInputNames]);

    const registerInput = React.useCallback((itemName: string, fieldName: string) => {
      setItemInputNames((prev) => {
        const existing = prev.get(itemName);
        if (existing?.has(fieldName)) return prev;
        const next = new Map(prev);
        const nextSet = new Set(existing);
        nextSet.add(fieldName);
        next.set(itemName, nextSet);
        return next;
      });
    }, []);

    const getInputNames = React.useCallback(
      (itemName: string): string[] => {
        const names = new Set<string>([`${itemName}_text`]);
        const declared = items?.find((i) => i.name === itemName)?.input?.name;
        if (declared) names.add(declared);
        itemInputNames.get(itemName)?.forEach((n) => names.add(n));
        return Array.from(names);
      },
      [items, itemInputNames]
    );

    // Active item navigation state
    const [uncontrolledItem, setUncontrolledItem] = React.useState<string>(
      () => defaultItem || (items && items[0]?.name) || ''
    );
    const [direction, setDirection] = React.useState<'forward' | 'backward'>('forward');
    const hasUserNavigatedRef = React.useRef(false);

    const resolvedUncontrolledItem =
      uncontrolledItem && itemNames.includes(uncontrolledItem)
        ? uncontrolledItem
        : itemNames[0] ?? '';
    const activeItem = controlledItem !== undefined ? controlledItem : resolvedUncontrolledItem;

    // Notify controlled callers if their controlled item is removed dynamically while items remain
    React.useEffect(() => {
      if (
        controlledItem !== undefined &&
        (!controlledItem || !itemNames.includes(controlledItem)) &&
        itemNames.length > 0
      ) {
        handleItemChange?.(itemNames[0]);
      }
    }, [controlledItem, itemNames, handleItemChange]);

    const activeIndex = Math.max(0, itemNames.indexOf(activeItem));
    const totalItems = itemNames.length;
    const isFirst = activeIndex <= 0;
    const isLast = activeIndex >= totalItems - 1 && totalItems > 0;
    const currentMeta = getItemMeta(activeItem);
    const canSkip = currentMeta?.required !== true;
    const canGoBack = !isFirst;
    const percentage = totalItems > 0 ? ((activeIndex + 1) / totalItems) * 100 : 0;

    // Answer / Values state
    const [internalValues, setInternalValues] =
      React.useState<Record<string, QuestionnaireValue>>(initialValues);
    const values = controlledValues !== undefined ? controlledValues : internalValues;
    const valuesRef = React.useRef(values);
    useIsomorphicLayoutEffect(() => {
      valuesRef.current = values;
    }, [values]);

    // Error state per item (+ monotonic shake key so repeated validation attempts replay the error shake)
    const [errors, setErrors] = React.useState<Record<string, string>>({});
    const [errorShakeKey, setErrorShakeKey] = React.useState(0);

    const setError = React.useCallback((name: string, error: string | null) => {
      if (error) {
        setErrorShakeKey((prev) => prev + 1);
      }
      setErrors((prev) => {
        if (!error) {
          if (!prev[name]) return prev;
          const copy = { ...prev };
          delete copy[name];
          return copy;
        }
        return { ...prev, [name]: error };
      });
    }, []);

    const setAnswer = React.useCallback(
      (fieldName: string, value: QuestionnaireValue, itemName?: string) => {
        const nextValues = { ...valuesRef.current, [fieldName]: value };
        valuesRef.current = nextValues;
        if (controlledValues === undefined) {
          setInternalValues((prev) => ({ ...prev, [fieldName]: value }));
        }
        handleValuesChange?.(nextValues);

        // Clear error on the item when user provides an answer
        const relatedItem = itemName || fieldName;
        setError(relatedItem, null);
      },
      [controlledValues, handleValuesChange, setError]
    );

    const changeActiveItem = React.useCallback(
      (nextItem: string, dir: 'forward' | 'backward') => {
        hasUserNavigatedRef.current = true;
        setDirection(dir);
        if (controlledItem === undefined) {
          setUncontrolledItem(nextItem);
        }
        handleItemChange?.(nextItem);
      },
      [controlledItem, handleItemChange]
    );

    const setActiveItem = React.useCallback(
      (name: string) => changeActiveItem(name, 'forward'),
      [changeActiveItem]
    );

    const isItemAnswered = React.useCallback(
      (targetName: string): boolean => {
        const answer = values[targetName];
        const hasChoice = Array.isArray(answer)
          ? answer.length > 0
          : answer !== undefined && answer !== null && answer !== '';
        const hasText = getInputNames(targetName).some((fieldName) => {
          const textAnswer = values[fieldName];
          return (
            textAnswer !== undefined &&
            textAnswer !== null &&
            String(textAnswer).trim().length > 0
          );
        });
        return Boolean(hasChoice || hasText);
      },
      [values, getInputNames]
    );

    // Pure validity check without any state-setting side effects
    const isCurrentValid = React.useCallback((): boolean => {
      if (!activeItem) return true;
      const meta = getItemMeta(activeItem);
      return meta?.required ? isItemAnswered(activeItem) : true;
    }, [activeItem, getItemMeta, isItemAnswered]);

    const isItemReachable = React.useCallback(
      (targetName: string): boolean => {
        const targetIdx = itemNames.indexOf(targetName);
        if (targetIdx === -1 || targetIdx <= activeIndex) return true;
        for (let i = 0; i < targetIdx; i++) {
          const prevName = itemNames[i];
          const prevMeta = getItemMeta(prevName);
          if (prevMeta?.required && !isItemAnswered(prevName)) {
            return false;
          }
        }
        return true;
      },
      [itemNames, activeIndex, getItemMeta, isItemAnswered]
    );

    // Validation for current step on user actions (e.g. Next, Submit)
    const validateCurrent = React.useCallback((): boolean => {
      if (!isCurrentValid()) {
        setError(activeItem, messages?.required ?? 'Please select or provide an answer to continue.');
        return false;
      }
      setError(activeItem, null);
      return true;
    }, [activeItem, isCurrentValid, messages?.required, setError]);

    const goToPrevious = React.useCallback(() => {
      if (!canGoBack) return;
      const prevItem = itemNames[activeIndex - 1];
      if (prevItem) {
        setError(activeItem, null);
        changeActiveItem(prevItem, 'backward');
        onPrevious?.(prevItem);
      }
    }, [canGoBack, itemNames, activeIndex, activeItem, changeActiveItem, onPrevious, setError]);

    const goToNext = React.useCallback(() => {
      if (!validateCurrent()) return;
      if (isLast) return;
      const nextItem = itemNames[activeIndex + 1];
      if (nextItem) {
        changeActiveItem(nextItem, 'forward');
        onNext?.(nextItem);
      }
    }, [validateCurrent, isLast, itemNames, activeIndex, changeActiveItem, onNext]);

    const skipCurrent = React.useCallback(() => {
      if (!canSkip) {
        setError(activeItem, messages?.cannotSkip ?? 'This question is required and cannot be skipped.');
        return;
      }
      setError(activeItem, null);
      if (!isLast) {
        const nextItem = itemNames[activeIndex + 1];
        if (nextItem) {
          changeActiveItem(nextItem, 'forward');
          onSkip?.(activeItem);
        }
      } else {
        onSkip?.(activeItem);
        onComplete?.(valuesRef.current);
      }
    }, [canSkip, isLast, itemNames, activeIndex, activeItem, changeActiveItem, messages?.cannotSkip, onSkip, onComplete, setError]);

    const resetQuestionnaire = React.useCallback(() => {
      setErrors({});
      if (itemNames[0]) {
        changeActiveItem(itemNames[0], 'backward');
      }
      if (controlledValues === undefined) {
        setInternalValues(initialValues);
      }
      handleValuesChange?.(initialValues);
    }, [itemNames, changeActiveItem, controlledValues, initialValues, handleValuesChange]);

    const onStatusChangeRef = React.useRef(onStatusChange);
    React.useEffect(() => {
      onStatusChangeRef.current = onStatusChange;
    });

    const isCurrentStepValid = isCurrentValid();

    // Notify status changes
    React.useEffect(() => {
      onStatusChangeRef.current?.({
        activeItem,
        activeIndex,
        totalItems,
        isFirst,
        isLast,
        progress: percentage,
        canSubmit: isLast && isCurrentStepValid,
        canSkip,
        canGoBack,
      });
    }, [
      activeItem,
      activeIndex,
      totalItems,
      isFirst,
      isLast,
      percentage,
      canSkip,
      canGoBack,
      isCurrentStepValid,
    ]);

    // Native Form submit handling
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      if (!isLast) {
        // Prevent accidental form submission on enter press when still on intermediate steps
        e.preventDefault();
        goToNext();
        return;
      }

      // We are on the final step: validate the last step
      if (!validateCurrent()) {
        e.preventDefault();
        return;
      }

      onComplete?.(values);
      if (onSubmit) {
        onSubmit(e);
      }
      // Without an `action`, a native submit would reload the page and discard the flow
      if (!props.action && !e.defaultPrevented) {
        e.preventDefault();
      }
    };

    const contextValue = React.useMemo<QuestionnaireContextValue>(
      () => ({
        itemNames,
        registerItem,
        updateItemMeta,
        getItemMeta,
        registerInput,
        getInputNames,
        isItemReachable,
        activeItem,
        setActiveItem,
        direction,
        goToPrevious,
        goToNext,
        skipCurrent,
        resetQuestionnaire,
        isFirst,
        isLast,
        canGoBack,
        canSkip,
        activeIndex,
        totalItems,
        percentage,
        values,
        setAnswer,
        errors,
        setError,
        errorShakeKey,
        messages,
        shortcuts,
        items,
        hiddenUntilFound,
        hasUserNavigatedRef,
      }),
      [
        itemNames,
        registerItem,
        updateItemMeta,
        getItemMeta,
        registerInput,
        getInputNames,
        isItemReachable,
        activeItem,
        setActiveItem,
        direction,
        goToPrevious,
        goToNext,
        skipCurrent,
        resetQuestionnaire,
        isFirst,
        isLast,
        canGoBack,
        canSkip,
        activeIndex,
        totalItems,
        percentage,
        values,
        setAnswer,
        errors,
        setError,
        errorShakeKey,
        messages,
        shortcuts,
        items,
        hiddenUntilFound,
      ]
    );

    // Serialize default/external answer keys whose compound <Questionnaire.Input> hasn't mounted yet
    const itemNameSet = React.useMemo(() => new Set(itemNames), [itemNames]);
    const unmountedValueInputs = React.useMemo(() => {
      const nodes: React.ReactNode[] = [];
      for (const [key, val] of Object.entries(values)) {
        if (itemNameSet.has(key) || registeredInputNames.has(key)) continue;
        if (Array.isArray(val)) {
          val.forEach((entry, idx) => {
            if (entry !== undefined && entry !== null && entry !== '') {
              nodes.push(
                <Input.Root key={`${key}-${idx}`} type="hidden" name={key} value={String(entry)} />
              );
            }
          });
        } else if (val !== undefined && val !== null && val !== '') {
          nodes.push(<Input.Root key={key} type="hidden" name={key} value={String(val)} />);
        }
      }
      return nodes;
    }, [values, itemNameSet, registeredInputNames]);

    // Auto-render data-driven items when items array is provided without children
    const renderedChildren =
      children ??
      (items && items.length > 0 ? (
        <>
          <QuestionnaireProgress />
          {items.map((itemDef) => (
            <QuestionnaireItem
              key={itemDef.name}
              name={itemDef.name}
              required={itemDef.required}
              multiple={itemDef.multiple}
              type={itemDef.type}
            >
              <QuestionnaireTitle>{itemDef.prompt ?? itemDef.title}</QuestionnaireTitle>
              {itemDef.description && (
                <QuestionnaireDescription>{itemDef.description}</QuestionnaireDescription>
              )}
              {itemDef.choices && itemDef.choices.length > 0 && (
                <QuestionnaireChoices>
                  {itemDef.choices.map((choice) => (
                    <QuestionnaireChoice
                      key={choice.value}
                      value={choice.value}
                      label={choice.label}
                      description={choice.description}
                      shortcut={choice.shortcut}
                      disabled={choice.disabled}
                    />
                  ))}
                </QuestionnaireChoices>
              )}
              {itemDef.input && (
                <QuestionnaireInput
                  name={itemDef.input.name}
                  label={itemDef.input.label}
                  placeholder={itemDef.input.placeholder}
                />
              )}
              <QuestionnaireError />
            </QuestionnaireItem>
          ))}
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <div className="flex flex-wrap items-center justify-end gap-2 ms-auto">
              <QuestionnaireSkip />
              <QuestionnaireNext />
              <QuestionnaireSubmit />
            </div>
          </QuestionnaireActions>
        </>
      ) : null);

    return (
      <QuestionnaireContext.Provider value={contextValue}>
        <form
          ref={ref}
          data-state={isLast ? 'last' : isFirst ? 'first' : 'in-progress'}
          data-status={isLast && isCurrentStepValid ? 'can-submit' : 'answering'}
          onSubmit={handleSubmit}
          className={cn(
            '@container w-full flex flex-col',
            variant === 'card' &&
              'max-w-2xl mx-auto bg-surface rounded-lg border border-transparent shadow-card forced-colors:border-on-surface',
            className
          )}
          {...props}
        >
          {unmountedValueInputs}
          <div className={cn('w-full flex flex-col overflow-x-clip', variant === 'card' && 'p-4 @sm:p-6 @md:p-8')}>
            {renderedChildren}
          </div>
        </form>
      </QuestionnaireContext.Provider>
    );
  };
QuestionnaireRoot.displayName = 'QuestionnaireRoot';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Progress
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  format?: (info: { current: number; total: number; percentage: number }) => React.ReactNode;
  showIndicator?: boolean;
  showBar?: boolean;
}

export const QuestionnaireProgress = ({ className, format, showIndicator = true, showBar = true, ref, ...props }: QuestionnaireProgressProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const { activeIndex, totalItems, percentage, isLast, messages } = useQuestionnaire();

    if (totalItems === 0) return null;

    const current = activeIndex + 1;
    const labelText = format
      ? format({ current, total: totalItems, percentage })
      : messages?.questionProgress
        ? messages.questionProgress(current, totalItems)
        : `Question ${current} of ${totalItems}`;
    const barAriaLabel = messages?.progressAriaLabel
      ? messages.progressAriaLabel(current, totalItems)
      : `Questionnaire progress: ${current} of ${totalItems}`;

    return (
      <div
        ref={ref}
        data-status={isLast ? 'complete' : 'in-progress'}
        data-active-step={current}
        data-total-steps={totalItems}
        className={cn('flex flex-col gap-2 w-full mb-6', className)}
        {...props}
      >
        {showIndicator && (
          <div className="flex items-center justify-between font-sans text-sm font-medium text-on-surface-variant">
            <span>{labelText}</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-on-surface-variant">
              {Math.round(percentage)}%
            </span>
          </div>
        )}
        {showBar && (
          <Progress
            value={percentage}
            max={100}
            size="sm"
            aria-label={barAriaLabel}
          />
        )}
      </div>
    );
  };
QuestionnaireProgress.displayName = 'QuestionnaireProgress';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Item
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireItemProps extends React.HTMLAttributes<HTMLFieldSetElement> {
  name: string;
  required?: boolean;
  /** Accept more than one fixed answer */
  multiple?: boolean;
  /** @deprecated Use `multiple` */
  type?: 'single' | 'multiple';
  hiddenUntilFound?: boolean;
}

export const QuestionnaireItem = (
    {
      className,
      name,
      required = false,
      multiple,
      type: typeProp,
      hiddenUntilFound: itemHiddenUntilFound,
      children,
      ref,
      ...props
    }: QuestionnaireItemProps & { ref?: React.Ref<HTMLFieldSetElement> }
  ) => {
    const type = resolveItemType(multiple, typeProp);
    const titleId = React.useId();
    const errorId = `${titleId}-error`;
    const {
      registerItem,
      updateItemMeta,
      getInputNames,
      isItemReachable,
      activeItem,
      setActiveItem,
      direction,
      values,
      setAnswer,
      shortcuts,
      errors,
      hiddenUntilFound: rootHiddenUntilFound,
      hasUserNavigatedRef,
    } = useQuestionnaire();

    const shouldHiddenUntilFound = itemHiddenUntilFound ?? rootHiddenUntilFound ?? false;
    const canRevealUntilFound = shouldHiddenUntilFound && isItemReachable(name);

    const fieldsetRef = React.useRef<HTMLFieldSetElement | null>(null);

    // Merge internal and forwarded refs
    const setRefs = useMergedRefs(fieldsetRef, ref);

    // Register item name with initial metadata once per mount so metadata updates never reorder declared items
    const initialMetaRef = React.useRef({ required, type });
    React.useEffect(() => {
      return registerItem(name, initialMetaRef.current);
    }, [registerItem, name]);

    React.useEffect(() => {
      updateItemMeta(name, { required, type });
    }, [updateItemMeta, name, required, type]);

    const isActive = activeItem === name;
    const hasError = Boolean(errors[name]);

    // Registered choices for this item
    const [choices, setChoices] = React.useState<RegisteredChoice[]>([]);

    const registerChoice = React.useCallback((choice: RegisteredChoice) => {
      setChoices((prev) => {
        const existingIdx = prev.findIndex((c) => c.value === choice.value);
        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          if (
            existing.shortcut === choice.shortcut &&
            existing.disabled === choice.disabled
          ) {
            return prev;
          }
          const next = [...prev];
          next[existingIdx] = choice;
          return next;
        }
        return [...prev, choice];
      });
      return () => {
        setChoices((prev) => prev.filter((c) => c.value !== choice.value));
      };
    }, []);

    // Automatic shortcut generator for choices in this item
    const getShortcutForChoice = React.useCallback(
      (choiceValue: string, explicitShortcut?: string): string | undefined => {
        if (explicitShortcut) return explicitShortcut;
        if (!shortcuts) return undefined;

        const idx = choices.findIndex((c) => c.value === choiceValue);
        if (idx < 0) return undefined;

        if (shortcuts === 'numbers') {
          return idx < 9 ? String(idx + 1) : undefined;
        }
        // Letters mode (default)
        return idx < 26 ? String.fromCharCode(65 + idx) : undefined;
      },
      [choices, shortcuts]
    );

    // Focus active item only after explicit user step transitions (never steal focus on initial mount)
    const prevIsActiveRef = React.useRef(isActive);
    React.useEffect(() => {
      const el = fieldsetRef.current;
      if (!el) return;
      if (isActive) {
        el.removeAttribute('inert');
        if (!prevIsActiveRef.current && hasUserNavigatedRef.current) {
          el.focus({ preventScroll: true });
        }
      } else if (canRevealUntilFound) {
        el.removeAttribute('inert');
      } else {
        el.setAttribute('inert', '');
      }
      prevIsActiveRef.current = isActive;
    }, [isActive, canRevealUntilFound, hasUserNavigatedRef]);

    // Hidden until found support (beforematch event for browser Ctrl+F find-in-page)
    React.useEffect(() => {
      const el = fieldsetRef.current;
      if (!el || !shouldHiddenUntilFound) return;

      if (isActive) {
        el.removeAttribute('hidden');
      } else if (canRevealUntilFound) {
        el.setAttribute('hidden', 'until-found');
      } else {
        el.setAttribute('hidden', '');
      }

      if (!canRevealUntilFound) return;

      const handleBeforeMatch = () => {
        setActiveItem(name);
      };

      el.addEventListener('beforematch', handleBeforeMatch);
      return () => {
        el.removeEventListener('beforematch', handleBeforeMatch);
      };
    }, [isActive, shouldHiddenUntilFound, canRevealUntilFound, setActiveItem, name]);

    // Keyboard shortcuts listener when active
    React.useEffect(() => {
      if (!isActive || !shortcuts) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;

        // Only react to keys pressed inside this questionnaire form,
        // and never while a native control (text entry, button, link, select) has focus
        const target = event.target as HTMLElement | null;
        const form = fieldsetRef.current?.closest('form');
        if (!target || !form?.contains(target)) {
          return;
        }
        if (
          target.isContentEditable ||
          target.closest('input, textarea, select, button, a[href], summary')
        ) {
          return;
        }
        if (event.metaKey || event.ctrlKey || event.altKey) {
          return;
        }

        const pressedKey = event.key.toUpperCase();
        for (const choice of choices) {
          const assigned = getShortcutForChoice(choice.value, choice.shortcut);
          if (assigned && assigned.toUpperCase() === pressedKey && !choice.disabled) {
            event.preventDefault();
            // Toggle selection
            if (type === 'multiple') {
              const currentList = Array.isArray(values[name]) ? values[name] : [];
              const nextList = currentList.includes(choice.value)
                ? currentList.filter((v: string) => v !== choice.value)
                : [...currentList, choice.value];
              setAnswer(name, nextList, name);
            } else {
              setAnswer(name, choice.value, name);
            }
            break;
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, shortcuts, choices, getShortcutForChoice, type, values, name, setAnswer]);

    const currentError = errors[name];
    const itemContextValue = React.useMemo<QuestionnaireItemContextValue>(
      () => ({
        name,
        required,
        type,
        isActive,
        direction,
        registerChoice,
        choices,
        getShortcutForChoice,
        error: currentError,
        titleId,
        errorId,
        hiddenUntilFound: shouldHiddenUntilFound,
      }),
      [
        name,
        required,
        type,
        isActive,
        direction,
        registerChoice,
        choices,
        getShortcutForChoice,
        currentError,
        titleId,
        errorId,
        shouldHiddenUntilFound,
      ]
    );

    // One entry per selected value, matching FormData.getAll(name)
    const rawValue = values[name];
    const hiddenInputs =
      type === 'multiple'
        ? (Array.isArray(rawValue) ? rawValue : [])
            .filter((val) => val !== undefined && val !== null && val !== '')
            .map((val) => (
              <Input.Root key={String(val)} type="hidden" name={name} value={String(val)} />
            ))
        : rawValue !== undefined &&
          rawValue !== null &&
          rawValue !== '' && (
            <Input.Root type="hidden" name={name} value={String(rawValue)} />
          );

    // Free-text inputs unmount with inactive items, so keep their answers in the form
    const inactiveTextInputs = getInputNames(name)
      .filter((fieldName) => {
        const v = values[fieldName];
        return v !== undefined && v !== null && v !== '';
      })
      .map((fieldName) => (
        <Input.Root key={fieldName} type="hidden" name={fieldName} value={String(values[fieldName])} />
      ));

    if (!isActive && !shouldHiddenUntilFound) {
      return (
        <fieldset
          ref={setRefs}
          hidden
          aria-hidden="true"
          data-state="inactive"
          data-required={required ? '' : undefined}
          className="border-none p-0 m-0 hidden"
          {...props}
        >
          {/* Synchronize form data for native FormData submissions */}
          {hiddenInputs}
          {inactiveTextInputs}
        </fieldset>
      );
    }

    return (
      <QuestionnaireItemContext.Provider value={itemContextValue}>
        <fieldset
          ref={setRefs}
          tabIndex={-1}
          aria-hidden={!isActive && !canRevealUntilFound ? true : undefined}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={hasError ? errorId : undefined}
          data-state={isActive ? 'active' : 'inactive'}
          data-active={isActive ? '' : undefined}
          data-required={required ? '' : undefined}
          data-invalid={hasError ? '' : undefined}
          className={cn(
            'w-full border-none p-0 m-0 flex flex-col focus:outline-none',
            !isActive && shouldHiddenUntilFound && '[&[hidden]:not([hidden="until-found"])]:hidden',
            isActive && (direction === 'forward' ? 'animate-step-forward' : 'animate-step-backward'),
            'motion-reduce:animate-none',
            className
          )}
          {...props}
        >
          {/* Hidden inputs to guarantee standard FormData serialization */}
          {hiddenInputs}
          {children}
        </fieldset>
      </QuestionnaireItemContext.Provider>
    );
  };
QuestionnaireItem.displayName = 'QuestionnaireItem';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Title
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireTitleProps extends React.HTMLAttributes<HTMLLegendElement> {}

export const QuestionnaireTitle = ({ className, children, ref, ...props }: QuestionnaireTitleProps & { ref?: React.Ref<HTMLLegendElement> }) => {
    const itemContext = useQuestionnaireItem();
    return (
      <legend
        ref={ref}
        id={itemContext?.titleId}
        className={cn(
          'font-heading font-semibold text-xl @md:text-2xl text-on-surface mb-2 p-0 w-full leading-tight text-balance',
          className
        )}
        {...props}
      >
        {children}
      </legend>
    );
  };
QuestionnaireTitle.displayName = 'QuestionnaireTitle';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Description
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

export const QuestionnaireDescription = ({ className, children, ref, ...props }: QuestionnaireDescriptionProps & { ref?: React.Ref<HTMLParagraphElement> }) => {
  return (
    <p
      ref={ref}
      className={cn('font-sans text-base text-on-surface-variant mb-6 leading-relaxed text-pretty', className)}
      {...props}
    >
      {children}
    </p>
  );
};
QuestionnaireDescription.displayName = 'QuestionnaireDescription';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Choices
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoicesProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3;
}

export const QuestionnaireChoices = ({ className, columns = 1, children, ref, ...props }: QuestionnaireChoicesProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const itemContext = useQuestionnaireItem();
    const isMultiple = itemContext?.type === 'multiple';

    return (
      <div
        ref={ref}
        role={isMultiple ? 'group' : 'radiogroup'}
        aria-labelledby={itemContext?.titleId}
        className={cn(
          'w-full',
          columns === 1 && 'flex flex-col gap-2.5',
          columns === 2 && 'grid grid-cols-1 @xl:grid-cols-2 gap-2.5',
          columns === 3 && 'grid grid-cols-1 @lg:grid-cols-2 @xl:grid-cols-3 gap-2.5',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  };
QuestionnaireChoices.displayName = 'QuestionnaireChoices';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Choice
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
}

export const QuestionnaireChoice = (
    {
      className,
      value,
      label,
      description,
      shortcut,
      disabled = false,
      onClick,
      onKeyDown,
      children,
      ref,
      ...props
    }: QuestionnaireChoiceProps & { ref?: React.Ref<HTMLDivElement> }
  ) => {
    const rootContext = useQuestionnaire();
    const itemContext = useQuestionnaireItem();

    const isMultiple = itemContext?.type === 'multiple';
    const itemName = itemContext?.name ?? '';
    const choices = itemContext?.choices ?? [];

    // Register with item
    const registerChoice = itemContext?.registerChoice;
    React.useEffect(() => {
      return registerChoice?.({ value, shortcut, disabled });
    }, [registerChoice, value, shortcut, disabled]);

    // Current selection state
    const currentAnswer = rootContext.values[itemName];
    const isSelected = isMultiple
      ? Array.isArray(currentAnswer) && currentAnswer.includes(value)
      : currentAnswer === value;

    const shortcutKey = itemContext?.getShortcutForChoice(value, shortcut);

    const toggle = () => {
      if (disabled) return;
      if (isMultiple) {
        const currentList = Array.isArray(currentAnswer) ? currentAnswer : [];
        const nextList = currentList.includes(value)
          ? currentList.filter((v: string) => v !== value)
          : [...currentList, value];
        rootContext.setAnswer(itemName, nextList, itemName);
      } else {
        rootContext.setAnswer(itemName, value, itemName);
      }
    };

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (onClick) onClick(e);
      if (e.defaultPrevented) return;
      toggle();
    };

    // WAI-ARIA roving tabindex and arrow key navigation
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (onKeyDown) onKeyDown(e);
      if (e.defaultPrevented || e.nativeEvent.isComposing || e.keyCode === 229) return;

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggle();
        return;
      }

      // WAI-ARIA radio pattern: arrows move focus to the next enabled radio (wrapping) and select it
      if (!isMultiple) {
        const step =
          e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (step === 0) return;
        e.preventDefault();
        const group = e.currentTarget.closest('[role="radiogroup"]');
        const radios = Array.from(
          group?.querySelectorAll<HTMLElement>('[role="radio"]:not([aria-disabled="true"])') ?? []
        );
        const currentIdx = radios.indexOf(e.currentTarget);
        if (currentIdx < 0 || radios.length < 2) return;
        const next = radios[(currentIdx + step + radios.length) % radios.length];
        next.focus();
        next.click();
      }
    };

    // Determine tabindex: in radiogroup, enabled active/selected choice gets 0; else first enabled choice gets 0
    let tabIndex = disabled ? -1 : 0;
    if (!isMultiple && choices.length > 0) {
      if (isSelected && !disabled) {
        tabIndex = 0;
      } else {
        const hasEnabledSelected = choices.some((c) => c.value === currentAnswer && !c.disabled);
        const firstEnabled = choices.find((c) => !c.disabled);
        tabIndex = !hasEnabledSelected && firstEnabled?.value === value ? 0 : -1;
      }
    }

    const choiceUid = React.useId();
    const labelId = `${choiceUid}-label`;
    const descriptionId = `${choiceUid}-desc`;
    const isMultipleBool = Boolean(isMultiple);

    const choiceContextValue = React.useMemo<QuestionnaireChoiceContextValue>(
      () => ({
        value,
        isSelected,
        isMultiple: isMultipleBool,
        shortcutKey,
        disabled,
        description,
        labelId,
        descriptionId,
      }),
      [
        value,
        isSelected,
        isMultipleBool,
        shortcutKey,
        disabled,
        description,
        labelId,
        descriptionId,
      ]
    );

    return (
      <QuestionnaireChoiceContext.Provider value={choiceContextValue}>
        <div
          ref={ref}
          role={isMultiple ? 'checkbox' : 'radio'}
          aria-checked={isSelected}
          aria-disabled={disabled}
          aria-keyshortcuts={shortcutKey ? shortcutKey.toUpperCase() : undefined}
          aria-labelledby={props['aria-labelledby'] ?? (label !== undefined || !children ? labelId : undefined)}
          aria-describedby={props['aria-describedby'] ?? (description ? descriptionId : undefined)}
          tabIndex={tabIndex}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          data-state={isSelected ? 'checked' : 'unchecked'}
          data-checked={isSelected ? '' : undefined}
          data-disabled={disabled ? '' : undefined}
          data-invalid={itemContext?.error ? '' : undefined}
          className={cn(
            'group w-full min-h-11 py-3 px-4 rounded-md flex items-center justify-between gap-3 text-start cursor-pointer select-none',
            'transition-colors duration-quick ease-standard motion-reduce:transition-none',
            // Focus vs Selection Distinction per DESIGN.md:
            // Floating 2px focus ring with outline-offset: 2px
            'focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2',
            // Constant 2px border eliminates 1px layout shift when toggling selection
            isSelected
              ? 'border-2 border-primary bg-primary-container text-on-primary-container'
              : 'border-2 border-outline-variant bg-surface hover:border-outline hover:bg-state-hover text-on-surface',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
            className
          )}
          {...props}
        >
          {children ? (
            children
          ) : (
            <>
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <QuestionnaireChoiceInput />
                <QuestionnaireChoiceLabel>{label ?? value}</QuestionnaireChoiceLabel>
              </div>
              {shortcutKey && <QuestionnaireChoiceShortcut>{shortcutKey}</QuestionnaireChoiceShortcut>}
            </>
          )}
        </div>
      </QuestionnaireChoiceContext.Provider>
    );
  };
QuestionnaireChoice.displayName = 'QuestionnaireChoice';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.ChoiceInput
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceInputProps extends React.HTMLAttributes<HTMLSpanElement> {}

export const QuestionnaireChoiceInput = ({ className, ref, ...props }: QuestionnaireChoiceInputProps & { ref?: React.Ref<HTMLSpanElement> }) => {
    const choiceContext = useQuestionnaireChoice();
    const isSelected = choiceContext?.isSelected ?? false;
    const isMultiple = choiceContext?.isMultiple ?? false;

    return (
      <span
        ref={ref}
        aria-hidden="true"
        data-state={isSelected ? 'checked' : 'unchecked'}
        data-checked={isSelected ? '' : undefined}
        className={cn(
          'relative flex items-center justify-center shrink-0 mt-0.5 border-2 transition-colors duration-quick ease-standard motion-reduce:transition-none',
          isMultiple ? 'size-5 rounded-sm' : 'size-5 rounded-full',
          isSelected
            ? isMultiple
              ? 'border-primary bg-primary text-on-primary'
              : 'border-primary bg-surface'
            : 'border-outline group-hover:border-on-surface-variant bg-surface',
          className
        )}
        {...props}
      >
        {isSelected &&
          (isMultiple ? (
            <Icon name="check" size="xs" aria-hidden="true" />
          ) : (
            <span className="size-2.5 rounded-full bg-primary" />
          ))}
      </span>
    );
  };
QuestionnaireChoiceInput.displayName = 'QuestionnaireChoiceInput';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.ChoiceLabel
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceLabelProps extends React.HTMLAttributes<HTMLDivElement> {
  description?: React.ReactNode;
}

export const QuestionnaireChoiceLabel = ({ className, children, description, ref, ...props }: QuestionnaireChoiceLabelProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const choiceContext = useQuestionnaireChoice();
    const desc = description ?? choiceContext?.description;
    const isSelected = choiceContext?.isSelected ?? false;

    return (
      <div ref={ref} className={cn('flex flex-col flex-1 text-start min-w-0', className)} {...props}>
        <span
          id={choiceContext?.labelId}
          className={cn(
            'font-sans text-base font-medium select-none leading-snug',
            isSelected ? 'text-on-primary-container' : 'text-on-surface'
          )}
        >
          {children}
        </span>
        {desc && (
          <span
            id={choiceContext?.descriptionId}
            className={cn(
              'font-sans text-sm select-none mt-0.5 leading-normal',
              isSelected ? 'text-on-primary-container/85' : 'text-on-surface-variant'
            )}
          >
            {desc}
          </span>
        )}
      </div>
    );
  };
QuestionnaireChoiceLabel.displayName = 'QuestionnaireChoiceLabel';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.ChoiceShortcut
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireChoiceShortcutProps extends React.HTMLAttributes<HTMLElement> {}

export const QuestionnaireChoiceShortcut = ({ className, children, ref, ...props }: QuestionnaireChoiceShortcutProps & { ref?: React.Ref<HTMLElement> }) => {
    const choiceContext = useQuestionnaireChoice();
    const shortcutKey = children || choiceContext?.shortcutKey;

    if (!shortcutKey) return null;

    return (
      <Kbd ref={ref} aria-hidden="true" size="sm" className={cn('shrink-0 select-none', className)} {...props}>
        {shortcutKey}
      </Kbd>
    );
  };
QuestionnaireChoiceShortcut.displayName = 'QuestionnaireChoiceShortcut';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Input
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireInputProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Input>, 'size'> {
  name?: string;
  label?: string;
  placeholder?: string;
}

export const QuestionnaireInput = (
    {
      name,
      label,
      placeholder,
      className,
      value,
      onChange,
      error,
      ref,
      ...props
    }: QuestionnaireInputProps & { ref?: React.Ref<HTMLInputElement> }
  ) => {
    const itemContext = useQuestionnaireItem();
    const rootContext = useQuestionnaire();
    const fieldName = name || (itemContext ? `${itemContext.name}_text` : 'custom_input');
    const generatedId = React.useId();
    const inputId = props.id ?? generatedId;
    const registerInput = rootContext.registerInput;
    const itemName = itemContext?.name;
    const resolvedPlaceholder =
      placeholder ?? rootContext.messages?.otherAnswerPlaceholder ?? 'Type another answer…';
    const resolvedFallbackLabel = rootContext.messages?.otherAnswerLabel ?? 'Another answer';

    React.useEffect(() => {
      if (itemName) registerInput(itemName, fieldName);
    }, [registerInput, itemName, fieldName]);

    const rawValue = value !== undefined ? value : rootContext?.values[fieldName];
    const textValue = (typeof rawValue === 'boolean' ? '' : rawValue) ?? '';

    const handleChange: React.ComponentPropsWithoutRef<typeof Input>['onChange'] = (e) => {
      if (onChange) {
        onChange(e);
      }
      if (rootContext) {
        rootContext.setAnswer(fieldName, e.target.value, itemContext?.name);
      }
    };

    return (
      <Field.Root className={cn('w-full mt-3', className)}>
        <Field.Label htmlFor={inputId} className={label ? undefined : 'sr-only'}>
          {label ?? resolvedFallbackLabel}
        </Field.Label>
        <Input
          ref={ref}
          name={fieldName}
          value={textValue}
          onChange={handleChange}
          placeholder={resolvedPlaceholder}
          error={error ?? Boolean(itemContext?.error)}
          className="w-full"
          {...props}
          id={inputId}
        />
      </Field.Root>
    );
  };
QuestionnaireInput.displayName = 'QuestionnaireInput';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Error
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireErrorProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string;
}

export const QuestionnaireError = ({ name, className, children, ref, ...props }: QuestionnaireErrorProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const itemContext = useQuestionnaireItem();
    const rootContext = useQuestionnaire();

    const itemName = name || itemContext?.name;
    const errorText = children || (itemName ? rootContext.errors[itemName] : itemContext?.error);

    if (!errorText) return null;

    const resolvedErrorId =
      props.id ??
      (itemContext && (!name || name === itemContext.name)
        ? itemContext.errorId
        : itemName
          ? `${itemName}-error`
          : undefined);

    return (
      <div
        key={`${itemName ?? 'err'}-${rootContext.errorShakeKey}`}
        ref={ref}
        role="alert"
        id={resolvedErrorId}
        aria-live="assertive"
        data-state="visible"
        className={cn(
          'flex items-center gap-1.5 font-sans text-sm font-medium text-error select-none mt-3 animate-error-shake motion-reduce:animate-none',
          className
        )}
        {...props}
      >
        <Icon name="error" size="sm" aria-hidden="true" />
        <span>{errorText}</span>
      </div>
    );
  };
QuestionnaireError.displayName = 'QuestionnaireError';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Actions
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireActionsProps extends React.HTMLAttributes<HTMLDivElement> {}

export const QuestionnaireActions = ({ className, children, ref, ...props }: QuestionnaireActionsProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 pt-6 mt-6 border-t border-outline-variant w-full',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  };
QuestionnaireActions.displayName = 'QuestionnaireActions';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Previous
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnairePreviousProps
  extends React.ComponentPropsWithoutRef<typeof Button> {
  showIcon?: boolean;
  hideWhenDisabled?: boolean;
  hideWhenFirst?: boolean;
}

export const QuestionnairePrevious = (
    {
      className,
      showIcon = true,
      hideWhenDisabled = false,
      hideWhenFirst = false,
      children = 'Previous',
      disabled,
      onClick,
      type = 'button',
      ref,
      ...props
    }: QuestionnairePreviousProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const rootContext = useQuestionnaire();
    const canGoBack = rootContext ? rootContext.canGoBack : false;
    const isFirst = rootContext ? rootContext.isFirst : false;
    const isDisabled = disabled ?? !canGoBack;

    if ((hideWhenDisabled && isDisabled) || (hideWhenFirst && isFirst)) {
      return null;
    }

    return (
      <Button
        ref={ref}
        type={type}
        variant="outline"
        colorRole="neutral"
        disabled={isDisabled}
        data-state={isDisabled ? 'disabled' : 'enabled'}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && rootContext) {
            e.preventDefault();
            rootContext.goToPrevious();
          }
        }}
        className={className}
        {...props}
      >
        {showIcon && <Icon name="arrow_back" size="md" directional aria-hidden="true" />}
        <span>{children}</span>
      </Button>
    );
  };
QuestionnairePrevious.displayName = 'QuestionnairePrevious';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Skip
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireSkipProps
  extends React.ComponentPropsWithoutRef<typeof Button> {
  showIcon?: boolean;
  hideWhenDisabled?: boolean;
}

export const QuestionnaireSkip = (
    {
      className,
      showIcon = true,
      hideWhenDisabled = true,
      children = 'Skip',
      disabled,
      onClick,
      type = 'button',
      ref,
      ...props
    }: QuestionnaireSkipProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const rootContext = useQuestionnaire();
    const canSkip = rootContext ? rootContext.canSkip : true;
    const isDisabled = disabled ?? !canSkip;

    if (hideWhenDisabled && isDisabled) {
      return null;
    }

    return (
      <Button
        ref={ref}
        type={type}
        variant="text"
        colorRole="neutral"
        disabled={isDisabled}
        data-state={isDisabled ? 'disabled' : 'enabled'}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && rootContext) {
            e.preventDefault();
            rootContext.skipCurrent();
          }
        }}
        className={className}
        {...props}
      >
        <span>{children}</span>
        {showIcon && <Icon name="skip_next" size="md" directional aria-hidden="true" />}
      </Button>
    );
  };
QuestionnaireSkip.displayName = 'QuestionnaireSkip';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Next
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireNextProps
  extends React.ComponentPropsWithoutRef<typeof Button> {
  showIcon?: boolean;
  hideWhenLast?: boolean;
}

export const QuestionnaireNext = (
    {
      className,
      showIcon = true,
      hideWhenLast = true,
      children = 'Next',
      disabled,
      onClick,
      type = 'button',
      ref,
      ...props
    }: QuestionnaireNextProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const rootContext = useQuestionnaire();
    const isLast = rootContext ? rootContext.isLast : false;

    if (hideWhenLast && isLast) {
      return null;
    }

    return (
      <Button
        ref={ref}
        type={type}
        variant="filled"
        colorRole="primary"
        disabled={disabled}
        data-state="enabled"
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && rootContext) {
            e.preventDefault();
            rootContext.goToNext();
          }
        }}
        className={className}
        {...props}
      >
        <span>{children}</span>
        {showIcon && <Icon name="arrow_forward" size="md" directional aria-hidden="true" />}
      </Button>
    );
  };
QuestionnaireNext.displayName = 'QuestionnaireNext';

/* -------------------------------------------------------------------------------------------------
 * Questionnaire.Submit
 * -----------------------------------------------------------------------------------------------*/

export interface QuestionnaireSubmitProps
  extends React.ComponentPropsWithoutRef<typeof Button> {
  showIcon?: boolean;
  showOnlyWhenLast?: boolean;
}

export const QuestionnaireSubmit = (
    {
      className,
      showIcon = true,
      showOnlyWhenLast = true,
      children = 'Submit',
      type = 'submit',
      ref,
      ...props
    }: QuestionnaireSubmitProps & { ref?: React.Ref<HTMLButtonElement> }
  ) => {
    const rootContext = useQuestionnaire();
    const isLast = rootContext ? rootContext.isLast : true;

    if (showOnlyWhenLast && !isLast) {
      return null;
    }

    return (
      <Button
        ref={ref}
        variant="filled"
        colorRole="primary"
        type={type}
        data-state="enabled"
        className={className}
        {...props}
      >
        <span>{children}</span>
        {showIcon && <Icon name="check" size="md" aria-hidden="true" />}
      </Button>
    );
  };
QuestionnaireSubmit.displayName = 'QuestionnaireSubmit';

/* -------------------------------------------------------------------------------------------------
 * Compound & Flat Exports
 * -----------------------------------------------------------------------------------------------*/

export const Questionnaire = Object.assign(QuestionnaireRoot, {
  Root: QuestionnaireRoot,
  Progress: QuestionnaireProgress,
  Item: QuestionnaireItem,
  Title: QuestionnaireTitle,
  Description: QuestionnaireDescription,
  Choices: QuestionnaireChoices,
  Choice: QuestionnaireChoice,
  ChoiceInput: QuestionnaireChoiceInput,
  ChoiceLabel: QuestionnaireChoiceLabel,
  ChoiceShortcut: QuestionnaireChoiceShortcut,
  Input: QuestionnaireInput,
  Error: QuestionnaireError,
  Actions: QuestionnaireActions,
  Previous: QuestionnairePrevious,
  Skip: QuestionnaireSkip,
  Next: QuestionnaireNext,
  Submit: QuestionnaireSubmit,
});

export default Questionnaire;
