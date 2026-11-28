// The shell shared by the console and the apps (decision 0033, shell
// contract 3): the component, its data and the addresses it draws, the
// theme and language controls its header draws, the brand's symbols,
// lettering and lockups it draws them with, which a host may draw on its own
// pages too (a sign-in card, an app's own header), and the company's tab
// icon that follows the theme (for id. and the console; an app keeps its
// own). Since 1.4.0 it also names the kept answer's one storage key and
// its two checks (kept.ts: keptText and readKept), and what a prerendered
// page waits for (activation.ts): a host keeps and reads the answer itself,
// and puts its side effects behind whenActivated; the shell stores nothing.
// Since 1.5.0 it gives the look's crossfade (motion.ts: lookChanger, over
// changeLook), which a host shows every change of theme or language through.
// Since 1.6.1 it tells a pointer from a key (input.ts: trackInput), so a
// focus ring shows after a key only, and its menus and dialogs move; an
// app's own menus may use the same rule against a double toggle (soonAfter,
// pressedAt, holdNextPress) and wait for a closing one (whenStill).
// Since 1.8.0 it draws the company's passing notices (toasts.ts): toast()
// and <ThcToaster> for a page that shows one and forgets it, <ThcToast> for
// one a component draws where it acts; four tones, a set time each, one
// stack.
//
// It imports vue and its own files only: never vue-router, the protocol
// crypto, the kit or a host's code (web/test/shell/static.spec.ts). The
// look is tokens.css, which a host imports itself, once, beside its own
// stylesheet.

export { default as ThcShell } from './Shell.vue'
export { default as ThcToast } from './ThcToast.vue'
export { default as ThcToaster } from './ThcToaster.vue'
export { default as ThcToastSaid } from './ThcToastSaid.vue'
export {
  clearToasts,
  closeToast,
  isToastTone,
  lifeOf,
  toast,
  type ToastAction,
  TOAST_END_REASONS,
  TOAST_KEYBOARD,
  type ToastEndReason,
  type ToastHandle,
  type ToastInput,
  TOAST_LIVES,
  TOAST_PLACES,
  TOAST_TONES,
  type ToastLife,
  type ToastTone,
  TONE_LIFE,
} from './toasts.js'
export { type ActivationDocument, activated, isPrerendering, whenActivated } from './activation.js'
export { KEPT_SHELL_KEY, keptText, MAX_KEPT_TEXT, readKept } from './kept.js'
export { holdNextPress, NEAR_PX, POINTER_INPUT, PRESS_FOCUS_MS, type Press, pressedAt, SOON_MS, soonAfter, trackInput } from './input.js'
export { changeLook, LOOK_CHANGING, type LookChanger, type LookDocument, lookChanger, type LookValues, whenStill } from './motion.js'
export { default as ThcLettering } from './brand/ThcLettering.vue'
export { default as ThcLockup } from './brand/ThcLockup.vue'
export { default as ThcMark } from './brand/ThcMark.vue'
export { default as ThcName } from './brand/ThcName.vue'
export { default as ThcProductLockup } from './brand/ThcProductLockup.vue'
export { BRAND_IDS, type BrandId, PRODUCT_BRAND_IDS, type ProductBrandId } from './brand/marks.js'
export { appBrand } from './menu.js'
export { default as ThcFlag } from './controls/ThcFlag.vue'
export { default as ThcLanguageMenu } from './controls/ThcLanguageMenu.vue'
export { default as ThcThemeToggle } from './controls/ThcThemeToggle.vue'
export { nextTheme, prefersDark } from './controls/cycle.js'
export { LOCALE_NAMES } from './controls/locales.js'
export { applyFavicon, FAVICON_DARK, FAVICON_LIGHT } from './favicon.js'
export { localText, SHELL_TEXT, type ShellKey, shellText } from './i18n.js'
export { type FetchLike, loadShell, parseShell, SHELL_PATH } from './load.js'
export {
  APP_AI_TAB,
  APP_OVERVIEW_TAB,
  checkReturnPath,
  consoleHomeURL,
  consoleURL,
  fillPath,
  hopPath,
  isShellId,
  isWebOrigin,
  isWorkspaceId,
  MAX_RETURN_PATH,
  readShellQuery,
  roleAllows,
  screenURL,
  signInURL,
  signOutURL,
  visibleScreens,
  WORKSPACE_PLACEHOLDER,
} from './paths.js'
export { applyTheme, isTheme } from './theme.js'
export {
  APP_COLORS,
  type AppColor,
  LOCALES,
  type Locale,
  type LocalText,
  ROLES,
  type Role,
  SECURITY_PLACE,
  type ShellApp,
  type ShellData,
  type ShellFallback,
  type ShellFallbackScreen,
  type ShellMenu,
  type ShellPlace,
  type ShellResult,
  type ShellScreen,
  type ShellSection,
  type ShellWorkspace,
  THEMES,
  type Theme,
} from './types.js'
