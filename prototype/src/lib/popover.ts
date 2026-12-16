const EDGE = 8;

/**
 * Where a popover goes: under its button, or above it when there is no room below, and
 * always inside the window. Fixed to the window, so a frame that clips its content
 * (the phone, the console, a table) can't cut it off.
 */
export function placePopover(btn: { left: number; top: number; bottom: number }, pop: { width: number; height: number }, view: { width: number; height: number }): { left: number; top: number } {
  const left = Math.max(EDGE, Math.min(btn.left, view.width - pop.width - EDGE));
  const below = btn.bottom + 4;
  const above = btn.top - 4 - pop.height;
  const top = below + pop.height <= view.height - EDGE || above < EDGE ? below : above;
  return { left, top: Math.max(EDGE, Math.min(top, view.height - pop.height - EDGE)) };
}
