import {BaseScene} from './BaseScene.js';
import {stages} from '../data/stages.js';
import {GameState} from '../systems/GameState.js';
import {monsters} from '../data/monsters.js';
import {statsOf} from '../systems/ProgressionSystem.js';
import {THEME} from '../config/theme.js';

export class MapScene extends BaseScene{
 constructor(){super('MapScene')}
 create(){
  this.bg('灵迹远征');
  const data=GameState.data||GameState.load();
  this.drawStarField();
  this.drawConstellationLinks();
  this.add.text(850,35,`捕捉装置 × ${data.devices}　阵亡不可复活`,{fontSize:'19px',fontStyle:'bold',color:'#ffffff'});
  stages.forEach(stage=>this.drawNode(stage,data));
  data.team.forEach((monster,index)=>{
   const species=monsters[monster.speciesId],stats=statsOf(monster);
   this.add.text(55+index*235,585,`${index+1}. ${species.name} Lv.${monster.level}\nHP ${monster.currentHp}/${stats.maxHp}`,{fontSize:'15px',color:THEME.text,backgroundColor:'#17213b',padding:{x:10,y:8}});
  });
  this.button(840,650,'队伍管理',()=>this.scene.start('TeamScene'),{width:160});
  this.button(1015,650,'图鉴',()=>this.showDex(),{width:130});
  this.button(1160,650,'保存并返回',()=>{GameState.save();this.scene.start('StartScene')},{width:170});
 }
 drawStarField(){
  const stars=this.add.graphics();
  for(let i=0;i<80;i++){
   const x=35+(i*173)%1210,y=115+(i*i*43)%420,r=i%11===0?2:1;
   stars.fillStyle(i%5===0?0x79cfff:0xb7cfff,i%5===0?.75:.35);stars.fillCircle(x,y,r);
  }
 }
 drawConstellationLinks(){
  const links=this.add.graphics();
  for(let i=0;i<stages.length-1;i++){
   const a=stages[i],b=stages[i+1];
   links.lineStyle(9,0x4b78c4,.1);links.lineBetween(a.x,a.y,b.x,b.y);
   links.lineStyle(2,0x719ee5,.55);links.lineBetween(a.x,a.y,b.x,b.y);
   for(let step=1;step<4;step++){
    const t=step/4,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
    links.fillStyle(0xaed5ff,.8);links.fillCircle(x,y,step===2?2.2:1.4);
    links.lineStyle(1,0x9bc7ff,.25);links.strokeCircle(x,y,5);
   }
  }
 }
 drawNode(stage,data){
  const type=this.typeOf(stage),open=data.unlocked.includes(stage.id),done=data.completed.includes(stage.id);
  const color=type==='boss'?THEME.danger:type==='elite'?0xd987f0:type==='event'?THEME.gold:0x6e9ce5;
  const visible=open||done;
  const halo=this.add.circle(stage.x,stage.y,50,color,.05).setStrokeStyle(2,color,.25).setAlpha(visible?1:.2);
  const node=this.add.circle(stage.x,stage.y,34,done?THEME.accent:0x152747,.94).setStrokeStyle(3,color).setAlpha(visible?1:.25);
  this.add.text(stage.x,stage.y,done?'✓':String(stage.floor),{fontSize:'22px',fontStyle:'bold',color:THEME.text}).setOrigin(.5).setAlpha(visible?1:.25);
  const typeLabel=this.typeName(type);
  this.add.text(stage.x,stage.y+53,`${stage.name}${typeLabel?`\n${typeLabel}`:''}`,{fontSize:'15px',align:'center',color:visible?THEME.text:THEME.muted}).setOrigin(.5);
  if(open&&!done){
   node.setInteractive({useHandCursor:true}).on('pointerup',()=>this.enter(stage,type));
   this.tweens.add({targets:halo,scale:1.18,alpha:.65,duration:1200,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  }
 }
 typeOf(stage){return stage.type==='randomBattle'?(GameState.data.eliteFloors[stage.id]?'elite':'normal'):stage.type}
 typeName(type){return type==='elite'?'精英战':type==='event'?'随机事件':''}
 enter(stage,type){
  if(!GameState.data.team.some(monster=>monster.currentHp>0))return this.scene.start('ResultScene',{defeat:true});
  if(type==='event')this.scene.start('EventScene',{stageId:stage.id});
  else this.scene.start('BattlePrepScene',{stageId:stage.id,actualType:type});
 }
 showDex(){
  const data=GameState.data,layer=this.add.container().setDepth(50);
  layer.add(this.add.rectangle(640,360,1280,720,0x080b14,.96).setInteractive());
  layer.add(this.add.text(640,55,'精灵图鉴',{fontSize:'34px',color:THEME.text}).setOrigin(.5));
  Object.values(monsters).forEach((species,index)=>{
   const obtained=data.obtained.includes(species.id),seen=data.discovered.includes(species.id),x=230+(index%3)*410,y=165+Math.floor(index/3)*190;
   layer.add(this.add.rectangle(x,y,340,140,THEME.panel));
   layer.add(this.add.text(x-140,y-45,seen?species.name:'？？？',{fontSize:'23px',color:obtained?THEME.accentCss:THEME.text}));
   layer.add(this.add.text(x-140,y,seen?`${species.type.toUpperCase()}\n${obtained?`HP ${species.hp} 攻 ${species.attack} 防 ${species.defense}`:'已发现 · 尚未获得'}`:'未发现',{fontSize:'17px',color:THEME.muted}));
  });
  const close=this.button(640,650,'关闭',()=>layer.destroy());layer.add(close);
 }
}
