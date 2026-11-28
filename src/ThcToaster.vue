<script setup lang="ts">
// The page's one stack of passing notices (toasts.ts, shell 1.8.0). A host
// draws it once, beside its root, and calls toast() from anywhere on its
// pages; a <ThcToast> drawn elsewhere puts its notice here too. The stack is
// fixed in the window's corner, above a phone's keyboard, and lays the
// notices out by their real heights, in the order they came up, the oldest
// at the bottom; one that goes fades out, and those above it then take its
// room.
//
// A notice toast() showed is closed here: by its close button, its time
// and its action, each telling its onEnd why. A <ThcToast>'s notice tells
// its host, which decides.
//
// Since 1.9.0:
//   - a pointer's close or action holds the press that continues it
//     (holdNextPress, as the menus do), so a double-click never closes or
//     acts on the notice that drops into its place;
//   - when a notice holding the focus goes after a key (or an assistive
//     technology's activation), the focus moves to the close button of the
//     notice that takes its place, else of the one below; after a pointer's
//     press, or with no notice left, it goes to the host's returnFocus,
//     else the shell's main area, else the page's <main>. A pointer never
//     puts the focus into another notice, whose time would then stop
//     (:focus-within), and the focus is never left on <body>.
//
// It also holds the two live regions every notice is said through, present
// from the start and visually hidden, since a region put in the page with
// its words already in it is often not read: a status for news, an alert
// for an error. Each new announcement replaces the region's line, so the
// same words are said again. A modal dialog makes them unreadable while it
// is open: the shell's drawer and language dialog draw <ThcToastSaid> for
// that time, and a host's own dialogs may too.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { holdNextPress, POINTER_INPUT, pressedAt } from './input.js'
import ThcToastSaid from './ThcToastSaid.vue'
import ToastView from './ToastView.vue'
import { dropToast, type ToastEntry, toastEntries, toasterMounted } from './toasts.js'
import type { Locale } from './types.js'

const props = withDefaults(
  defineProps<{
    locale?: Locale
    /** Where focus goes when the last notice holding it goes; the shell's main area, else <main>, when left out. */
    returnFocus?: (() => HTMLElement | null | undefined) | undefined
  }>(),
  { locale: 'pt-BR', returnFocus: undefined },
)

const stack = ref<HTMLElement | null>(null)

let unmount: (() => void) | null = null
onMounted(() => {
  unmount = toasterMounted()
})
onBeforeUnmount(() => {
  unmount?.()
  unmount = null
})

/** byPointer says the latest close or action here came from a pointer's press; null when none was seen. */
let byPointer: boolean | null = null

function closed(e: ToastEntry, event: MouseEvent): void {
  byPointer = pressedAt(event) !== null
  holdNextPress(event)
  if (e.listener === undefined) dropToast(e.id, 'closed')
  else e.listener.close()
}

function expired(e: ToastEntry): void {
  if (e.listener === undefined) dropToast(e.id, 'expired')
  else e.listener.expire()
}

function acted(e: ToastEntry, event: MouseEvent): void {
  byPointer = pressedAt(event) !== null
  holdNextPress(event)
  if (e.listener === undefined) dropToast(e.id, 'action')
  else e.listener.action()
}

/** noticeOf is the stack's element for the notice id, the one still leaving included. */
function noticeOf(id: number): HTMLElement | null {
  return stack.value?.querySelector<HTMLElement>(`[data-toast-id="${id}"]`) ?? null
}

function focusable(el: HTMLElement | null | undefined): el is HTMLElement {
  return el !== null && el !== undefined && el.isConnected
}

/**
 * handFocus puts the focus where the person can go on: after a key, the
 * close button (else the first button) of a notice that stays; else the
 * page. The shell's own fallbacks take tabindex -1 when they lack one; an
 * element the host's returnFocus gives is focused as it is, never changed.
 */
function handFocus(prefer: readonly number[]): void {
  for (const id of prefer) {
    const notice = noticeOf(id)
    const button = notice?.querySelector<HTMLElement>('.thc-shell-toast-close') ?? notice?.querySelector<HTMLElement>('button')
    if (focusable(button)) {
      button.focus({ preventScroll: true })
      return
    }
  }
  const own = props.returnFocus?.()
  if (focusable(own)) {
    own.focus({ preventScroll: true })
    return
  }
  const doc = globalThis.document
  const fallback = doc?.getElementById('thc-shell-main') ?? doc?.querySelector<HTMLElement>('main')
  if (focusable(fallback)) {
    if (!fallback.hasAttribute('tabindex')) fallback.setAttribute('tabindex', '-1')
    fallback.focus({ preventScroll: true })
  }
}

// Before the list's change reaches the page: a notice that holds the focus
// and is leaving hands it on, once the page shows the change.
watch(
  toastEntries,
  (next, prev) => {
    const pointer = byPointer ?? globalThis.document?.documentElement.classList.contains(POINTER_INPUT) === true
    byPointer = null
    const active = globalThis.document?.activeElement ?? null
    if (active === null || prev === undefined) return
    const kept = new Set(next.map(e => e.id))
    const index = prev.findIndex(e => !kept.has(e.id) && noticeOf(e.id)?.contains(active) === true)
    if (index < 0) return
    const after = prev.slice(index + 1).filter(e => kept.has(e.id))
    const before = prev.slice(0, index).filter(e => kept.has(e.id)).reverse()
    const prefer = pointer ? [] : [...after, ...before].map(e => e.id)
    void nextTick(() => handFocus(prefer))
  },
  { flush: 'pre' },
)
</script>

<template>
  <div ref="stack" class="thc-shell-toaster">
    <ThcToastSaid :fresh-only="false" />
    <TransitionGroup tag="div" class="thc-shell-toasts" name="thc-shell-toast">
      <ToastView
        v-for="e in toastEntries"
        :key="e.id"
        :toast-id="e.id"
        :tone="e.tone"
        :title="e.title"
        :text="e.text"
        :detail="e.detail"
        :life="e.life"
        :restart="e.restart"
        :busy="e.busy"
        :action="e.action"
        :closable="e.closable"
        :locale="locale"
        :attrs="e.attrs"
        :alone="false"
        @close="ev => closed(e, ev)"
        @expire="expired(e)"
        @action="ev => acted(e, ev)"
      />
    </TransitionGroup>
  </div>
</template>
