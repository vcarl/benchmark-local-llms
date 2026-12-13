/** Place a tooltip of size (w,h) near the cursor (x,y) inside a container (cw,ch):
 *  prefer below-right, flip to the other side of the cursor when it would
 *  overflow, then clamp so it never leaves the container. */
export function placeTip(x: number, y: number, w: number, h: number, cw: number, ch: number, gap = 12) {
  const fit = (p: number, size: number, max: number) => {
    const pos = p + gap + size > max ? p - gap - size : p + gap;
    return Math.max(0, Math.min(pos, max - size));
  };
  return { left: fit(x, w, cw), top: fit(y, h, ch) };
}
