<script setup lang="ts">
// A passing notice a component draws where it acts (toasts.ts, shell
// 1.8.0): the console's CommandButton. The host owns whether it shows
// (show) and what it says; it emits close when its close button is pressed,
// expire when its time runs out, and action when its action is pressed.
// Without life the host decides when it goes.
//
// With a <ThcToaster> on the page it draws nothing where it stands: it puts
// its notice in the page's list, where the toaster draws it in the one
// stack and says it, newest on top, and takes it out when it hides or goes.
// With no toaster it draws its notice itself, alone in the corner, as its
// own live region.
//
// The host's data-* attributes (data-test, data-status) go on the notice's
// element; no other attribute does.
import { computed, onBeforeUnmount, onMounted, onUpdated, useAttrs, watch } from 'vue'
import ToastView from './ToastView.vue'
import { dropToast, newToastId, putToast, type ToastAction, toasterPresent, type ToastLife, type ToastListener, type ToastTone } from './toasts.js'
import type { Locale } from './types.js'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** The kind of news: its color and its icon. */
    tone?: ToastTone
    title?: string | undefined
    text: string
    /** A sentence after the text, such as why it is retried. */
    detail?: string | undefined
    /** How long it stays; left out, the host decides when it goes. */
    life?: ToastLife | undefined
    /** A new value starts its time again. */
    restart?: number | string
    /** A spinner in place of the tone's icon. */
    busy?: boolean
    action?: ToastAction | undefined
    /** Whether it has a close button. */
    closable?: boolean
    /** Whether it is up. */
    show?: boolean
    /** The language of its close button's name (alone; the toaster names it in its own). */
    locale?: Locale
  }>(),
  {
    tone: 'info',
    title: undefined,
    detail: undefined,
    life: undefined,
    restart: 0,
    busy: false,
    action: undefined,
    closable: true,
    show: true,
    locale: 'pt-BR',
  },
)

const emit = defineEmits<{ close: []; expire: []; action: [] }>()
const rawAttrs = useAttrs()

/** dataAttrs keeps the host's data-* attributes alone, as text. */
function dataAttrs(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(rawAttrs)) if (k.startsWith('data-') && v !== undefined && v !== null && v !== false) out[k] = String(v)
  return out
}

const alone = computed(() => !toasterPresent.value)

const id = newToastId()
let listed = false
const listener: ToastListener = {
  close: () => emit('close'),
  expire: () => emit('expire'),
  action: () => emit('action'),
}

/** sync puts the notice in the page's list while it is up and a toaster draws it, and takes it out otherwise. */
function sync(): void {
  if (props.show && !alone.value) {
    listed = true
    putToast({
      id,
      restart: props.restart,
      tone: props.tone,
      title: props.title === '' ? undefined : props.title,
      text: props.text,
      detail: props.detail === '' ? undefined : props.detail,
      life: props.life,
      busy: props.busy,
      action: props.action,
      closable: props.closable,
      attrs: dataAttrs(),
      listener,
      onEnd: undefined,
    })
  } else if (listed) {
    listed = false
    dropToast(id)
  }
}

// A change of a prop or an attribute re-renders this component; a toaster coming or going does not.
onMounted(sync)
onUpdated(sync)
watch(alone, sync)
onBeforeUnmount(() => {
  if (listed) dropToast(id)
  listed = false
})

</script>

<template>
  <Transition name="thc-shell-toast">
    <ToastView
      v-if="show && alone"
      :tone="tone"
      :title="title === '' ? undefined : title"
      :text="text"
      :detail="detail === '' ? undefined : detail"
      :life="life"
      :restart="restart"
      :busy="busy"
      :action="action"
      :closable="closable"
      :locale="locale"
      :attrs="dataAttrs()"
      alone
      @close="emit('close')"
      @expire="emit('expire')"
      @action="emit('action')"
    />
  </Transition>
</template>
