import {skills} from '../data/skills.js';import {typeMultiplier} from '../data/typeChart.js';import {statsOf} from './ProgressionSystem.js';
export const resistanceOf=monster=>2+Math.max(1,monster.level||1)*2;
export const attack=(a,d,skillId)=>{
 const sk=skills[skillId]||skills.tackle;
 if(Math.random()*100>=sk.accuracy)return{hit:false,damage:0,mult:1,resistance:0,skill:sk};
 const as=statsOf(a),ds=statsOf(d),mult=typeMultiplier(sk.type,monstersType(d));
 const baseDamage=sk.power+as.attack-ds.defense*.5;
 const resistance=mult<1?resistanceOf(d):0;
 const typeDamage=mult>1?baseDamage*1.25:baseDamage;
 const damage=Math.max(1,Math.round((typeDamage-resistance)*(.9+Math.random()*.2)));
 d.currentHp=Math.max(0,d.currentHp-damage);
 return{hit:true,damage,mult,resistance,skill:sk};
};
import {monsters} from '../data/monsters.js';const monstersType=m=>monsters[m.speciesId]?.type||'neutral';
