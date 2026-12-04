export type Tailoring = {
 shoulder:number
 waist:number
 hem:number
 length:number
 stature:number
 nose:number
 chin:number
 lean:number
 cut:'coat'|'plate'|'robe'|'apron'|'split'|'vest'
}

const fit = (shoulder:number, waist:number, hem:number, length:number, stature:number, nose:number, chin:number, lean:number, cut:Tailoring['cut']):Tailoring =>
 ({shoulder,waist,hem,length,stature,nose,chin,lean,cut})

/* The order is the service recipe index used by sim.ts and the Forge. */
export const tailoring:readonly Tailoring[]=[
 fit(12,8.5,9,25,1.02,1.4,5,.4,'vest'), // instructor
 fit(13,9.5,12,28,1.09,.8,3.7,-.4,'plate'), // captain
 fit(10.8,7.6,15.8,40,1.08,1.2,3.8,.3,'split'), // herald
 fit(11.6,9.3,12.4,29,.97,1.5,4.8,1,'coat'), // quartermaster
 fit(8,6.5,13.4,42,1.05,.9,3.4,-.7,'robe'), // envoy
 fit(10,7.8,11.7,42,1,1.6,4,1.5,'split'), // seneschal
 fit(9,7.3,12.6,36,1.02,1.4,4,0,'coat'), // treasurer
 fit(13.1,10.4,12.6,34,1.02,2,5.3,1.5,'apron'), // blacksmith
 fit(10.2,8.2,10.5,27,.99,1.3,4.5,.8,'vest'), // armorer
 fit(11.7,9.3,12.8,31,1.02,1.7,4.8,1.2,'apron'), // leatherworker
 fit(8.4,6.9,11.6,36,.97,.8,3.4,1,'coat'), // herbalist
 fit(10.6,9.8,12.4,35,.99,1.9,4.5,-.3,'vest'), // banker
 fit(8.5,6.8,9.8,29,1.04,1.1,3.8,1.4,'split'), // trainer
 fit(8.1,6.6,11.6,33,.91,.8,3.7,1,'apron'), // keeper
 fit(11,8,13,36,1.02,1.8,4,-1,'split'), // crier
 fit(11.3,8.9,15,44,1.01,1.9,4.9,.1,'robe'), // chancellor
 fit(7.6,6.3,10.3,33,.91,.65,3.2,1.4,'coat'), // scribe
 fit(10.1,8,10.7,29,1.07,1.05,3.6,-1,'plate'), // portal guard
 fit(11.8,9.6,10.4,28,1,1.75,5.2,1.7,'vest'), // Gurgel
 fit(12.2,9.6,11.3,25,1.09,1.25,4.8,-.4,'plate'), // guard
 fit(10.3,8.4,14.8,41,1.04,1.3,4.1,-.6,'coat'), // merchant
]

export function garmentOutline(fit:Tailoring){
 const {shoulder:s,waist:w,hem:h,length:l,cut}=fit
 const knee=l-6
 const skirt=cut==='split'?`L${h} ${l}Q${h*.51} ${l} 1 ${knee}Q${-h*.48} ${l+1} ${-h} ${l-1}`:
  cut==='apron'?`Q${h+.4} ${l-11} ${h-1} ${l}Q0 ${l+2} ${2-h} ${l-1}`:
  `Q${h} ${l-8} ${h} ${l-1}Q0 ${l+3} ${-h} ${l-1}`
 const shoulder=cut==='plate'?`Q${s*.84} -6 ${s} -3`:`Q${s*.82} -3 ${s} 0`
 return `M-3 -3Q0 -4 3 -3${shoulder}Q${s} 6 ${w} 16${skirt}Q${-w-1} 19 ${-w} 15Q${-s} 8 ${-s} 0Q${-s*.8} -3 -3 -3Z`
}
