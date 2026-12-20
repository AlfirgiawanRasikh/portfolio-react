// One upright five-point silhouette for the 3D emblems and their paper illustrations.
export const starPoints = Array.from({ length: 10 }, (_, i) => {
  const angle = i * Math.PI / 5;
  const radius = i % 2 ? .42 : 1;
  return [Math.sin(angle) * radius, Math.cos(angle) * radius];
});

// SVG's Y axis points down. Use a 20-unit radius in the illustration viewBoxes.
export const starPath = 'M' + starPoints.map(([x, y]) =>
  `${(x * 20).toFixed(2)} ${(-y * 20).toFixed(2)}`
).join('L') + 'Z';
