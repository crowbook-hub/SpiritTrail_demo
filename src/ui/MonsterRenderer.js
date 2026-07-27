import {monsters} from '../data/monsters.js';import {THEME} from '../config/theme.js';

const ILLUSTRATED_MONSTERS={
 sproutling:{texture:'monster-sproutling',size:174},
 foresthorn:{texture:'monster-foresthorn',size:205},
 bubblefin:{texture:'monster-bubblefin',size:174},
 tidefin:{texture:'monster-tidefin',size:188},
 coaltail:{texture:'monster-coaltail',size:180},
 flametail:{texture:'monster-flametail',size:205}
};

const PLAYER_BACK_MONSTERS={
 sproutling:{texture:'monster-sproutling-back',size:174},
 bubblefin:{texture:'monster-bubblefin-back',size:174},
 coaltail:{texture:'monster-coaltail-back',size:180}
};

export const renderMonster=(scene,x,y,speciesId,scale=1,{backView=false}={})=>{
 const illustrated=(backView&&PLAYER_BACK_MONSTERS[speciesId])||ILLUSTRATED_MONSTERS[speciesId];
 if(illustrated&&scene.textures.exists(illustrated.texture)){
  const image=scene.add.image(x,y,illustrated.texture)
   .setDisplaySize(illustrated.size*scale,illustrated.size*scale)
   .setOrigin(0.5);
  if(backView&&speciesId==='bubblefin')image.setFlipX(true);
  return image;
 }
 const s=monsters[speciesId]||monsters.sproutling,c=THEME[s.type],g=scene.add.graphics();
 g.fillStyle(c,1);
 if(s.type==='water'){g.fillCircle(x,y+8,43*scale);g.fillTriangle(x,y-58*scale,x-32*scale,y,x+32*scale,y)}
 else if(s.type==='grass'){g.fillCircle(x,y,45*scale);g.fillEllipse(x-28*scale,y-42*scale,32*scale,55*scale);g.fillEllipse(x+28*scale,y-42*scale,32*scale,55*scale)}
 else{g.fillCircle(x,y,45*scale);g.fillTriangle(x-28*scale,y-24*scale,x,y-75*scale,x+28*scale,y-24*scale)}
 g.fillStyle(0xffffff);g.fillCircle(x-15*scale,y-5*scale,7*scale);g.fillCircle(x+15*scale,y-5*scale,7*scale);
 g.fillStyle(0x182038);g.fillCircle(x-15*scale,y-5*scale,3*scale);g.fillCircle(x+15*scale,y-5*scale,3*scale);
 return g;
};
