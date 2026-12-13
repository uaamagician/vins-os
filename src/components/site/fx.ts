// 答對時從按鈕噴出的彩色碎片
export function burst(from: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = from.getBoundingClientRect();
  const colors = ["#4fd8ff", "#ffffff", "#2f7bff", "#9fe8ff"];
  for (let i = 0; i < 36; i++) {
    const bit = document.createElement("span");
    bit.style.cssText = `position:fixed;left:${box.left + box.width / 2}px;top:${box.top + box.height / 2}px;width:8px;height:8px;border-radius:${i % 2 ? "50%" : "1px"};background:${colors[i % 4]};pointer-events:none;z-index:60`;
    document.body.appendChild(bit);
    const angle = (i / 36) * Math.PI * 2;
    const reach = 70 + Math.random() * 130;
    bit.animate(
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + 60}px) rotate(540deg)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.15,.7,.4,1)" }
    ).onfinish = () => bit.remove();
  }
}
