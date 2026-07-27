export class HealthBar {
  constructor(scene, x, y, w = 260, color = 0x65d68a) {
    this.w = w;
    this.color = color;
    this.bg = scene.add.rectangle(x, y, w, 16, 0x30394f).setOrigin(0, 0.5);
    this.fill = scene.add.rectangle(x, y, w, 12, color).setOrigin(0, 0.5);
  }

  set(value, max) {
    const ratio = Math.max(0, Math.min(1, value / max));
    this.fill.width = this.w * ratio;
    this.fill.setFillStyle(this.color);
  }
}
