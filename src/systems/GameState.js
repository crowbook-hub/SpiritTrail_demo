import {SaveSystem} from './SaveSystem.js';
class State{data=null;load(){this.data=SaveSystem.loadSave();return this.data}newGame(){this.data=SaveSystem.createNewSave();return this.data}save(){SaveSystem.saveGame(this.data)} clear(){SaveSystem.clearSave();this.data=null}}
export const GameState=new State();
