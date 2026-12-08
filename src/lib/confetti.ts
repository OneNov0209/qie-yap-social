import confetti from "canvas-confetti";

export function fireConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#FF0A6C", "#0040FF", "#FFD700", "#00FF00"],
  });
}

export function fireGoldConfetti() {
  confetti({
    particleCount: 150,
    spread: 100,
    origin: { y: 0.5 },
    colors: ["#FFD700", "#FFA500", "#FF8C00"],
    scalar: 1.2,
  });
}
