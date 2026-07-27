import { BaseScene } from "./BaseScene.js";
import { stages } from "../data/stages.js";
import { monsters } from "../data/monsters.js";
import { skills } from "../data/skills.js";
import { GameState } from "../systems/GameState.js";
import {
  createMonster,
  statsOf,
  grantExp,
} from "../systems/ProgressionSystem.js";
import { attack } from "../systems/BattleSystem.js";
import { captureChance } from "../systems/CaptureSystem.js";
import { typeMultiplier } from "../data/typeChart.js";
import { renderMonster } from "../ui/MonsterRenderer.js";
import { HealthBar } from "../ui/HealthBar.js";
import { ExperienceBar } from "../ui/ExperienceBar.js";
import { BattleLog } from "../ui/BattleLog.js";
import { THEME } from "../config/theme.js";
const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));
export class BattleScene extends BaseScene {
  constructor() {
    super("BattleScene");
  }
  init(d) {
    this.stage = stages.find((s) => s.id === d.stageId) || stages[0];
    this.actualType = d.actualType || this.stage.type;
  }
  create() {
    this.lock = false;
    this.round = 1;
    // 每场战斗进场固定携带 5 个捕捉球，本场消耗后不补充。
    GameState.data.devices = 5;
    this.eliteWave = 1;
    this.eliteWaveTotal = this.actualType === "elite" ? 2 : 1;
    const pool = this.stage.enemies;
    const [id, configuredLevel] = pool[Math.floor(Math.random() * pool.length)] || [
      "coaltail",
      2,
    ];
    const lvl = this.actualType === "elite" ? 4 : configuredLevel;
    this.enemy = createMonster(id, lvl);
    const elite = this.actualType === "elite";
    // 精英只获得攻击加成，生命和防御与同层普通敌人一致。
    this.enemy.bonuses = { attack: elite ? 5 : 0 };
    const es = statsOf(this.enemy),
      hpMod = this.actualType === "boss" ? this.stage.hpMod || 1 : 1;
    this.enemy.currentHp = Math.round(es.maxHp * hpMod);
    this.enemy.maxOverride = this.enemy.currentHp;
    if (this.actualType === "boss")
      this.enemy.bonuses.attack = Math.round(
        es.attack * ((this.stage.atkMod || 1) - 1),
      );
    this.player = GameState.data.team.find((m) => m.currentHp > 0);
    GameState.data.team.forEach((monster) => {
      monster.currentMp = statsOf(monster).maxMp;
    });
    this.battleStarterInstanceId = this.player.instanceId;
    GameState.data.discovered = [
      ...new Set([...GameState.data.discovered, id]),
    ];
    GameState.data.stats.battles++;
    GameState.save();
    this.draw();
  }
  draw() {
    this.tweens.killAll();
    this.children.removeAll(true);
    const tag =
      this.actualType === "elite"
        ? `精英 ${this.eliteWave}/${this.eliteWaveTotal}`
        : this.actualType === "boss"
          ? "BOSS"
          : "";
    this.bg(`${this.stage.name} · ${this.actualType.toUpperCase()}`);
    this.enemyG = renderMonster(this, 920, 230, this.enemy.speciesId, 1.25);
    this.playerG = renderMonster(this, 290, 430, this.player.speciesId, 1.25, {backView:true});
    const e = monsters[this.enemy.speciesId],
      p = monsters[this.player.speciesId];
    this.add.text(
      710,
      120,
      `${e.name}${tag}  Lv.${this.enemy.level}  ${e.type.toUpperCase()}`,
      {
        fontSize: "22px",
        color: this.actualType === "elite" ? "#e5a5ff" : THEME.text,
      },
    );
    this.eHp = new HealthBar(this, 710, 155);
    this.eHp.set(
      this.enemy.currentHp,
      this.enemy.maxOverride || statsOf(this.enemy).maxHp,
    );
    this.add.text(
      80,
      520,
      `${p.name}  Lv.${this.player.level}  ${p.type.toUpperCase()}`,
      { fontSize: "22px", color: THEME.text },
    );
    this.pHp = new HealthBar(this, 80, 555);
    this.pHp.set(this.player.currentHp, statsOf(this.player).maxHp);
    this.exp = new ExperienceBar(this, 80, 575);
    this.exp.set(this.player);
    this.log = new BattleLog(this, 700, 475);
    this.buttons = [];
    this.player.learnedSkills.forEach((id, i) =>
      this.buttons.push(
        this.button(100 + i * 205, 650, skills[id].name, () => this.turn(id), {
          width: 185,
        }),
      ),
    );
    this.buttons.push(
      this.button(750, 650, "切换", () => this.switchMenu(), { width: 140 }),
    );
    this.captureBtn = this.button(
      910,
      650,
      `捕捉 ×${GameState.data.devices}`,
      () => this.capture(),
      { width: 160 },
    );
    this.buttons.push(this.captureBtn);
    this.buttons.push(
      this.button(1080, 650, "撤退", () => this.run(), { width: 140 }),
    );
    this.updateButtons();
  }
  updateButtons() {
    const max = this.enemy.maxOverride || statsOf(this.enemy).maxHp,
      cap =
        this.actualType === "normal" &&
        GameState.data.devices > 0 &&
        this.enemy.currentHp / max <= 0.7;
    this.captureBtn?.setDisabled(!cap || this.lock);
    const mustEndTurn = this.player.currentMp < 2;
    this.skillButtons?.forEach((button) => button.setVisible(!mustEndTurn));
    this.endTurnBtn?.setVisible(mustEndTurn).setDisabled(this.lock);
    this.buttons?.forEach((b) => {
      if (b !== this.captureBtn)
        b.setDisabled(
          this.lock ||
          b.text.text === "撤退" ||
          (b.skillId && this.player.currentMp < skills[b.skillId].mpCost),
        );
    });
  }
  enemySkillForRound() {
    const enemySkills = monsters[this.enemy.speciesId].skills;
    if (this.round <= 2 && enemySkills.includes("tackle")) return "tackle";
    return enemySkills.reduce((best, id) =>
      skills[id].power > skills[best].power ? id : best,
    enemySkills[0]);
  }
  async turn(skill) {
    if (this.lock) return;
    const selectedSkill = skills[skill];
    if (this.player.currentMp < selectedSkill.mpCost) {
      this.toast("MP 不足，请使用撞击或切换精灵");
      return;
    }
    this.player.currentMp -= selectedSkill.mpCost;
    this.lock = true;
    this.updateButtons();
    const enemySkill = this.enemySkillForRound();
    const playerSpeed = statsOf(this.player).speed;
    const enemySpeed = statsOf(this.enemy).speed;
    // 每次选择攻击后都重新比较当前出战灵兽的速度；同速时随机先手。
    const first =
        playerSpeed === enemySpeed ? Math.random() < 0.5 : playerSpeed > enemySpeed,
      acts = skill === "dodge"
        ? [
            [this.player, this.enemy, skill, true],
            [this.enemy, this.player, enemySkill, false],
          ]
        : first
        ? [
            [this.player, this.enemy, skill, true],
            [this.enemy, this.player, enemySkill, false],
          ]
        : [
            [this.enemy, this.player, enemySkill, false],
            [this.player, this.enemy, skill, true],
          ];
    for (const [a, d, s, isPlayer] of acts) {
      if (a.currentHp <= 0 || d.currentHp <= 0) continue;
      if (!s) {
        this.log.add(`${monsters[a.speciesId].name} MP 不足，结束了回合。`);
        continue;
      }
      if (s === "dodge") {
        this.playerDodging = true;
        this.log.add(`${monsters[this.player.speciesId].name} 进入闪避姿态！`);
        this.tweens.add({targets:this.playerG,x:this.playerG.x+28,duration:110,yoyo:true});
        await wait(this, 350);
      } else {
        await this.doAttack(a, d, s, isPlayer);
      }
      if (d.currentHp <= 0) {
        if (d === this.enemy) return this.win();
        this.permanentDeath(d);
        if (!GameState.data.team.some((m) => m.currentHp > 0))
          return this.lose();
        return this.forceSwitch();
      }
    }
    this.playerDodging = false;
    this.round++;
    this.lock = false;
    this.updateButtons();
  }
  async doAttack(a, d, s, isPlayer) {
    if (d === this.player && this.playerDodging) {
      this.playerDodging = false;
      const attackType = skills[s].type;
      const playerType = monsters[this.player.speciesId].type;
      const penetratesDodge = typeMultiplier(attackType, playerType) > 1;
      if (penetratesDodge) {
        const attackerStats = statsOf(a);
        const defenderStats = statsOf(d);
        const fullDamage = Math.max(
          1,
          Math.round(
            (skills[s].power + attackerStats.attack - defenderStats.defense * 0.5) *
              1.25 *
              (0.9 + Math.random() * 0.2),
          ),
        );
        const chipDamage = Math.max(1, Math.ceil(fullDamage * 0.1));
        d.currentHp = Math.max(0, d.currentHp - chipDamage);
        this.log.add(`闪避成功，但属性克制造成了 ${chipDamage} 点穿透伤害！`);
        this.pHp.set(this.player.currentHp, statsOf(this.player).maxHp);
      } else {
        this.log.add(`${monsters[this.player.speciesId].name} 完全闪开了攻击！`);
      }
      this.tweens.add({targets:this.playerG,x:this.playerG.x+38,duration:110,yoyo:true});
      this.pMp.set(this.player.currentMp, statsOf(this.player).maxMp);
      await wait(this, 350);
      return;
    }
    const r = attack(a, d, s),
      g = isPlayer ? this.playerG : this.enemyG,
      target = isPlayer ? this.enemyG : this.playerG;
    this.log.add(
      `${monsters[a.speciesId].name} 使用 ${r.skill.name}${r.hit ? `，造成 ${r.damage} 伤害` : "，攻击落空了"}`,
    );
    if (r.mult > 1) this.log.add("效果显著！");
    if (r.mult < 1) this.log.add(`属性抵抗减免 ${r.resistance} 点伤害！`);
    this.tweens.add({
      targets: g,
      x: g.x + (isPlayer ? -35 : 35),
      duration: 130,
      yoyo: true,
    });
    this.tweens.add({
      targets: target,
      alpha: 0.2,
      duration: 90,
      yoyo: true,
      repeat: 2,
    });
    this.eHp.set(
      this.enemy.currentHp,
      this.enemy.maxOverride || statsOf(this.enemy).maxHp,
    );
    this.pHp.set(this.player.currentHp, statsOf(this.player).maxHp);
    this.pMp.set(this.player.currentMp, statsOf(this.player).maxMp);
    await wait(this, 550);
  }
  async capture() {
    if (this.lock) return;
    this.lock = true;
    GameState.data.devices = Math.max(0, GameState.data.devices - 1);
    GameState.data.stats.captureAttempts++;
    this.updateButtons();
    // 捕捉球从我方位置抛向当前敌方灵兽。
    const orb = this.add.image(925, 410, "capture-ball").setDisplaySize(52, 52);
    await new Promise((r) =>
      this.tweens.add({
        targets: orb,
         x: 250,
         y: 235,
         angle: 540,
         duration: 500,
        onComplete: r,
      }),
    );
    for (let i = 0; i < 3; i++)
      await new Promise((r) =>
        this.tweens.add({
          targets: orb,
          x: i % 2 ? 260 : 240,
          duration: 180,
          yoyo: true,
          onComplete: r,
        }),
      );
    const playerType = monsters[this.player.speciesId].type;
    const enemyType = monsters[this.enemy.speciesId].type;
    const captureBonus = typeMultiplier(playerType, enemyType) > 1 ? 1.35 : 1;
    if (captureBonus > 1) this.log.add("属性克制，捕捉率获得 1.35 倍加成！");
    const ok =
      Math.random() <
      captureChance(
        this.enemy.currentHp,
        this.enemy.maxOverride || statsOf(this.enemy).maxHp,
        captureBonus,
      );
    orb.destroy();
    if (ok) {
      GameState.data.stats.captures++;
      const m = createMonster(
        this.enemy.speciesId,
        Math.min(5, this.enemy.level),
      );
      (GameState.data.team.length < 3
        ? GameState.data.team
        : GameState.data.storage
      ).push(m);
      GameState.data.obtained = [
        ...new Set([...GameState.data.obtained, m.speciesId]),
      ];
      return this.win();
    }
    this.log.add("捕捉失败！敌方展开反击");
    GameState.save();
    const counterSkill = this.enemySkillForRound();
    await this.doAttack(this.enemy, this.player, counterSkill, false);
    if (this.player.currentHp <= 0) {
      this.permanentDeath(this.player);
      if (!GameState.data.team.some((m) => m.currentHp > 0)) return this.lose();
      return this.forceSwitch();
    }
    this.round++;
    this.lock = false;
    this.updateButtons();
  }
  async endTurn() {
    if (this.lock) return;
    this.lock = true;
    this.updateButtons();
    this.log.add(`${monsters[this.player.speciesId].name} 结束了回合。`);
    const enemySkill = this.enemySkillForRound();
    await this.doAttack(this.enemy, this.player, enemySkill, false);
    if (this.player.currentHp <= 0) {
      this.permanentDeath(this.player);
      if (!GameState.data.team.some((m) => m.currentHp > 0)) return this.lose();
      return this.forceSwitch();
    }
    this.round++;
    this.lock = false;
    this.updateButtons();
  }
  run() {
    this.toast("远征中无法返回营地");
  }
  permanentDeath(m) {
    const d = GameState.data;
    d.team = d.team.filter((x) => x.instanceId !== m.instanceId);
    d.storage = d.storage.filter((x) => x.instanceId !== m.instanceId);
    d.stats.deaths++;
    GameState.save();
  }
  switchMenu(force = false) {
    this.lock = true;
    this.updateButtons();
    const choices = GameState.data.team.filter(
      (m) => m !== this.player && m.currentHp > 0,
    );
    if (!choices.length) {
      this.toast("没有可切换的灵兽");
      this.lock = false;
      return this.updateButtons();
    }
    choices.forEach((m, i) =>
      this.button(
        850,
        360 + i * 55,
        monsters[m.speciesId].name,
        async () => {
          this.player = m;
          this.draw();
          // 换上新灵兽后返回行动选择；下一次攻击按新双方速度决定先手。
          this.lock = false;
          this.updateButtons();
        },
        { width: 180 },
      ),
    );
    if (!force)
      this.button(
        850,
        360 + choices.length * 55,
        "取消",
        () => {
          this.lock = false;
          this.draw();
          this.updateButtons();
        },
        { width: 180 },
      );
  }
  forceSwitch() {
    this.log.add("灵兽已经阵亡且无法复活，请选择下一只");
    this.switchMenu(true);
  }
  win() {
    if (this.actualType === "elite" && this.eliteWave < this.eliteWaveTotal) {
      this.eliteWave++;
      const pool = this.stage.enemies;
      const [id] = pool[Math.floor(Math.random() * pool.length)] || ["coaltail"];
      this.enemy = createMonster(id, 4);
      this.enemy.bonuses = { attack: 5 };
      this.enemy.currentHp = statsOf(this.enemy).maxHp;
      this.enemy.maxOverride = this.enemy.currentHp;
      GameState.data.discovered = [
        ...new Set([...GameState.data.discovered, id]),
      ];
      GameState.save();
      this.lock = false;
      this.draw();
      this.log.add("第二波 4 级精英出现了！我方生命不会恢复。");
      this.updateButtons();
      return;
    }
    const d = GameState.data;
    d.stats.wins++;
    d.completed = [...new Set([...d.completed, this.stage.id])];
    const idx = stages.findIndex((s) => s.id === this.stage.id);
    if (stages[idx + 1])
      d.unlocked = [...new Set([...d.unlocked, stages[idx + 1].id])];
    d.devices += this.stage.devices || 0;
    // 精英胜利给予大幅额外经验，明显高于第六层普通战。
    const rewardExp = this.actualType === "elite" ? 180 : this.stage.exp;
    const starter = d.team.find(
      (m) => m.instanceId === this.battleStarterInstanceId && m.currentHp > 0,
    );
    const progressionEvents = [];
    const activeReward =
      starter?.instanceId === this.player.instanceId
        ? Math.round(rewardExp * 1.5)
        : rewardExp;
    grantExp(this.player, activeReward).forEach((event) =>
      progressionEvents.push({ ...event, monster: this.player }),
    );
    if (starter && starter.instanceId !== this.player.instanceId)
      grantExp(starter, Math.round(rewardExp * 0.5)).forEach((event) =>
        progressionEvents.push({ ...event, monster: starter }),
      );
    GameState.save();
    const evo = progressionEvents.find((e) => e.type === "evolve");
    if (this.actualType === "boss") {
      d.cleared = true;
      d.runFailed = false;
      GameState.save();
      return this.scene.start("ResultScene", { defeat: false });
    }
    if (evo)
      return this.scene.start("EvolutionScene", {
        instanceId: evo.monster.instanceId,
        ...evo,
        next: "MapScene",
      });
    this.scene.start("MapScene");
  }
  // 参考卡牌战斗构图的原创战斗 HUD：左上敌方、右下我方、斜切信息条与底部操作区。
  draw() {
    this.tweens.killAll();
    this.children.removeAll(true);
    const enemySpecies = monsters[this.enemy.speciesId];
    const playerSpecies = monsters[this.player.speciesId];
    const eliteTag = this.actualType === "elite" ? ` · 精英 ${this.eliteWave}/${this.eliteWaveTotal}` : "";
    const bossTag = this.actualType === "boss" ? " · BOSS" : "";

    this.cameras.main.setBackgroundColor(0x090d19);
    const arena = this.add.graphics();
    arena.fillGradientStyle(0x0b1020, 0x0b1020, 0x242034, 0x242034, 1);
    arena.fillRect(0, 0, 1280, 720);
    arena.fillStyle(0x17182a, 1);
    arena.fillTriangle(0, 105, 155, 0, 330, 195);
    arena.fillTriangle(1280, 70, 1110, 0, 980, 210);
    arena.fillStyle(0x20243b, 1);
    arena.fillTriangle(0, 270, 130, 125, 260, 300);
    arena.fillTriangle(1280, 265, 1140, 130, 1010, 310);
    arena.fillStyle(0x101524, 1);
    arena.fillEllipse(250, 315, 430, 115);
    arena.fillEllipse(950, 555, 610, 150);
    arena.lineStyle(3, 0x303958, 0.8);
    arena.strokeEllipse(250, 315, 430, 115);
    arena.strokeEllipse(950, 555, 610, 150);

    this.add.rectangle(92, 45, 150, 50, 0x17152a, 0.95).setStrokeStyle(2, THEME.gold);
    this.add.text(92, 45, `回合 ${this.round}`, {fontSize: "22px", fontStyle: "bold", color: "#f2c66d"}).setOrigin(0.5);
    this.add.text(640, 28, `${this.stage.name}${eliteTag}${bossTag}`, {fontSize: "20px", color: THEME.muted}).setOrigin(0.5);

    const enemyPanel = this.add.graphics();
    enemyPanel.fillStyle(0x382f36, 0.96);
    enemyPanel.fillPoints([{x:390,y:185},{x:710,y:185},{x:684,y:247},{x:364,y:247}], true);
    enemyPanel.lineStyle(2, this.actualType === "elite" ? 0xd987f0 : this.actualType === "boss" ? THEME.danger : THEME.gold, 1);
    enemyPanel.strokePoints([{x:390,y:185},{x:710,y:185},{x:684,y:247},{x:364,y:247}], true);
    this.add.text(390, 193, `${enemySpecies.name}${eliteTag || bossTag}  Lv.${this.enemy.level}`, {fontSize: "18px", fontStyle: "bold", color: THEME.text});
    this.add.text(668, 195, enemySpecies.type.toUpperCase(), {fontSize: "14px", color: THEME.muted}).setOrigin(1, 0);
    this.eHp = new HealthBar(this, 390, 229, 278, THEME.danger);
    this.eHp.set(this.enemy.currentHp, this.enemy.maxOverride || statsOf(this.enemy).maxHp);

    const playerPanel = this.add.graphics();
    playerPanel.fillStyle(0x382f36, 0.96);
    playerPanel.fillPoints([{x:41,y:460},{x:463,y:460},{x:498,y:552},{x:73,y:552}], true);
    playerPanel.lineStyle(2, THEME.accent, 1);
    playerPanel.strokePoints([{x:41,y:460},{x:463,y:460},{x:498,y:552},{x:73,y:552}], true);
    this.add.text(68, 470, `${playerSpecies.name}  Lv.${this.player.level}`, {fontSize: "21px", fontStyle: "bold", color: THEME.text});
    this.add.text(438, 472, playerSpecies.type.toUpperCase(), {fontSize: "16px", color: THEME.muted}).setOrigin(1, 0);
    this.pHp = new HealthBar(this, 90, 520, 340, 0x65d68a);
    this.pHp.set(this.player.currentHp, statsOf(this.player).maxHp);
    this.pMp = new HealthBar(this, 90, 540, 340, 0x4f8fe8);
    this.pMp.set(this.player.currentMp, statsOf(this.player).maxMp);
    this.enemyG = renderMonster(this, 250, 235, this.enemy.speciesId, 1.15);
    this.playerG = renderMonster(this, 955, 420, this.player.speciesId, 1.65, {backView:true});
    this.tweens.add({targets:this.enemyG,y:this.enemyG.y-2,duration:1150,ease:"Sine.easeInOut",yoyo:true,repeat:-1});
    this.tweens.add({targets:this.playerG,y:this.playerG.y-2,duration:1100,ease:"Sine.easeInOut",yoyo:true,repeat:-1});

    this.add.rectangle(270, 620, 490, 130, 0x0a0b12, 0.94).setStrokeStyle(3, 0x745d43);
    this.log = new BattleLog(this, 48, 570);

    this.buttons = [];
    const actions = [...this.player.learnedSkills, "dodge"].map((id) => ({id,label:`${skills[id].name} ·${skills[id].mpCost}`, run:() => this.turn(id), kind:"skill"}));
    actions.push({label:"切换",run:() => this.switchMenu(),kind:"switch"});
    actions.push({label:`捕捉 ×${GameState.data.devices}`,run:() => this.capture(),kind:"capture"});
    actions.push({label:"撤退",run:() => this.run(),kind:"run"});
    this.skillButtons = [];
    let skillColumn=0, utilityColumn=0;
    actions.forEach((action) => {
      const isSkill=action.kind==="skill";
      const column=isSkill?skillColumn++:utilityColumn++;
      const button=this.button(690+column*145,isSkill?585:647,action.label,action.run,{width:135});
      this.buttons.push(button);
      if(action.kind==="skill"){
        button.skillId=action.id;
        this.skillButtons.push(button);
      }
      if(action.kind==="capture")this.captureBtn=button;
    });
    this.endTurnBtn=this.button(690,585,"结束回合",()=>this.endTurn(),{width:135}).setVisible(false);
    this.updateButtons();
  }
  lose() {
    const d = GameState.data;
    d.cleared = false;
    d.runFailed = true;
    GameState.save();
    this.cameras.main.flash(400, 180, 30, 40);
    this.time.delayedCall(700, () =>
      this.scene.start("ResultScene", { defeat: true }),
    );
  }
}
