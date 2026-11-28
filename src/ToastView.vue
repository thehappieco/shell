<script setup lang="ts">
// One notice's markup (internal): its tone's color and icon, or a spinner
// while busy; its title, text and detail as text; its action and close
// button; and its life bar, whose CSS animation's end is its time running
// out. <ThcToaster> draws one for each notice of the page's list, and a
// <ThcToast> with no toaster on the page draws one alone, which is then its
// own live region (an error as an alert, anything else as a status). It
// watches the page's visibility while drawn, so its time stops while the
// page is hidden.
import { onBeforeUnmount, onMounted } from 'vue'
import { shellText } from './i18n.js'
import { type ToastAction, type ToastLife, type ToastTone, watchKeyboard, watchPageHidden } from './toasts.js'
import type { Locale } from './types.js'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  tone: ToastTone
  title: string | undefined
  text: string
  detail: string | undefined
  life: ToastLife | undefined
  restart: number | string
  busy: boolean
  action: ToastAction | undefined
  closable: boolean
  locale: Locale
  /** The host's attributes for the notice's element. */
  attrs: Readonly<Record<string, string>>
  /** Drawn with no toaster on the page: fixed in the corner on its own, and its own live region. */
  alone: boolean
  /** Its id in the page's list, so the toaster finds it to hand focus on. */
  toastId?: number | undefined
}>()

const emit = defineEmits<{ close: [event: MouseEvent]; expire: []; action: [event: MouseEvent] }>()

let stops: (() => void)[] = []
onMounted(() => {
  stops = [watchPageHidden(), watchKeyboard()]
})
onBeforeUnmount(() => {
  for (const stop of stops) stop()
  stops = []
})

/** The life bar's own animation ended: the notice's time ran out. Its children never end it. */
function ended(e: AnimationEvent): void {
  if (e.target === e.currentTarget && props.life !== undefined && props.life !== 'until-closed' && !props.busy) emit('expire')
}

function act(event: MouseEvent): void {
  const a = props.action
  if (a === undefined) return
  a.run()
  emit('action', event)
}
</script>

<template>
  <div
    v-bind="attrs"
    class="thc-shell-toast"
    :class="[`thc-shell-toast-${tone}`, { 'thc-shell-toast-alone': alone }]"
    :data-tone="tone"
    :data-toast-id="toastId"
    :role="alone ? (tone === 'danger' ? 'alert' : 'status') : undefined"
  >
    <svg v-if="busy" class="thc-shell-toast-spinner" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" /></svg>
    <svg v-else class="thc-shell-toast-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path v-if="tone === 'success'" d="M8 12.2l2.7 2.7L16.2 9.3" />
      <template v-else-if="tone === 'danger'"><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" /></template>
      <template v-else-if="tone === 'warning'"><path d="M12 7.5v5.5" /><path d="M12 16.3v.2" /></template>
      <template v-else><path d="M12 11v5.5" /><path d="M12 7.7v.2" /></template>
    </svg>
    <span class="thc-shell-toast-body"
      ><strong v-if="title" class="thc-shell-toast-title">{{ title }}</strong> {{ text }}
      <span v-if="detail" class="thc-shell-toast-detail">{{ detail }}</span></span
    >
    <button v-if="action" type="button" class="thc-shell-toast-action" :aria-keyshortcuts="action.keys || undefined" @click="act">{{ action.label }}</button>
    <button v-if="closable" type="button" class="thc-shell-toast-close" :aria-label="shellText(locale, 'toastClose')" @click="emit('close', $event)">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17" /></svg>
    </button>
    <span
      v-if="life !== undefined && life !== 'until-closed' && !busy"
      :key="`${life}:${restart}`"
      class="thc-shell-toast-life"
      :data-life="life"
      aria-hidden="true"
      @animationend="ended"
    ></span>
  </div>
</template>

<style src="./toasts.css"></style>
