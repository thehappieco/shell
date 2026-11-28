// The company's passing notices (shell 1.8.0, the owner's request of
// 2026-11-28): a short line that comes up over the page, in the window's
// corner, in a color that says what kind of news it is, and goes by itself
// after a set time. The console, every app and every page of the company
// use this one pattern, so a notice looks and behaves the same wherever a
// person is.
//
// Two ways to show one, the same look either way:
//   - toast(): a host's page calls it and forgets it. It returns a handle to
//     change the notice (a command that goes on, then ends) or close it.
//   - <ThcToast>: a component a host draws where it acts (the console's
//     CommandButton), when the notice belongs to that component's life. It
//     draws nothing where it stands: it puts its notice in the list below.
//
// One list holds every notice of the page, in the order they came up, and a
// host draws <ThcToaster> once, beside its root, to draw it: one stack fixed
// in the window's corner, the oldest at the bottom, laid out by real
// heights, so notices never sit on top of each other. The toaster also holds
// the two live regions, present from the start, that every notice is said
// through when it comes up and each time its words change: a status for
// news, an alert for an error. With no toaster on the page, a <ThcToast>
// draws its notice itself, alone in the corner, as its own live region.
//
// A notice's time is a CSS animation (its life bar), never a timer: the
// shell runs none (web/test/shell/static.spec.ts). The time stops under a
// mouse, while the focus is inside, and while the page is hidden, so nobody
// misses one. Its tone sets its color, its icon and how long it stays; a
// notice that is busy (a spinner) stays until its host changes it.
//
// Text only: a notice's words are interpolated, never parsed as HTML.

import { computed, type ComputedRef, shallowRef } from 'vue'

/** The four kinds of news, each with its color: no yellow (look v2). */
export const TOAST_TONES = ['success', 'info', 'warning', 'danger'] as const
export type ToastTone = (typeof TOAST_TONES)[number]

/**
 * How long a notice stays: short 4 s, normal 6 s, long 10 s, or until it is
 * closed. tokens.css sets the times (--thc-toast-short, -normal, -long).
 */
export const TOAST_LIVES = ['short', 'normal', 'long', 'until-closed'] as const
export type ToastLife = (typeof TOAST_LIVES)[number]

/** Each tone's own time when the host names none: good news goes soonest, an error stays longest. */
export const TONE_LIFE: Readonly<Record<ToastTone, ToastLife>> = Object.freeze({
  success: 'short',
  info: 'normal',
  warning: 'long',
  danger: 'long',
})

/** TOAST_PLACES is how many notices stay up: toast() closes its own oldest one that is not busy to make room. */
export const TOAST_PLACES = 4

/** A notice's one action, such as "Desfazer": pressing it runs it and closes the notice. */
export interface ToastAction {
  readonly label: string
  readonly run: () => void
  /** The keys that also run it elsewhere on the page, as aria-keyshortcuts says them (for example "Control+Z"). */
  readonly keys?: string | undefined
}

/**
 * Why a notice toast() showed went (1.9.0): its time ran out, it was closed
 * (its button or its handle), its action ran, or it was replaced (a fifth
 * notice made room, or clearToasts).
 */
export const TOAST_END_REASONS = ['expired', 'closed', 'action', 'replaced'] as const
export type ToastEndReason = (typeof TOAST_END_REASONS)[number]

/** ToastInput is what a page says: the text, and optionally a title, a detail, a tone, a time, a spinner and an action. */
export interface ToastInput {
  /** The kind of news; info when left out. */
  readonly tone?: ToastTone | undefined
  /** A few words in bold before the text, such as what was done. */
  readonly title?: string | undefined
  readonly text: string
  /** A sentence after the text, such as why it is retried. */
  readonly detail?: string | undefined
  /** How long it stays; the tone's own time when left out, and until it changes while busy. */
  readonly life?: ToastLife | undefined
  /** A spinner: the thing it speaks of still goes on, so it stays until changed. */
  readonly busy?: boolean | undefined
  readonly action?: ToastAction | undefined
  /** Called once when the notice goes, with why (1.9.0): an undo a key can also run knows when its notice is gone. */
  readonly onEnd?: ((reason: ToastEndReason) => void) | undefined
}

/** ToastHandle changes or closes one notice toast() showed. */
export interface ToastHandle {
  readonly id: number
  /** update changes what the notice says; its time starts again. */
  update: (next: Partial<ToastInput>) => void
  close: () => void
}

/** What a notice drawn in place hears from the toaster that draws it. */
export interface ToastListener {
  close: () => void
  expire: () => void
  action: () => void
}

/**
 * ToastEntry is one notice of the page's list. restart changes each time
 * its time starts again. A notice toast() showed is the toaster's to close;
 * one a <ThcToast> put there is that component's (listener), and life
 * undefined there means its host decides when it goes.
 */
export interface ToastEntry {
  readonly id: number
  readonly restart: number | string
  readonly tone: ToastTone
  readonly title: string | undefined
  readonly text: string
  readonly detail: string | undefined
  readonly life: ToastLife | undefined
  readonly busy: boolean
  readonly action: ToastAction | undefined
  readonly closable: boolean
  /** The host's attributes for the notice's element (data-test, data-status). */
  readonly attrs: Readonly<Record<string, string>>
  readonly listener: ToastListener | undefined
  /** toast()'s onEnd, called once when the notice leaves the list. */
  readonly onEnd: ((reason: ToastEndReason) => void) | undefined
}

