<script setup lang="ts">
// The two live regions every passing notice is said through (toasts.ts,
// shell 1.8.0): a status for news, an alert for an error, visually hidden.
// <ThcToaster> draws them from the page's start. A modal dialog makes the
// rest of the page unreadable while it is open, so a dialog draws them too
// (shell 1.9.0: the shell's drawer and language dialog do; a host's own
// dialogs may), with freshOnly: they then say only what is announced after
// they appear, never the line said before the dialog opened. Each new
// announcement replaces the line with a new element, so the same words are
// said again.
import { computed } from 'vue'
import { announcements } from './toasts.js'

const props = withDefaults(defineProps<{ freshOnly?: boolean }>(), { freshOnly: true })

// What was said before these regions appeared, which a dialog's copy keeps quiet.
const start = { status: announcements.value.status.n, alert: announcements.value.alert.n }

const status = computed(() => {
  const a = announcements.value.status
  return props.freshOnly && a.n <= start.status ? { n: 0, text: '' } : a
})
const alert = computed(() => {
  const a = announcements.value.alert
  return props.freshOnly && a.n <= start.alert ? { n: 0, text: '' } : a
})
</script>

<template>
  <div class="thc-shell-toast-said" role="status" aria-live="polite" aria-atomic="true">
    <span :key="status.n">{{ status.text }}</span>
  </div>
  <div class="thc-shell-toast-said" role="alert" aria-live="assertive" aria-atomic="true">
    <span :key="alert.n">{{ alert.text }}</span>
  </div>
</template>

<style src="./toasts.css"></style>
