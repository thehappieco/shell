# Passing notices (toasts)

The one pattern every page of The Happie Co uses to say that something happened: the console, Wappie, Mailie, Vaultie, Authie and every app after them. Shell 1.8.0 ships it. A notice is a short line that appears over the page in the window's corner, in a color that says what kind of news it is, and goes by itself after a set time.

The owner asked for it on 2026-11-28, so that the console's notice is the standard for every app.

## When to use one

- **Use a notice** for news about something the person just did or asked for: "Renomear: feito.", "Enviado. Esperando o wappie. responder…", "Conversa apagada. [Desfazer]", "Não foi possível salvar.".
- **Use a dialog instead** when the person must decide, read more than two lines, or copy something. Examples: a confirmation, a refusal with its way out, a key shown once.
- **Use an inline notice instead** for a state that lasts while the page shows it, such as "This app is not answering" or "Test mode". A notice that goes away must never be the only place a lasting state is said.
- **Never put in a notice:**
  - a secret, a code, a token, an address or a phone number;
  - an error's raw text;
  - anything the person must still see after it goes.

## The four tones

| Tone | When | Color (tokens.css) | Icon | Stays | Said as |
|---|---|---|---|---|---|
| `success` | it worked | `--thc-tone-green` on `--thc-tint-green` | check in a circle | 4 s (`short`) | `role="status"` |
| `info` | it is going, or plain news | `--thc-tone-indigo` on `--thc-tint-indigo` | "i" in a circle | 6 s (`normal`) | `role="status"` |
| `warning` | it waits, or will be retried | `--thc-tone-rust` on `--thc-tint-rust` | "!" in a circle | 10 s (`long`) | `role="status"` |
| `danger` | it failed | `--thc-danger` on `--thc-danger-bg` | "×" in a circle | 10 s (`long`) | `role="alert"` |

- **Colors:** the text is always `--thc-text`, and the border is the tone at 38%. The colors are the look's own (look v2), so there is no yellow anywhere. Light and dark come from `tokens.css`.
- **Busy notices:** a notice whose thing is still going shows a spinner in the tone's place and stays until the page changes it, for example "Enviando…" changing to "Feito.".
- **Other times:** a page may name another time (`short`, `normal`, `long` or `until-closed`). The tone's own time is the default.

## Time

- **How it runs:** a thin bar in the tone empties along the notice's foot. The notice closes when the bar's CSS animation ends, never on a timer.
- **When it stops:** the time stops while a mouse is over the notice, while focus is inside it, and while the page is hidden (`thc-shell-toasts-paused` on `<html>`), so nobody misses one.
  - The mouse pause is for a device that hovers only (`@media (hover: hover)`), since a finger leaves `:hover` on what it tapped.
  - A hidden page draws no frame, so the pause is applied at once (`document.getAnimations()` resolves the styles).
- **The times live in `tokens.css`:** `--thc-toast-short` 4 s, `--thc-toast-normal` 6 s, `--thc-toast-long` 10 s.

## Place and stack

- **One list, one stack per page.** Every notice of a page is in one list, in the order they came up. A host draws one toaster, beside its root, and it draws that list as one stack (`.thc-shell-toasts`), fixed in the window's bottom-right corner, 16 px from both edges, above the safe area.
- **Order:** the oldest notice at the bottom and each newer one above it, 8 px apart, laid out by their real heights. No two ever overlap, whatever their length or the browser's font size.
- **Notices a component draws:** a notice a component draws where it acts draws nothing there: it joins the page's list while it is up, and leaves it when it hides or goes. With no toaster on the page it draws itself, alone in the corner (`thc-shell-toast-alone`).
- **On a phone (under 600 px):** the stack takes the window's width, 12 px from each side, and rises above the on-screen keyboard (1.9.0).
- **How many:** with four or more up in all (a component's counted), `toast()` first closes the oldest of its own that is not busy. When none can go (all busy, or a component's), the new notice shows anyway. A component's notice is never closed for room.
- **Layout:** a notice is out of the page's flow, so it never moves what is beside it.

## What it says

- **The title:** an optional bold title of a few words, usually the act ("Renomear", "Pausar"), then the text, then an optional detail sentence (such as why it is retried).
- **Length:** short: a line or two. A longer story belongs in a dialog.
- **The text:**
  - in the page's language (pt-BR, en or es);
  - written as the brand manual writes names (`wappie.`, `the happie co.`);
  - shown as text only, never parsed as HTML.
- **One action at most,** such as "Desfazer". Pressing it runs the action and closes the notice. When keys run it elsewhere on the page too, name them (`keys`, said as `aria-keyshortcuts`).
- **A close button** (×) named "Fechar o aviso", "Close the notice" or "Cerrar el aviso".

## Motion and accessibility

- **Motion:** a notice rises 12 px and fades in over `--thc-motion-open`, and fades out over `--thc-motion-close`, with `--thc-ease`.
- **Reduced motion:** with `prefers-reduced-motion`, nothing moves, the spinner stands still, and the bar is not drawn, though the time still runs.
- **Focus:** a notice never takes the focus. Its buttons are 32 px, and they show a ring in the tone after a key only (`trackInput`).
- **When a focused notice goes** (1.9.0), and a key (or an assistive technology) closed or acted on it, the focus moves to the close button of the notice that takes its place, else of the one below. After a pointer's press, or with no notice left, it goes to the page: the host's `returnFocus`, else the shell's main area, else `<main>`. A pointer never puts the focus into another notice, whose time would then stop, and the focus is never left on `<body>`.
- **A double-click** on a close or action button never reaches the notice that drops into its place: the press that continues it is held (`holdNextPress`, 1.9.0).
- **The action's hover** is an underline, so its label keeps its contrast.
- **Screen readers:**
  - The toaster holds two live regions, present from the start and visually hidden: `role="status"` (polite) and `role="alert"` (assertive). A region put in the page with its words already in it is often not read.
  - Each notice's words are written into the matching region when it comes up and each time they change: an error into the alert, anything else into the status. Each announcement replaces the region's line with a new element, so the same words are said again.
  - A notice in the stack carries no role of its own. A notice alone (no toaster) is its own region: `role="alert"` for an error, `role="status"` otherwise.
  - A modal dialog leaves the page's regions unread while it is open. A dialog therefore draws the two regions too (`<ThcToastSaid>`, 1.9.0), which say only what is announced after it opened. The shell's drawer and language dialog do this; a host's own dialogs may. Better still, raise no notice from inside a modal: say it in the dialog itself, or once it closes.

