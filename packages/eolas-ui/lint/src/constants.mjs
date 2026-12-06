export const RAW_HTML_CONTROL_MESSAGES = {
  button: 'Direct <button> usage is prohibited outside primitives. Use <Button> or <UnstyledButton> from @/components/ui/button.',
  input: 'Direct <input> usage is prohibited outside primitives. Use <Input> from @/components/ui/input.',
  select: 'Direct <select> usage is prohibited outside primitives. Use <Select> from @/components/ui/select.',
  textarea: 'Direct <textarea> usage is prohibited outside primitives. Use <Textarea> from @/components/ui/textarea.',
  dialog: 'Direct <dialog> usage is prohibited outside primitives. Use <Dialog> from @/components/ui/dialog.',
};

export const STATIC_CLICKABLE_TAGS = new Set([
  'div',
  'span',
  'li',
  'tr',
  'td',
  'section',
  'svg',
  'article',
  'header',
  'footer',
  'p',
  'img',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'figure',
  'figcaption',
  'blockquote',
  'main',
  'aside',
  'nav',
  'table',
  'tbody',
  'th',
  'dt',
  'dd',
  'canvas',
]);

export const CLICKABLE_POINTER_ATTRS = new Set([
  'onClick',
  'onPointerDown',
  'onMouseDown',
  'onDoubleClick',
]);

export const INTERACTIVE_ARIA_ROLES = new Set([
  'button',
  'link',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
  'switch',
  'tab',
  'treeitem',
  'checkbox',
  'gridcell',
  'row',
  'combobox',
  'listbox',
  'slider',
  'spinbutton',
  'textbox',
  'searchbox',
]);

export const LIGHT_SURFACE_TERTIARY_UTILITIES = new Set([
  'text-tertiary',
  'border-tertiary',
  'border-s-tertiary',
  'border-e-tertiary',
  'border-t-tertiary',
  'border-b-tertiary',
  'border-x-tertiary',
  'border-y-tertiary',
  'border-l-tertiary',
  'border-r-tertiary',
  'ring-tertiary',
  'outline-tertiary',
  'decoration-tertiary',
  'divide-tertiary',
  'fill-tertiary',
  'stroke-tertiary',
  'caret-tertiary',
  'accent-tertiary',
]);

export const WRAPPED_HEADLESS_LIBS = [
  '@base-ui/react',
  '@base-ui-components/react',
  '@headlessui/react',
  'react-aria-components',
  '@ark-ui/react',
];

export const ICON_BUTTON_COMPONENT_NAMES = new Set([
  'Button',
  'ButtonRoot',
  'Button.Root',
  'UnstyledButton',
  'Button.Unstyled',
  'IconButton',
  'InputGroupButton',
  'InputGroup.Button',
  'ToolbarButton',
  'Toolbar.Button',
  'Toggle',
  'PopoverTrigger',
  'Popover.Trigger',
  'MenuTrigger',
  'Menu.Trigger',
  'TooltipTrigger',
  'Tooltip.Trigger',
]);

export const SELF_LABELED_CLOSE_COMPONENTS = new Set([
  'DialogClose',
  'Dialog.Close',
  'DrawerClose',
  'Drawer.Close',
  'AlertDialogClose',
  'AlertDialog.Close',
]);

export const ICON_ELEMENT_NAMES = new Set([
  'Icon',
  'Icon.Toggle',
  'Icon.CrossFade',
  'ToggleIcon',
  'CrossFadeIcon',
  'Spinner',
  'svg',
]);

export const ICON_COMPONENT_SUFFIX_RE = /(?:^|\.)[A-Z][A-Za-z0-9]*Icon$/;

export const SQUARE_SHORTHAND_EXCLUDED_VALUES = new Set([
  'auto',
  'min',
  'max',
  'fit',
  'screen',
  'dvh',
  'svh',
  'lvh',
  'dvw',
  'svw',
  'lvw',
]);

export const OVERLAY_HTML_TAGS = new Set([
  'div',
  'section',
  'aside',
  'main',
  'article',
  'form',
  'nav',
  'header',
  'span',
]);

