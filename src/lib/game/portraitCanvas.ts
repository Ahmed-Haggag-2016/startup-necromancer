import type { Expression } from "./portrait";

const LENS: Readonly<Record<Expression, string>> = {
  calm: "#6ee7b7",
  scheming: "#f59e0b",
  triumphant: "#34d399",
  panicked: "#f87171",
  menacing: "#ef4444",
  defeated: "#3f3f46",
};

const OPEN: Readonly<Record<Expression, number>> = {
  calm: 1,
  scheming: 0.55,
  triumphant: 0.9,
  panicked: 1.45,
  menacing: 0.75,
  defeated: 0.3,
};

function mouth(c: CanvasRenderingContext2D, e: Expression): void {
  c.beginPath();
  c.lineWidth = 3;
  c.lineCap = "round";
  c.strokeStyle = "#292524";
  switch (e) {
    case "triumphant":
    case "menacing":
      c.moveTo(-19, -3);
      c.quadraticCurveTo(0, 4, 19, -3);
      c.quadraticCurveTo(14, 20, 0, 21);
      c.quadraticCurveTo(-14, 20, -19, -3);
      c.closePath();
      c.fillStyle = "#0a0a0a";
      c.fill();
      c.stroke();
      return;
    case "panicked":
      c.moveTo(-14, 10);
      c.quadraticCurveTo(-7, 1, 0, 5);
      c.quadraticCurveTo(7, 1, 14, 10);
      break;
    case "scheming":
      c.moveTo(-13, 7);
      c.quadraticCurveTo(-2, 6, 6, 3);
      c.quadraticCurveTo(13, 0, 16, -6);
      break;
    case "defeated":
      c.moveTo(-10, 9);
      c.quadraticCurveTo(0, 5, 10, 9);
      break;
    case "calm":
      c.moveTo(-12, 4);
      c.quadraticCurveTo(0, 6, 12, 4);
      break;
    default: {
      const never: never = e;
      throw new Error(String(never));
    }
  }
  c.stroke();
}

/**
 * Draws the Founder Necromancer into a square of `size` pixels centred on (cx, cy), using only
 * canvas paths and gradients (no image files). Mirrors the SVG CharacterPortrait in a 200 unit space.
 */
export function drawFounderPortrait(c: CanvasRenderingContext2D, cx: number, cy: number, size: number, e: Expression): void {
  const dead = e === "defeated";
  const lens = LENS[e];
  c.save();
  c.translate(cx - size / 2, cy - size / 2);
  c.scale(size / 200, size / 200);

  const aura = c.createRadialGradient(100, 100, 0, 100, 100, 96);
  aura.addColorStop(0, e === "panicked" ? "rgba(220,38,38,0.55)" : dead ? "rgba(63,63,70,0.5)" : "rgba(16,185,129,0.5)");
  aura.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = aura;
  c.beginPath();
  c.arc(100, 100, 96, 0, Math.PI * 2);
  c.fill();

  // spectral collar
  c.beginPath();
  c.moveTo(22, 200);
  c.quadraticCurveTo(50, 150, 100, 168);
  c.quadraticCurveTo(150, 150, 178, 200);
  c.closePath();
  c.fillStyle = dead ? "rgba(6,78,59,0.3)" : "rgba(6,78,59,0.7)";
  c.fill();
  c.lineWidth = 1.5;
  c.strokeStyle = "rgba(52,211,153,0.8)";
  c.stroke();

  // hood, slumped when defeated
  c.save();
  if (dead) {
    c.translate(100, 120);
    c.rotate(0.05);
    c.translate(-100, -108);
  }
  c.beginPath();
  c.moveTo(100, 8);
  c.bezierCurveTo(44, 8, 22, 70, 28, 122);
  c.bezierCurveTo(31, 152, 52, 176, 100, 180);
  c.bezierCurveTo(148, 176, 169, 152, 172, 122);
  c.bezierCurveTo(178, 70, 156, 8, 100, 8);
  c.closePath();
  c.fillStyle = "#0d0d12";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = e === "panicked" ? "#ef4444" : "#27272a";
  c.stroke();
  c.beginPath();
  c.moveTo(100, 20);
  c.bezierCurveTo(58, 22, 40, 72, 44, 120);
  c.bezierCurveTo(46, 146, 64, 164, 100, 167);
  c.bezierCurveTo(136, 164, 154, 146, 156, 120);
  c.bezierCurveTo(160, 72, 142, 22, 100, 20);
  c.closePath();
  c.fillStyle = "#050507";
  c.fill();

  // face
  c.beginPath();
  c.ellipse(100, 104, 40, 50, 0, 0, Math.PI * 2);
  c.fillStyle = dead ? "#6b7280" : "#b7c4b0";
  c.fill();

  // glowing spectacles and eyes
  for (const x of [80, 120]) {
    c.beginPath();
    c.arc(x, 95, 17, 0, Math.PI * 2);
    c.fillStyle = lens;
    c.globalAlpha = dead ? 0.15 : 0.32;
    c.fill();
    c.globalAlpha = 1;
    c.lineWidth = 3;
    c.strokeStyle = "#d97706";
    c.stroke();
    c.save();
    if (!dead) {
      c.shadowColor = lens;
      c.shadowBlur = 10;
    }
    c.beginPath();
    c.ellipse(x, 95, 5.5, 5.5 * OPEN[e], 0, 0, Math.PI * 2);
    c.fillStyle = dead ? "#27272a" : lens;
    c.fill();
    c.restore();
  }
  c.beginPath();
  c.moveTo(97, 94);
  c.lineTo(103, 94);
  c.stroke();

  // brows
  c.lineCap = "round";
  c.lineWidth = 4;
  c.strokeStyle = "#1c1917";
  const lift = e === "triumphant" || e === "panicked" ? -6 : e === "defeated" ? 5 : 0;
  const slant = e === "menacing" || e === "scheming" ? 5 : e === "panicked" ? -5 : 0;
  for (const [x, dir] of [[80, 1], [120, -1]] as const) {
    c.beginPath();
    c.moveTo(x - 11, 70 + lift - slant * dir);
    c.lineTo(x + 11, 70 + lift + slant * dir);
    c.stroke();
  }

  c.save();
  c.translate(100, 135);
  mouth(c, e);
  c.restore();
  c.restore();

  if (e === "panicked") {
    c.beginPath();
    c.moveTo(150, 62);
    c.quadraticCurveTo(142, 78, 150, 84);
    c.quadraticCurveTo(158, 78, 150, 62);
    c.fillStyle = "#7dd3fc";
    c.fill();
  }
  c.restore();
}
