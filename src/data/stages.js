// 七层远征在新存档时决定偶数层是否为精英，保证刷新页面后路线不变。
export const stages=[
 {id:'floor1',floor:1,name:'灼痕入口',type:'normal',x:115,y:390,enemies:[['coaltail',2]],exp:50,devices:0},
 {id:'floor2',floor:2,name:'岔路猎场',type:'normal',x:290,y:275,enemies:[['sproutling',2]],exp:45,devices:0},
 {id:'floor3',floor:3,name:'迷雾奇遇',type:'event',x:465,y:410},
 {id:'floor4',floor:4,name:'深林猎场',type:'normal',x:640,y:260,enemies:[['coaltail',4],['bubblefin',4],['sproutling',4]],exp:60,devices:0},
 {id:'floor5',floor:5,name:'古碑奇遇',type:'event',x:815,y:410},
 {id:'floor6',floor:6,name:'遗迹守卫',type:'randomBattle',x:990,y:275,enemies:[['coaltail',5],['bubblefin',5],['sproutling',5]],exp:70,devices:0},
 {id:'floor7',floor:7,name:'远古树心',type:'boss',x:1165,y:390,enemies:[['foresthorn',6]],exp:120,devices:0,hpMod:1.55,atkMod:1.3}
];
