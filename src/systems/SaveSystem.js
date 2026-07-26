const KEY='spiritTrailSave';
// 只有第六层可能刷新精英；一局远征可能完全遇不到精英。
const rollRoute=()=>({floor6:Math.random()<.45});
const fresh=()=>({saveVersion:1,starterChosen:false,team:[],storage:[],devices:5,completed:[],unlocked:['floor1'],eliteFloors:rollRoute(),discovered:[],obtained:[],stats:{battles:0,wins:0,captureAttempts:0,captures:0,deaths:0},cleared:false,runFailed:false,sound:true});
const repair=s=>{const oldRoute=!Array.isArray(s?.unlocked)||!s.unlocked.some(id=>String(id).startsWith('floor'));return{...fresh(),...s,stats:{...fresh().stats,...s?.stats},unlocked:oldRoute?['floor1']:s.unlocked,completed:oldRoute?[]:(s.completed||[]),eliteFloors:s?.eliteFloors||rollRoute(),team:Array.isArray(s?.team)?s.team:[],storage:Array.isArray(s?.storage)?s.storage:[]}};
export const SaveSystem={key:KEY,createNewSave(){const s=fresh();this.saveGame(s);return s},loadSave(){try{return this.migrateOrRepairSave(JSON.parse(localStorage.getItem(KEY)))}catch{return null}},saveGame(s){localStorage.setItem(KEY,JSON.stringify(repair(s)))},clearSave(){localStorage.removeItem(KEY)},hasValidSave(){return !!this.loadSave()},migrateOrRepairSave(s){return s&&typeof s==='object'?repair(s):null}};