/** lifeOf is how long a notice stays: until it changes while busy, else what the host named, else its tone's time. */
export function lifeOf(tone: ToastTone, life: ToastLife | undefined, busy: boolean): ToastLife {
  if (busy) return 'until-closed'
  return life ?? TONE_LIFE[tone]
}

/** isToastTone says v is one of the four tones. */
export function isToastTone(v: unknown): v is ToastTone {
  return typeof v === 'string' && (TOAST_TONES as readonly string[]).includes(v)
}

/** toastWords is what a notice says, as one line: its title, its text and its detail. */
export function toastWords(e: Pick<ToastEntry, 'title' | 'text' | 'detail'>): string {
  return [e.title, e.text, e.detail]
    .filter((w): w is string => w !== undefined && w !== '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// --- The toaster: whether one is drawn. ---

const toasters = shallowRef(0)

/** toasterPresent says a <ThcToaster> is drawn on the page: it draws the list and says it. */
export const toasterPresent: ComputedRef<boolean> = computed(() => toasters.value > 0)

/** toasterMounted counts a drawn <ThcToaster> and returns what uncounts it. */
export function toasterMounted(): () => void {
  toasters.value++
  let done = false
  return () => {
    if (done) return
    done = true
    toasters.value--
  }
}

// --- What the toaster's live regions say. ---

/** Announcement is a live region's text; n changes with each, so the same words are said again. */
export interface Announcement {
  readonly n: number
  readonly text: string
}

const said = shallowRef<{ readonly status: Announcement; readonly alert: Announcement }>({
  status: { n: 0, text: '' },
  alert: { n: 0, text: '' },
})

/** announcements is what <ThcToaster>'s two live regions say now. */
export const announcements: ComputedRef<{ readonly status: Announcement; readonly alert: Announcement }> = computed(() => said.value)

/** announce says words through the toaster's alert region for an error, its status region otherwise. */
export function announce(tone: ToastTone, words: string): void {
  if (words === '') return
  const region = tone === 'danger' ? 'alert' : 'status'
  const prev = said.value[region]
  said.value = { ...said.value, [region]: { n: prev.n + 1, text: words } }
}

// --- The list. ---

const entries = shallowRef<readonly ToastEntry[]>([])
let nextId = 1

/** toastEntries is the page's notices, oldest first: what <ThcToaster> draws. */
export const toastEntries: ComputedRef<readonly ToastEntry[]> = computed(() => entries.value)

/** newToastId gives a notice its id. */
export function newToastId(): number {
  return nextId++
}

/**
 * putToast adds the notice e, or changes it in place when its id is up, and
 * says it when it is new or its words or tone changed.
 */
export function putToast(e: ToastEntry): void {
  const before = entries.value.find(x => x.id === e.id)
  entries.value = before === undefined ? [...entries.value, e] : entries.value.map(x => (x.id === e.id ? e : x))
  const words = toastWords(e)
  if (before === undefined || words !== toastWords(before) || e.tone !== before.tone) announce(e.tone, words)
}

/**
 * dropToast takes the notice id out of the list, the toaster fading it out,
 * and tells toast()'s onEnd why, once. Nothing if it went already.
 */
export function dropToast(id: number, reason: ToastEndReason = 'closed'): void {
  const gone = entries.value.find(e => e.id === id)
  if (gone === undefined) return
  entries.value = entries.value.filter(e => e.id !== id)
  endOf(gone, reason)
}

/** closeToast closes the notice id. */
export function closeToast(id: number): void {
  dropToast(id, 'closed')
}

function endOf(e: ToastEntry, reason: ToastEndReason): void {
  try {
    e.onEnd?.(reason)
  } catch {
    // A host's onEnd that throws never stops the list.
  }
}

function entryOf(id: number, restart: number, input: ToastInput): ToastEntry {
  const tone = isToastTone(input.tone) ? input.tone : 'info'
  const busy = input.busy === true
  return {
    id,
    restart,
    tone,
    title: input.title === '' ? undefined : input.title,
    text: input.text,
    detail: input.detail === '' ? undefined : input.detail,
    life: lifeOf(tone, input.life, busy),
    busy,
    action: input.action,
    closable: true,
    attrs: {},
    listener: undefined,
    onEnd: input.onEnd,
  }
}

/**
 * toast shows a notice in the page's <ThcToaster> and returns its handle.
 * With TOAST_PLACES or more up in all (a <ThcToast>'s counted), toast()
 * first closes the oldest of its own that is not busy (its onEnd hears
 * 'replaced'); when none can go (all busy, or a component's), the new
 * notice shows anyway. Without a toaster on the page nothing is drawn: a
 * host draws one once, beside its root.
 */
export function toast(input: ToastInput): ToastHandle {
  const id = newToastId()
  let current: ToastInput = input
  let restart = 0
  // The one it makes room by leaves first; its onEnd runs only once the new
  // notice is listed, so an onEnd that raises a notice of its own counts it.
  let replaced: ToastEntry | undefined
  if (entries.value.length >= TOAST_PLACES) {
    replaced = entries.value.find(e => e.listener === undefined && !e.busy)
    if (replaced !== undefined) entries.value = entries.value.filter(e => e.id !== replaced?.id)
  }
  putToast(entryOf(id, restart, current))
  if (replaced !== undefined) endOf(replaced, 'replaced')
  return {
    id,
    update(next) {
      if (!entries.value.some(e => e.id === id)) return
      current = { ...current, ...next }
      restart++
      putToast(entryOf(id, restart, current))
    },
    close: () => dropToast(id, 'closed'),
  }
}

/** clearToasts takes every notice toast() showed off the page (a sign-out, or a test); each onEnd hears 'replaced'. */
export function clearToasts(): void {
  const gone = entries.value.filter(e => e.listener === undefined)
  entries.value = entries.value.filter(e => e.listener !== undefined)
  for (const e of gone) endOf(e, 'replaced')
}

// --- The time stops while the page is hidden. ---

/** TOASTS_PAUSED is the class on <html> while the page is hidden: every notice's time stops (toasts.css). */
export const TOASTS_PAUSED = 'thc-shell-toasts-paused'

/** The part of a document watchPageHidden needs; tests pass their own. */
export type ToastDocument = Pick<Document, 'documentElement' | 'visibilityState' | 'addEventListener' | 'removeEventListener'> & {
  getAnimations?: () => unknown
}

let watching = 0
let unwatch: (() => void) | null = null

/**
 * watchPageHidden stops every notice's time while the page is hidden, and
 * returns what undoes it. Each notice drawn calls it; the document is
 * listened to once, however many are drawn. A hidden page draws no frame,
 * so the change is applied at once (document.getAnimations resolves the
 * styles): else a notice's time would run on while hidden and end the
 * moment the page is seen again.
 */
export function watchPageHidden(doc: ToastDocument | undefined = globalThis.document): () => void {
  if (doc === undefined) return () => undefined
  watching++
  if (watching === 1) {
    const sync = () => {
      doc.documentElement.classList.toggle(TOASTS_PAUSED, doc.visibilityState === 'hidden')
      doc.getAnimations?.()
    }
    sync()
    doc.addEventListener('visibilitychange', sync)
    unwatch = () => {
      doc.removeEventListener('visibilitychange', sync)
      doc.documentElement.classList.remove(TOASTS_PAUSED)
    }
  }
  let done = false
  return () => {
    if (done) return
    done = true
    watching--
    if (watching === 0 && unwatch !== null) {
      unwatch()
      unwatch = null
    }
  }
}

// --- Above the on-screen keyboard (1.9.0). ---

/**
 * TOAST_KEYBOARD is the custom property on <html> that lifts the stack above
 * a phone's on-screen keyboard: how much of the area a fixed element's
 * bottom resolves against (the root's client height, without a horizontal
 * scrollbar) the visual viewport no longer shows. It is written through the
 * CSSOM (style.setProperty), which a page's style-src 'self' allows; it then
 * shows in <html>'s style attribute, but is never set from markup or
 * setAttribute.
 */
export const TOAST_KEYBOARD = '--thc-toast-keyboard'

/** The part of a window watchKeyboard needs; tests pass their own. */
export interface ToastWindow {
  readonly visualViewport?: Pick<VisualViewport, 'height' | 'offsetTop' | 'addEventListener' | 'removeEventListener'> | null | undefined
  readonly document: { readonly documentElement: Pick<HTMLElement, 'style' | 'clientHeight'> }
}

let keyboardWatching = 0
let keyboardUnwatch: (() => void) | null = null

/**
 * watchKeyboard keeps TOAST_KEYBOARD at the height a phone's keyboard (or
 * anything else that shrinks the visual viewport from below) covers, while
 * a notice is drawn, and returns what undoes it. One listener pair, however
 * many notices.
 */
export function watchKeyboard(win: ToastWindow | undefined = globalThis.window): () => void {
  const vv = win?.visualViewport
  if (win === undefined || vv === undefined || vv === null) return () => undefined
  keyboardWatching++
  if (keyboardWatching === 1) {
    const root = win.document.documentElement
    const sync = () => {
      const covered = Math.max(0, Math.round(root.clientHeight - (vv.height + vv.offsetTop)))
      root.style.setProperty(TOAST_KEYBOARD, `${covered}px`)
    }
    sync()
    vv.addEventListener('resize', sync)
    vv.addEventListener('scroll', sync)
    // The value stays when the last notice goes: a notice still fading out
    // keeps its place above the keyboard, and the next watch writes it anew.
    keyboardUnwatch = () => {
      vv.removeEventListener('resize', sync)
      vv.removeEventListener('scroll', sync)
    }
  }
  let done = false
  return () => {
    if (done) return
    done = true
    keyboardWatching--
    if (keyboardWatching === 0 && keyboardUnwatch !== null) {
      keyboardUnwatch()
      keyboardUnwatch = null
    }
  }
}
