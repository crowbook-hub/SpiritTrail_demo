import {BaseScene} from './BaseScene.js';
import {starters,monsters} from '../data/monsters.js';
import {createMonster,statsOf} from '../systems/ProgressionSystem.js';
import {renderMonster} from '../ui/MonsterRenderer.js';
import {GameState} from '../systems/GameState.js';
import {confirmModal} from '../ui/ConfirmationModal.js';
import {THEME} from '../config/theme.js';

const CARD_COLORS={wood:0x79d56e,water:0x58b9f2,fire:0xff8a48};

export class StarterScene extends BaseScene{
 constructor(){super('StarterScene')}
 create(){
  this.drawBackdrop();
  this.add.text(58,28,'选择你的初始精灵',{fontSize:'40px',fontStyle:'bold',color:'#f2f7ff',stroke:'#172b55',strokeThickness:6});
  this.add.rectangle(640,91,1160,2,0x46658e,.75);
  this.add.circle(55,91,9,0x0b1630).setStrokeStyle(2,0x79a8e8);
  this.add.circle(1225,91,9,0x0b1630).setStrokeStyle(2,0x79a8e8);
  this.button(1135,48,'返回主界面',()=>{GameState.save();this.scene.start('StartScene')},{width:170});
  starters.forEach((id,index)=>this.drawStarterCard(id,270+index*370));
 }
 drawBackdrop(){
  this.cameras.main.setBackgroundColor(0x050b19);
  const bg=this.add.graphics();
  bg.fillGradientStyle(0x071126,0x071126,0x030817,0x030817,1);
  bg.fillRect(0,0,1280,720);
  bg.fillStyle(0x0d1a35,.65);bg.fillTriangle(0,720,300,250,530,720);bg.fillTriangle(1280,720,980,260,760,720);
  for(let i=0;i<90;i++){
   const x=(i*149)%1260+10,y=(i*i*37)%690+10,r=i%9===0?1.8:.7;
   bg.fillStyle(i%7===0?0x78b8ff:0xb9d7ff,i%7===0?.8:.45);bg.fillCircle(x,y,r);
  }
 }
 drawStarterCard(id,x){
  const species=monsters[id],stats=statsOf({speciesId:id,level:1}),color=CARD_COLORS[species.type];
  const frame=this.add.graphics();
  frame.fillStyle(0x071322,.93);frame.fillRoundedRect(x-158,130,316,520,18);
  frame.lineStyle(2,color,1);frame.strokeRoundedRect(x-158,130,316,520,18);
  frame.lineStyle(1,color,.35);frame.strokeRoundedRect(x-148,140,296,500,14);
  // 卡角与中央魔法阵均为程序化装饰，方便以后替换成 PNG。
  frame.lineStyle(2,color,.7);
  [[-142,146,1],[142,146,-1],[-142,634,1],[142,634,-1]].forEach(([ox,oy,dir])=>{
   frame.beginPath();frame.moveTo(x+ox,oy);frame.lineTo(x+ox+dir*34,oy);frame.lineTo(x+ox,oy+(oy<300?34:-34));frame.strokePath();
  });
  frame.lineStyle(1,color,.22);frame.strokeCircle(x,250,92);frame.strokeCircle(x,250,72);
  for(let a=0;a<8;a++){const angle=a*Math.PI/4;frame.lineBetween(x+Math.cos(angle)*72,250+Math.sin(angle)*72,x+Math.cos(angle)*91,250+Math.sin(angle)*91)}
  frame.fillStyle(color,.06);frame.fillCircle(x,250,90);
  const monster=renderMonster(this,x,250,id,1.02);
  this.tweens.add({targets:monster,y:monster.y-2,duration:1200+Math.random()*250,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  this.drawTypeIcon(x-112,349,species.type,color,.8);
  const typeLabel=species.type==='wood'?'GRASS':species.type.toUpperCase();
  this.add.text(x,350,`${species.name} · ${typeLabel}`,{fontSize:'24px',fontStyle:'bold',color:'#f3f7ff'}).setOrigin(.5);
  frame.lineStyle(1,color,.7);frame.lineBetween(x-125,382,x+125,382);frame.fillStyle(color,1);frame.fillPoints([{x:x,y:377},{x:x+5,y:382},{x:x,y:387},{x:x-5,y:382}],true);
  this.add.text(x-72,408,`HP ${stats.maxHp}\n防御 ${stats.defense}`,{fontSize:'17px',color:'#b8c5d8',lineSpacing:10}).setOrigin(.5,0);
  this.add.text(x+72,408,`攻击 ${stats.attack}\n速度 ${stats.speed}`,{fontSize:'17px',color:'#b8c5d8',lineSpacing:10}).setOrigin(.5,0);
  frame.lineStyle(1,color,.25);frame.lineBetween(x-125,477,x+125,477);
  this.drawTypeIcon(x-75,510,species.type,color,.65);
  this.add.text(x+8,510,species.trait,{fontSize:'18px',color:`#${color.toString(16).padStart(6,'0')}`}).setOrigin(.5);
  const button=this.button(x,584,'选择',()=>confirmModal(this,`确定选择 ${species.name}？`,()=>{
   const monsterInstance=createMonster(id);
   Object.assign(GameState.data,{starterChosen:true,team:[monsterInstance],obtained:[id],discovered:[id]});
   GameState.save();this.scene.start('MapScene');
  }),{width:210});
  button.bg.setStrokeStyle(2,color);button.bg.setFillStyle(0x14243e,.96);
 }
 drawTypeIcon(x,y,type,color,scale=1){
  const icon=this.add.graphics();icon.fillStyle(color,1);
  if(type==='water'){icon.fillCircle(x,y+3,10*scale);icon.fillTriangle(x,y-14*scale,x-8*scale,y+1,x+8*scale,y+1)}
  else if(type==='fire'){icon.fillCircle(x,y+4,9*scale);icon.fillTriangle(x-8*scale,y+3,x,y-16*scale,x+8*scale,y+3)}
  else{icon.fillEllipse(x-4*scale,y,12*scale,23*scale);icon.fillEllipse(x+6*scale,y-5*scale,12*scale,23*scale)}
  return icon;
 }
}
