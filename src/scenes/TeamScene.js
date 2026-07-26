import {BaseScene} from './BaseScene.js';import {GameState} from '../systems/GameState.js';import {monsterCard} from '../ui/MonsterCard.js';import {THEME} from '../config/theme.js';
export class TeamScene extends BaseScene{
 constructor(){super('TeamScene')}
 init(data={}){this.storagePage=data.page||0}
 create(){
  this.bg('队伍管理');
  const d=GameState.data;
  this.add.text(65,88,'当前队伍（点击卡片移入储存箱）',{fontSize:'20px',color:THEME.text});
  this.add.text(1080,88,`${d.team.length}/3`,{fontSize:'20px',fontStyle:'bold',color:'#ffffff'});
  d.team.forEach((m,i)=>{
   const x=180+i*330;
   monsterCard(this,x,230,m,{interactive:true,onClick:()=>this.removeFromTeam(i)});
  });
  this.add.text(65,385,'储存箱（点击卡片加入队伍）',{fontSize:'20px',color:THEME.text});
  if(!d.storage.length)this.add.text(180,535,'暂无精灵',{fontSize:'19px',color:THEME.muted}).setOrigin(.5);
  const pageCount=Math.max(1,Math.ceil(d.storage.length/3));this.storagePage=Math.min(this.storagePage,pageCount-1);const start=this.storagePage*3;
  d.storage.slice(start,start+3).forEach((m,i)=>monsterCard(this,180+i*330,535,m,{interactive:true,onClick:()=>this.addToTeam(start+i)}));
  if(pageCount>1){this.button(1050,500,'上一页',()=>this.scene.restart({page:Math.max(0,this.storagePage-1)}),{width:125,disabled:this.storagePage===0});this.button(1050,560,'下一页',()=>this.scene.restart({page:Math.min(pageCount-1,this.storagePage+1)}),{width:125,disabled:this.storagePage===pageCount-1});this.add.text(1050,610,`${this.storagePage+1}/${pageCount}`,{fontSize:'16px',color:THEME.muted}).setOrigin(.5)}
  this.button(1120,660,'返回地图',()=>this.scene.start('MapScene'),{width:180});
 }
 removeFromTeam(index){const d=GameState.data;if(d.team.length<=1)return this.toast('队伍至少保留一只精灵');d.storage.push(...d.team.splice(index,1));GameState.save();this.scene.restart({page:this.storagePage})}
 addToTeam(index){const d=GameState.data;if(d.team.length>=3)return this.toast('队伍最多只能有三只精灵');d.team.push(...d.storage.splice(index,1));GameState.save();this.scene.restart({page:this.storagePage})}
}
