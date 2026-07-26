// 每次点击捕捉都会重新生成本次捕捉率；结果不会固定在某个敌方实例上。
// 低血量仍然更容易捕捉，但同一只灵兽的连续尝试会独立随机。
export const captureChance=(hp,max,typeBonus=1,rng=Math.random)=>{
 const ratio=Math.max(0,Math.min(1,hp/Math.max(1,max)));
 const [min,maxChance]=ratio<=.2?[.7,.9]:ratio<=.5?[.4,.7]:[.2,.45];
 return Math.min(.95,(min+rng()*(maxChance-min))*Math.max(1,typeBonus));
};