## In a Vue app (the shell package)

```ts
import { ThcToaster, toast } from '@thehappieco/shell'
// once, beside the app's root: <ThcToaster :locale="locale" />

toast({ tone: 'success', title: 'Renomear', text: 'Feito.' })

const t = toast({ title: 'Sincronizar agora', text: 'Enviando…', busy: true })
t.update({ tone: 'success', text: 'Feito.', busy: false }) // its time starts again
t.close()

toast({
  text: 'Conversa apagada.',
  action: { label: 'Desfazer', run: undo, keys: 'Control+Z' },
  onEnd: reason => forgetUndo(reason), // once: 'expired', 'closed', 'action' or 'replaced' (1.9.0)
})
```

- **`<ThcToaster>`** takes `locale` and, since 1.9.0, `returnFocus` (a function giving the element focus returns to when the last focused notice goes).

- **A notice that belongs to one component's life** (the console's command buttons) is drawn in place with `<ThcToast :show :tone :title :text :detail :busy :life :locale>`. It joins the page's list while `show` is true; the toaster draws and says it, and the host's own markup is left as it is.
  - Without `life` the host decides when it goes.
  - It emits `close`, `expire` and `action`; the host decides what each does.
  - The host's `data-*` attributes (`data-test`, …) go on the notice's element; no other attribute does.
- **The look** comes with the component. Import `tokens.css` once, as for the shell.

## In any other app (React, plain pages)

**The look.** Take the look whole from the package: `@thehappieco/shell/tokens.css` and `@thehappieco/shell/toasts.css`. Draw the same markup, once per page:

```html
<div class="thc-shell-toaster">
  <div class="thc-shell-toast-said" role="status" aria-live="polite" aria-atomic="true"><span>…the latest news…</span></div>
  <div class="thc-shell-toast-said" role="alert" aria-live="assertive" aria-atomic="true"><span>…the latest error…</span></div>
  <div class="thc-shell-toasts">
    <!-- one per notice, oldest first -->
    <div class="thc-shell-toast thc-shell-toast-success" data-tone="success">
      <svg class="thc-shell-toast-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">…</svg>
      <span class="thc-shell-toast-body"><strong class="thc-shell-toast-title">Renomear</strong> Feito. <span class="thc-shell-toast-detail">…</span></span>
      <button type="button" class="thc-shell-toast-action">Desfazer</button>
      <button type="button" class="thc-shell-toast-close" aria-label="Fechar o aviso">…</button>
      <span class="thc-shell-toast-life" data-life="short" aria-hidden="true"></span>
    </div>
  </div>
</div>
```

**The rules to keep in code:**
- Draw the two live regions from the page's start. Write each notice's words into the matching one when it comes up and when it changes: `role="alert"` for `danger`, `role="status"` otherwise. Replace the region's `<span>`; do not edit its text in place.
- Append notices to `.thc-shell-toasts` in the order they come. The stack lays them out bottom up.
- With four or more notices up in all, first close your own oldest that is not busy; when none can go, show the new one anyway.
- When a notice holding the focus goes after a key, move the focus to the next notice's close button; after a pointer's press, or with no notice left, to the page's main content. Never leave it on `<body>`.
- After a pointer's close or action, ignore the press that follows within 300 ms and 24 px (a double-click's second press).
- While a modal dialog is open, say new notices through two regions of its own, starting empty.
- While a notice is drawn, keep `--thc-toast-keyboard` on `<html>` at `documentElement.clientHeight - (visualViewport.height + visualViewport.offsetTop)` px (never below 0), through the CSSOM (`style.setProperty`), which `style-src 'self'` allows. Keep the last value when the last notice goes, so a notice fading out stays above the keyboard.
- Close a notice on its life bar's own `animationend` (its target, not a child's). Restart its time by drawing a new bar (a new `key`) when the notice changes.
- While `document.visibilityState` is `hidden`, keep `thc-shell-toasts-paused` on `<html>`. After toggling it, call `document.getAnimations()` so the pause applies at once.
- For a busy notice, draw `<svg class="thc-shell-toast-spinner">` in place of the icon, and no bar.
- Enter and leave with the classes `thc-shell-toast-enter-from` / `-enter-active` and `-leave-active` / `-leave-to`, or the same motion.
- Never set a `style` attribute: everything is classes, so `style-src 'self'` holds.
- Copy the icons' paths from `ToastView.vue` in the package.

## Tests each app should have

- Each tone draws its class, its icon and its role (`alert` only for `danger`).
- The life bar's `animationend` closes the notice, and a child's animation end does not.
- A busy notice has a spinner and no bar, and stays until changed.
- Every notice is drawn in the one stack, and a fifth of your own closes the oldest that is not busy.
- A notice's words reach the right live region, and the same words twice are said twice.
- Text is never parsed as HTML.
- The close button's name is in the page's language.
- An undo's end is heard once, whatever ended it.
- A focused notice that goes hands the focus on.
