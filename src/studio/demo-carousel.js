export function initDemoCarousel() {
  const list = document.querySelector("#studio-demo-list");
  if (!list) return;
  const controls = document.querySelector(".studio-demo-controls");
  const [previous, next] = controls.querySelectorAll("button");

  function update() {
    const max = list.scrollWidth - list.clientWidth;
    controls.hidden = max < 2;
    previous.setAttribute("aria-disabled", String(list.scrollLeft < 2));
    next.setAttribute("aria-disabled", String(list.scrollLeft >= max - 2));
  }

  function scroll(direction, button) {
    if (button.getAttribute("aria-disabled") === "true") return;
    const [first, second] = list.children;
    list.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  previous.addEventListener("click", () => scroll(-1, previous));
  next.addEventListener("click", () => scroll(1, next));
  list.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(list);
  update();
}
