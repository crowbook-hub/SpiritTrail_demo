// 克制攻击造成 125% 基础伤害；逆属性标记为抵抗，由战斗系统按等级计算减伤。
export const typeChart={fire:{grass:1.25,water:.5},grass:{water:1.25,fire:.5},water:{fire:1.25,grass:.5}};
export const typeMultiplier=(a,d)=>typeChart[a]?.[d]??1;
