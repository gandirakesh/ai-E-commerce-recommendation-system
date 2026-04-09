// src/utils/drawLipstick.js
 
const UPPER_LIP_OUTER = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
const LOWER_LIP_OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291];
const UPPER_LIP_INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308];
const LOWER_LIP_INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308];
 
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 232, g: 0, b: 61 };
}
 
function drawLipPath(ctx, landmarks, indices, w, h) {
  // Guard: make sure every index exists
  const points = indices
    .map(i => landmarks[i])
    .filter(lm => lm !== undefined && lm !== null);
 
  if (points.length < 3) return false;
 
  ctx.beginPath();
  ctx.moveTo(points[0].x * w, points[0].y * h);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x * w, points[i].y * h);
  }
  ctx.closePath();
  return true;
}
 
export function drawLipstick(ctx, landmarks, lipColor, lipOpacity, w, h) {
  // Full guard — need at least 500 landmarks for face mesh
  if (
    !ctx || !landmarks ||
    !Array.isArray(landmarks) ||
    landmarks.length < 468
  ) return;
 
  const { r, g, b } = hexToRgb(lipColor);
 
  ctx.save();
 
  // ── Outer lips fill ──
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = lipOpacity;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
 
  drawLipPath(ctx, landmarks, UPPER_LIP_OUTER, w, h);
  ctx.fill();
 
  drawLipPath(ctx, landmarks, LOWER_LIP_OUTER, w, h);
  ctx.fill();
 
  // ── Cut out inner mouth opening ──
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 1;
 
  drawLipPath(ctx, landmarks, UPPER_LIP_INNER, w, h);
  ctx.fill();
 
  drawLipPath(ctx, landmarks, LOWER_LIP_INNER, w, h);
  ctx.fill();
 
  ctx.restore();
 
  // ── Gloss highlight — only if landmark 13 exists ──
  const lm13 = landmarks[13];
  if (!lm13) return;
 
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.globalCompositeOperation = 'source-over';
 
  const glossY = lm13.y * h;
  const gradient = ctx.createLinearGradient(0, glossY - 10, 0, glossY + 10);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
 
  drawLipPath(ctx, landmarks, UPPER_LIP_OUTER, w, h);
  ctx.fill();
 
  ctx.restore();
}
 