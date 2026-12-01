/** Classes d’animation modale (Base UI data-starting-style / data-ending-style + tw-animate-css). */
export const MODAL_BACKDROP_CLASS =
  "fixed inset-0 z-50 bg-black/20 transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"

export const MODAL_POPUP_CLASS =
  "fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl transition-[scale,opacity] duration-100 ease-out data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0"

export const MODAL_POPUP_SM_CLASS =
  "fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl transition-[scale,opacity] duration-100 ease-out data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0"
