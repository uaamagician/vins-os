// A temporary, non-interactive copy splits into tiles. The real icon and
// its drag/tap handlers remain in place, including while a window opens.
export function iconBurst(button: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !button.animate)
    return;
  const icon = button.querySelector<HTMLImageElement | SVGSVGElement>("[data-ink] img, svg");
  if (!icon) return;
  const box = icon.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "18000",
    left: box.left + "px",
    top: box.top + "px",
    width: box.width + "px",
    height: box.height + "px",
  });
  document.body.appendChild(layer);
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const ctx = tile.getContext("2d");
  if (!ctx) {
    layer.remove();
    return;
  }
  const pic = new Image();
  pic.onload = () => {
    if (!layer.isConnected) return;
    ctx.drawImage(pic, 0, 0, 96, 96);
    for (let i = 0; i < 16; i++) {
      const x = i % 4,
        y = Math.floor(i / 4);
      const piece = document.createElement("canvas");
      piece.width = piece.height = 24;
      piece
        .getContext("2d")
        ?.drawImage(tile, x * 24, y * 24, 24, 24, 0, 0, 24, 24);
      Object.assign(piece.style, {
        position: "absolute",
        left: x * 25 + "%",
        top: y * 25 + "%",
        width: "25%",
        height: "25%",
      });
      layer.appendChild(piece);
      piece.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform: `translate(${(x - 1.5) * 26}px,${(y - 1.5) * 24}px) rotate(${i * 23}deg) scale(.4)`,
            opacity: 0.6,
            offset: 0.52,
          },
          { transform: "none", opacity: 0 },
        ],
        { duration: 480, easing: "ease-out" },
      );
    }
  };
  if (icon instanceof HTMLImageElement) {
    pic.src = icon.src;
  } else {
    const source = icon.cloneNode(true) as SVGSVGElement;
    source.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    source.setAttribute("width", "96");
    source.setAttribute("height", "96");
    source.removeAttribute("class");
    source.removeAttribute("style");
    pic.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(source));
  }
  setTimeout(() => layer.remove(), 600);
}
