import type {Action} from './actors'
type Pose={blade:number,hip:number,lean:number,reach:number}
const poses:Partial<Record<Action,Pose[]>>={
 slash:[{blade:-.7,hip:-3,lean:-.12,reach:-2},{blade:-1.25,hip:-4,lean:-.2,reach:-3},{blade:1.37,hip:4,lean:.18,reach:8},{blade:1.95,hip:3,lean:.12,reach:4}],
 diagonal:[{blade:-.85,hip:0,lean:.08,reach:-2},{blade:-.65,hip:-3,lean:-.2,reach:-1},{blade:1.95,hip:3,lean:.18,reach:7},{blade:2.35,hip:2,lean:.16,reach:2}],
 heavy:[{blade:.28,hip:0,lean:0,reach:0},{blade:-.72,hip:-4,lean:-.22,reach:-5},{blade:-.42,hip:-3,lean:-.24,reach:-3},{blade:1.9,hip:6,lean:.28,reach:6},{blade:2.15,hip:3,lean:.17,reach:4}],
 spin:[{blade:-.6,hip:-2,lean:-.15,reach:-1},{blade:1.55,hip:-3,lean:.12,reach:5},{blade:1.8,hip:5,lean:.21,reach:8},{blade:2.3,hip:1,lean:.09,reach:5}],
 charge:[{blade:.9,hip:-4,lean:-.1,reach:-4},{blade:1.3,hip:-2,lean:.16,reach:-2},{blade:1.58,hip:7,lean:.27,reach:10},{blade:1.6,hip:3,lean:.1,reach:4}]
}
export function pose(action:Action,t:number):Pose|undefined{const ks=poses[action];if(!ks)return;const u=Math.max(0,Math.min(1,t))*(ks.length-1),i=Math.min(ks.length-2,Math.floor(u)),f=u-i,e=f*f*(3-2*f),a=ks[i],b=ks[i+1];return {blade:a.blade+(b.blade-a.blade)*e,hip:a.hip+(b.hip-a.hip)*e,lean:a.lean+(b.lean-a.lean)*e,reach:a.reach+(b.reach-a.reach)*e}}
