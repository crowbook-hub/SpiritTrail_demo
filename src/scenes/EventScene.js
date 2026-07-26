import {BaseScene} from './BaseScene.js';
import {GameState} from '../systems/GameState.js';
import {stages} from '../data/stages.js';
import {createMonster,statsOf} from '../systems/ProgressionSystem.js';
import {starters,monsters} from '../data/monsters.js';
import {THEME} from '../config/theme.js';

export class EventScene extends BaseScene{
 constructor(){super('EventScene')}
 init(data){
  this.stage=stages.find(stage=>stage.id===data.stageId);
  this.eventResult='';
  this.choiceLocked=false;
 }
 create(){
  this.bg(`${this.stage.name} · 随机抉择`);
  this.add.text(640,140,'迷雾中出现了三条道路。选择一项，本层效果会立即生效。',{fontSize:'22px',color:THEME.muted}).setOrigin(.5);
  this.getChoices().forEach((choice,index)=>{
   const x=280+index*360;
   this.add.rectangle(x,380,290,330,THEME.panel).setStrokeStyle(2,choice.color);
   this.add.text(x,290,choice.title,{fontSize:'27px',color:THEME.text}).setOrigin(.5);
   this.add.text(x,375,choice.desc,{fontSize:'19px',align:'center',color:THEME.muted,wordWrap:{width:240}}).setOrigin(.5);
   this.button(x,500,'选择',()=>this.choose(choice.id),{width:170});
  });
 }
 getChoices(){
  return[
   {id:'heal',title:'生命泉眼',desc:'全队恢复最大生命的 35%\n无法复活阵亡精灵',color:THEME.accent},
   {id:'recruit',title:'迷途伙伴',desc:'获得一只随机属性、\n随机 2–4 级的精灵',color:THEME.gold},
   {id:'speed',title:'疾风契约',desc:'全队速度永久 +6\n当前生命减少 10%',color:0x79bdf2},
  ].sort(()=>Math.random()-.5);
 }
 choose(choiceId){
  if(this.choiceLocked)return;
  this.choiceLocked=true;
  if(choiceId==='heal')this.applyHealing();
  else if(choiceId==='recruit')this.applyRecruit();
  else if(choiceId==='speed')this.applySpeed();
  else{this.choiceLocked=false;return}
  this.completeEvent();
 }
 applyHealing(){
  // 回血事件只修改现有队员 HP，绝不创建或移动精灵实例。
  GameState.data.team.forEach(monster=>{
   const maxHp=statsOf(monster).maxHp;
   monster.currentHp=Math.min(maxHp,monster.currentHp+Math.ceil(maxHp*.35));
  });
  this.eventResult='全队恢复了 35% 最大生命';
 }
 applyRecruit(){
  const speciesId=starters[Math.floor(Math.random()*starters.length)];
  const level=2+Math.floor(Math.random()*3);
  const monster=createMonster(speciesId,level);
  const joinsTeam=GameState.data.team.length<3;
  (joinsTeam?GameState.data.team:GameState.data.storage).push(monster);
  GameState.data.discovered=[...new Set([...GameState.data.discovered,speciesId])];
  GameState.data.obtained=[...new Set([...GameState.data.obtained,speciesId])];
  this.eventResult=`${monsters[speciesId].name} Lv.${level} 加入了${joinsTeam?'队伍':'储存箱'}`;
 }
 applySpeed(){
  GameState.data.team.forEach(monster=>{
   monster.bonuses={...(monster.bonuses||{}),speed:(monster.bonuses?.speed||0)+6};
   monster.currentHp=Math.max(1,monster.currentHp-Math.ceil(statsOf(monster).maxHp*.1));
  });
  this.eventResult='全队速度永久 +6，当前生命减少 10%';
 }
 completeEvent(){
  const data=GameState.data;
  data.completed=[...new Set([...data.completed,this.stage.id])];
  const index=stages.findIndex(stage=>stage.id===this.stage.id);
  if(stages[index+1])data.unlocked=[...new Set([...data.unlocked,stages[index+1].id])];
  GameState.save();
  this.toast(this.eventResult);
  this.time.delayedCall(1100,()=>this.scene.start('MapScene'));
 }
}
