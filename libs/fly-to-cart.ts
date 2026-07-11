export function flyToCart(sourceEl: HTMLElement) {
  const target = document.getElementById("cart-icon-anchor");
  if (!target) return;

  const sourceRect = sourceEl.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  const dot = document.createElement("div");
  dot.style.position = "fixed";
  dot.style.zIndex = "9999";
  dot.style.width = "14px";
  dot.style.height = "14px";
  dot.style.borderRadius = "9999px";
  dot.style.backgroundColor = "black";
  dot.style.left = `${sourceRect.left + sourceRect.width / 2 - 7}px`;
  dot.style.top = `${sourceRect.top + sourceRect.height / 2 - 7}px`;
  dot.style.transition = "all 0.6s cubic-bezier(0.35, 0, 0.65, 1)";
  dot.style.pointerEvents = "none";

  document.body.appendChild(dot);

  // trigger the animation on the next frame so the initial position registers first
  requestAnimationFrame(() => {
    dot.style.left = `${targetRect.left + targetRect.width / 2 - 7}px`;
    dot.style.top = `${targetRect.top + targetRect.height / 2 - 7}px`;
    dot.style.transform = "scale(0.3)";
    dot.style.opacity = "0.6";
  });

  setTimeout(() => {
    dot.remove();
  }, 650);
}