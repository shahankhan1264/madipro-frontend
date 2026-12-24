// Scrollbars are hidden, so let a normal mouse wheel move sideways-scrolling rows.
// At the start / end of a row the page scrolls as usual.
const canScroll = (value) => value === "auto" || value === "scroll";

function onWheel(e) {
  if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

  for (let el = e.target; el instanceof Element && el !== document.body; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (canScroll(style.overflowY) && el.scrollHeight > el.clientHeight + 1) return; // normal up/down box
    if (!canScroll(style.overflowX) || el.scrollWidth <= el.clientWidth + 1) continue;

    const max = el.scrollWidth - el.clientWidth;
    const canMove = e.deltaY > 0 ? el.scrollLeft < max - 1 : el.scrollLeft > 0;
    if (canMove) {
      e.preventDefault();
      el.scrollLeft += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY; // Firefox may report lines
    }
    return;
  }
}

export function enableWheelScroll() {
  window.addEventListener("wheel", onWheel, { passive: false });
}
