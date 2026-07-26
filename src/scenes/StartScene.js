import {BaseScene} from './BaseScene.js';
import {GameState} from '../systems/GameState.js';
import {SaveSystem} from '../systems/SaveSystem.js';
import {confirmModal} from '../ui/ConfirmationModal.js';
import {THEME} from '../config/theme.js';

export class StartScene extends BaseScene{
 constructor(){super('StartScene')}
 create(){
  this.cameras.main.setBackgroundColor(THEME.bg);
  const bgm=this.registry.get('main-bgm');
  if(bgm&&!bgm.isPlaying){
   this.input.once('pointerdown',()=>{
    if(this.sound.locked)this.sound.unlock();
    if(!bgm.isPlaying)bgm.play();
   });
  }
  this.add.image(640,360,'main-forest-bg').setDisplaySize(1280,720).setTint(0xb8d2ce);
  this.add.rectangle(640,360,1280,720,0x07101c,.42);
  this.add.rectangle(640,385,420,410,0x091221,.72).setStrokeStyle(2,THEME.accent,.75);
  this.add.circle(640,138,88,THEME.accent,.12);
  this.add.text(640,112,'灵迹远征',{fontSize:'62px',fontStyle:'bold',color:'#f4fbff',stroke:'#10243a',strokeThickness:8}).setOrigin(.5);
  this.add.text(640,174,'SPIRIT TRAIL',{fontSize:'17px',letterSpacing:8,color:THEME.accentCss}).setOrigin(.5);
  const hasSave=SaveSystem.hasValidSave();
  this.button(640,320,'开始新远征',()=>{
   const start=()=>{GameState.newGame();this.scene.start('StarterScene')};
   hasSave?confirmModal(this,'已有远征记录，确定覆盖并重新开始？',start):start();
  },{width:280});
  this.button(640,385,'继续远征',()=>{
   GameState.load();
   const target=GameState.data.runFailed?'ResultScene':GameState.data.starterChosen?'MapScene':'StarterScene';
   this.scene.start(target,GameState.data.runFailed?{defeat:true}:undefined);
  },{width:280,disabled:!hasSave});
  this.button(640,450,'清除存档',()=>confirmModal(this,'确定永久清除本地存档？',()=>{GameState.clear();this.scene.restart()}),{width:280,disabled:!hasSave});
  this.add.text(640,665,'鼠标点击操作　·　进度自动保存在本地',{fontSize:'15px',color:'#a8bfca'}).setOrigin(.5);
  this.tweens.add({targets:this.add.circle(640,138,98,THEME.accent,.08),alpha:.18,scale:1.12,duration:1800,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
 }
}
