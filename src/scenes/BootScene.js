import {BaseScene} from './BaseScene.js';
import {GameState} from '../systems/GameState.js';
export class BootScene extends BaseScene{
 constructor(){super('BootScene')}
 preload(){
  this.load.image('main-forest-bg','assets/backgrounds/main-forest.png');
  this.load.image('monster-bubblefin','assets/monsters/bubblefin.png');
  this.load.image('monster-tidefin','assets/monsters/tidefin.png');
  this.load.image('monster-sproutling','assets/monsters/sproutling.png');
  this.load.image('monster-foresthorn','assets/monsters/foresthorn.png');
  this.load.image('monster-coaltail','assets/monsters/coaltail.png');
  this.load.image('monster-flametail','assets/monsters/flametail.png');
  this.load.image('monster-bubblefin-back','assets/monsters/bubblefin-back.png');
  this.load.image('monster-coaltail-back','assets/monsters/coaltail-back.png');
  this.load.image('monster-sproutling-back','assets/monsters/sproutling-back.png');
  this.load.audio('forest-bells-bgm','assets/audio/forest-bells.mp3');
  this.load.image('capture-ball','assets/items/capture-ball.png');
 }
 create(){
  GameState.load();
  if(!this.registry.get('main-bgm')){
   this.registry.set('main-bgm',this.sound.add('forest-bells-bgm',{loop:true,volume:.28}));
  }
  this.scene.start('StartScene');
 }
}
