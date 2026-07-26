# 灵迹远征

原创的电脑网页端宠物收集回合制 RPG Demo。玩家选择初始灵兽，探索雾芽森林的节点，战斗、捕捉、升级和进化，最终挑战古树遗迹 Boss。项目不依赖远程图片、字体、音频或后端。

## 技术栈与运行

Phaser 3、JavaScript ES Modules、Vite、HTML、CSS、LocalStorage。

```bash
npm install
npm run dev
npm run build
npm run preview
```

Windows 用户也可以直接双击项目根目录下的 `启动游戏.bat`。启动后不要关闭命令行窗口；该窗口负责持续运行本地网页服务器。

鼠标操作所有按钮。普通战斗可选技能、切换、捕捉、逃跑；精英和 Boss 禁止捕捉与逃跑。营地恢复全队 HP，队伍页点击卡片可在队伍与储存箱之间移动。

## 目录结构

- `src/data/`：灵兽、技能、关卡、克制与成长数值
- `src/systems/`：战斗、捕捉、成长、存档和运行状态
- `src/ui/`：按钮、状态条、卡片、弹窗、日志、统一灵兽绘制
- `src/scenes/`：8 个 Phaser 场景
- `src/config/`：游戏尺寸和统一主题
- `public/assets/`：未来本地素材目录

## 当前功能

完整新游戏/继续/清档流程；三选一初始灵兽；七层永久死亡远征；仅第 6 层有 45% 概率刷新两波精英、3/5 层三选一随机事件；前五层采用渐进式低压难度曲线；1v1 速度回合；命中、克制和伤害浮动；捕捉动画与队伍/储存箱；等级上限 5 级、达到 5 级进化、首发经验加成；图鉴；6 级 Boss 和通关/失败统计；自动 LocalStorage 存档。

## 修改数据

- 新灵兽：编辑 `src/data/monsters.js`，为形态提供唯一 ID、属性、技能和可选进化目标。
- 新技能：编辑 `src/data/skills.js`，再把技能 ID 加入灵兽的 `skills`。
- 新关卡：编辑 `src/data/stages.js`，保持节点 ID 唯一并提供敌人池。
- 进化等级：修改对应基础形态的 `evolveLevel`。
- 属性克制：修改 `src/data/typeChart.js`。
- 视觉尺寸和颜色：修改 `src/config/theme.js` 与各 UI 组件。

## 替换美术与音效

把 PNG 放入 `public/assets/monsters/`，在 `MonsterRenderer.js` 中用统一纹理映射替换 Graphics 绘制；背景放入 `backgrounds/` 并在场景预加载后显示。音效放入 `audio/`，通过 BootScene 统一加载。保留绘制模块作为安全回退。

## 存档

LocalStorage 键为 `spiritTrailSave`，版本为 1。修改 `src/systems/SaveSystem.js` 的 `KEY` 可改名。浏览器控制台执行 `localStorage.removeItem('spiritTrailSave')` 或使用标题页“清除存档”可清档。缺字段会自动补默认值，损坏 JSON 不会导致白屏。

## 已知限制

首版仅适配最低 1024×576 的电脑浏览器；没有音效素材；不含 PP、异常、暴击、天气和联网功能。灵兽阵亡会从本次远征永久移除，随机事件是简化的永久数值增减或生命恢复。占位灵兽是几何造型，方便后续替换。

## GitHub Pages

在 `package.json` 的 build 前配置 Vite `base`（仓库站点通常为 `/仓库名/`），运行 `npm run build`，将 `dist/` 发布到 Pages。若部署在域名根目录，保持默认 `/` 即可。
