<script setup lang="ts">
// The page's one stack of passing notices (toasts.ts, shell 1.8.0). A host
// draws it once, beside its root, and calls toast() from anywhere on its
// pages; a <ThcToast> drawn elsewhere puts its notice here too. The stack is
// fixed in the window's corner and lays the notices out by their real
// heights, in the order they came up, the oldest at the bottom; one that
// goes fades out, and those above it then take its room.
//
// A notice toast() showed is closed here: by its close button, its time
// and its action. A <ThcToast>'s notice tells its host, which decides.
//
// It also holds the two live regions every notice is said through, present
// from the start and visually hidden, since a region put in the page with
// its words already in it is often not read: a status for news, an alert
// for an error. Each new announcement replaces the region's line, so the
// same words are said again.
import { onBeforeUnmount, onMounted } from 'vue'
import ToastView from './ToastView.vue'
import { announcements, dropToast, type ToastEntry, toastEntries, toasterMounted } from './toasts.js'
import type { Locale } from './types.js'

withDefaults(defineProps<{ locale?: Locale }>(), { locale: 'pt-BR' })

let unmount: (() => void) | null = null
onMounted(() => {
  unmount = toasterMounted()
})
onBeforeUnmount(() => {
  unmount?.()
  unmount = null
})

function closed(e: ToastEntry): void {
  if (e.listener === undefined) dropToast(e.id)
  else e.listener.close()
}

function expired(e: ToastEntry): void {
  if (e.listener === undefined) dropToast(e.id)
  else e.listener.expire()
}

function acted(e: ToastEntry): void {
  if (e.listener === undefined) dropToast(e.id)
  else e.listener.action()
}
</script>

<template>
  <div class="thc-shell-toaster">
    <div class="thc-shell-toast-said" role="status" aria-live="polite" aria-atomic="true">
      <span :key="announcements.status.n">{{ announcements.status.text }}</span>
    </div>
    <div class="thc-shell-toast-said" role="alert" aria-live="assertive" aria-atomic="true">
      <span :key="announcements.alert.n">{{ announcements.alert.text }}</span>
    </div>
    <TransitionGroup tag="div" class="thc-shell-toasts" name="thc-shell-toast">
      <ToastView
        v-for="e in toastEntries"
        :key="e.id"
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
        @close="closed(e)"
        @expire="expired(e)"
        @action="acted(e)"
      />
    </TransitionGroup>
  </div>
</template>
