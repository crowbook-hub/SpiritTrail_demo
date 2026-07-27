import { BaseScene } from "./BaseScene.js";
import { GameState } from "../systems/GameState.js";
import { monsters } from "../data/monsters.js";
import { confirmModal } from "../ui/ConfirmationModal.js";
import { THEME } from "../config/theme.js";
export class ResultScene extends BaseScene {
  constructor() {
    super("ResultScene");
  }
  init(d = {}) {
    this.defeat =
      typeof d.defeat === "boolean"
        ? d.defeat
        : !!GameState.data?.runFailed && !GameState.data?.cleared;
  }
  create() {
    this.cameras.main.setBackgroundColor(THEME.bg);
    const d = GameState.data,
      s = d.stats;
    this.add
      .text(640, 100, this.defeat ? "远征失败" : "Demo 通关", {
        fontSize: "58px",
        fontStyle: "bold",
        color: this.defeat ? "#f06c75" : THEME.gold,
      })
      .setOrigin(0.5);
    this.add
      .text(
        640,
        335,
        `总战斗次数　${s.battles}\n胜利次数　　${s.wins}\n永久阵亡　　${s.deaths || 0}\n捕捉尝试　　${s.captureAttempts}\n捕捉成功　　${s.captures}\n已获得种类　${new Set(d.obtained).size}\n\n当前队伍：${d.team.length ? d.team.map((m) => monsters[m.speciesId].name + " Lv." + m.level).join("、") : "无幸存精灵"}\n完成状态：${this.defeat ? "队伍全灭，必须重新远征" : "已击败 6 级 Boss"}`,
        {
          fontSize: "24px",
          color: THEME.text,
          lineSpacing: 10,
          align: "center",
        },
      )
      .setOrigin(0.5);
    if (!this.defeat)
      this.button(420, 600, "返回地图", () => this.scene.start("MapScene"));
    this.button(this.defeat ? 520 : 640, 600, "返回标题", () =>
      this.scene.start("StartScene"),
    );
    this.button(
      this.defeat ? 760 : 860,
      600,
      this.defeat ? "开始新远征" : "清档重开",
      () =>
        confirmModal(
          this,
          this.defeat
            ? "开始新的远征？图鉴发现记录会保留。"
            : "确定清除当前远征并重新开始？",
          () => {
            GameState.newGame();
            this.scene.start("StarterScene");
          },
        ),
      { width: 210 },
    );
  }
}