export const BANNED_LAYER_PACKAGES = [
  /^firebase(?:\/|$)/,
  /^@firebase(?:\/|$)/,
  /^@supabase(?:\/|$)/,
  /^@tanstack\/react-query(?:\/|$)/,
  /^axios(?:\/|$)/,
  /^swr(?:\/|$)/,
  /^zustand(?:\/|$)/,
  /^redux(?:\/|$)/,
  /^@reduxjs\/toolkit(?:\/|$)/,
  /^react-router(?:-dom)?(?:\/|$)/,
  /^@tanstack\/react-router(?:\/|$)/,
  /^@trpc(?:\/|$)/,
  /^@apollo\/client(?:\/|$)/,
  /^next(?:\/|$)/,
];

export const CARD_SURFACE_COMPONENTS = new Set([
  'Card',
  'Card.Root',
  'ChartCard',
  'AreaChartCard',
  'BarChartCard',
  'LineChartCard',
  'PieChartCard',
  'RadarChartCard',
  'RadialChartCard',
]);

export const REST_PROP_SPREAD_NAMES = new Set(['props', 'rest', 'restProps']);

export const BANNED_DOMAIN_LAYER_DIRS = new Set([
  'services',
  'api',
  'auth',
  'contexts',
  'storage',
  'adapters',
  'config',
  'db',
  'stores',
  'queries',
]);

export const MAX_CLASS_BRANCHES = 32;

export const NON_TEXT_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'button',
  'submit',
  'reset',
  'range',
  'file',
  'hidden',
]);

export const TEXT_ENTRY_COMPONENT_RE = /(?:Input|Textarea|TextArea|Search|Editor|Combobox|Autocomplete|OTP|Field)$/;

export const CLASS_HELPER_NAMES = new Set(['cn', 'clsx', 'twMerge', 'cva']);

export const BANNED_SPARKLE_ICONS = new Set([
  'stars',
  'stars_2',
  'spark',
  'auto_awesome',
  'auto_fix',
  'auto_fix_high',
  'auto_fix_normal',
  'auto_fix_off',
  'wand_stars',
  'wand_shine',
  'magic_button',
]);

export const ICON_COMPONENT_NAMES = new Set(['Icon', 'Icon.Toggle', 'Icon.CrossFade', 'ToggleIcon', 'CrossFadeIcon']);
export const ICON_PROP_NAMES = new Set(['name', 'onName', 'offName', 'fromName', 'toName', 'icon']);
export const GENERIC_ICON_PROP_NAMES = new Set(['icon', 'onName', 'offName', 'fromName', 'toName']);

export const SEMANTIC_TRIPLE_TINT_HUES = 'primary|secondary|tertiary|error|warning|success|neutral';
export const NUMERIC_TINT_RE = /^(bg|border(?:-(?:s|e|l|r|t|b|x|y))?|text)-([a-z]+)-\d{2,3}$/;
export const SEMANTIC_BG_BORDER_RE = new RegExp(`^(bg|border(?:-(?:s|e|l|r|t|b|x|y))?)-(${SEMANTIC_TRIPLE_TINT_HUES})(?:-container)?$`);
export const SEMANTIC_TEXT_RE = new RegExp(`^text-(${SEMANTIC_TRIPLE_TINT_HUES})(?:-container)?$`);

export const NUMERIC_HUE_TO_CANONICAL = {
  blue: 'primary',
  indigo: 'primary',
  teal: 'secondary',
  cyan: 'secondary',
  red: 'error',
  rose: 'error',
  amber: 'warning',
  yellow: 'warning',
  orange: 'warning',
  green: 'success',
  emerald: 'success',
  gray: 'neutral',
  slate: 'neutral',
  zinc: 'neutral',
  stone: 'neutral',
  neutral: 'neutral',
};

export const INVERTED_BG_TOKENS = new Set([
  'bg-on-surface',
  'bg-neutral',
  'bg-gray-900',
  'bg-slate-900',
  'bg-zinc-900',
  'bg-black',
]);

export const SPRING_EASING_CLASS_RE = /^(?:ease-bounce|ease-bounce-strong|ease-spring)$/;
export const SPRING_EASING_VAR_RE = /--ease-(?:spring|bounce)/;
export const CELEBRATORY_NAME_RE = /success[-_]?check|confetti|celebrat/i;

export const EQUALITY_OPERATORS = new Set(['===', '==', '!==', '!=']);
export const INVERTED_GUARD_NAME_RE = /(?:^|_)(?:is)?(?:inverted|dark|spotlight)(?:$|_)/i;
