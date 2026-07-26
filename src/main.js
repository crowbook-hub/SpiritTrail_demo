import Phaser from 'phaser';
import {gameConfig} from './config/gameConfig.js';
import './styles/main.css';

// Phaser 默认字体度量对部分 Windows 中文回退字体会低估字形上沿，
// 导致生成文字纹理时裁掉上半部分。统一字体与安全边距可从根源修复。
const originalTextFactory=Phaser.GameObjects.GameObjectFactory.prototype.text;
Phaser.GameObjects.GameObjectFactory.prototype.text=function(x,y,text,style={}){
 const currentPadding=style.padding||{};
 const safeStyle={
  fontFamily:'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif',
  ...style,
  padding:{
   left:currentPadding.left??currentPadding.x??2,
   right:currentPadding.right??currentPadding.x??2,
   top:currentPadding.top??currentPadding.y??6,
   bottom:currentPadding.bottom??currentPadding.y??2,
  },
 };
 return originalTextFactory.call(this,x,y,text,safeStyle);
};

new Phaser.Game(gameConfig);
