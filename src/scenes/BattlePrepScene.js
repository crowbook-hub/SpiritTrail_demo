import {BaseScene} from './BaseScene.js';import {GameState} from '../systems/GameState.js';import {monsterCard} from '../ui/MonsterCard.js';import {monsters} from '../data/monsters.js';import {THEME} from '../config/theme.js';

export class BattlePrepScene extends BaseScene{
 constructor(){super('BattlePrepScene')}
 init(data){this.battleData=data}
 create(){
  this.bg('战前编队');
  this.add.text(640,95,'队伍第 1 位将作为首发。使用左右按钮调整出战顺序。',{fontSize:'20px',color:THEME.muted}).setOrigin(.5);
  this.renderTeam();
  this.button(520,650,'返回地图',()=>this.scene.start('MapScene'),{width:180});
  this.button(760,650,'确认出战',()=>{GameState.save();this.scene.start('BattleScene',this.battleData)},{width:190});
 }
 renderTeam(){
  const team=GameState.data.team;
  team.forEach((m,i)=>{
   const x=300+i*340;
   monsterCard(this,x,330,m);
   this.add.text(x,205,i===0?'首发':'后备',{fontSize:'20px',fontStyle:'bold',color:i===0?THEME.accentCss:THEME.muted}).setOrigin(.5);
   if(i>0)this.button(x-70,480,'← 前移',()=>this.move(i,i-1),{width:125});
   if(i<team.length-1)this.button(x+70,480,'后移 →',()=>this.move(i,i+1),{width:125});
  });
  if(!team.length)this.add.text(640,340,'当前没有可出战灵兽',{fontSize:'28px',color:'#f06c75'}).setOrigin(.5);
  this.add.text(640,555,`当前首发：${team[0]?monsters[team[0].speciesId].name:'无'}`,{fontSize:'22px',fontStyle:'bold',color:'#ffffff'}).setOrigin(.5);
 }
 move(from,to){const team=GameState.data.team;[team[from],team[to]]=[team[to],team[from]];GameState.save();this.scene.restart(this.battleData)}
}
