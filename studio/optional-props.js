// Preserve target slots even when a model is disabled.
export const optionalProps = { experiments: false, cat: false }

export function makeExperiments(g,{obj,group,green,rand,cube,label,ink}){
  obj(g,green,0,.027,0,2.12,.054,1.45)
  for(let j=-10;j<=10;j++)obj(g,0x71a18a,j*.1,.056,0,.005,.003,1.38)
  for(let j=-7;j<=7;j++)obj(g,0x71a18a,0,.056,j*.1,2.02,.003,.005)
  for(let j=0;j<4;j++){
   let f=group(j%2?.45:-.47,.07,j<2?-.29:.26,rand()-.5,g)
   obj(f,0xe8b77d,0,.02,0,.61,.04,.33)
   obj(f,0xe9c693,.22,.165,0,.042,.4,.33,cube,-.38)
  }
  obj(g,0xd6d0b9,-.27,.12,.55,1.29,.05,.105)
  label(g,'CUTTING MAT',.58,.061,.59,.6,.13,'#ecdeb1')
  for(let i=0;i<12;i++)obj(g,ink,-.84+i*.1,.149,.55,.012,.005,i%2?.035:.067)
}

export function makeCat({group,obj,ball,tip,ink,white},chair){
  const cat=group(-.05,1.48,.03,.64,chair)
  obj(cat,0xcc6b23,.09,.11,0,.87,.55,1.04,ball)
  obj(cat,0xf39336,-.22,.18,.27,.55,.49,.54,ball)
  for(let x of [-.4,-.07]){
   obj(cat,0xc8662b,x,.42,.26,.21,.29,.19,tip)
   obj(cat,ink,x+.02,.21,.49,.072,.019,.024)
  }
  obj(cat,white,-.18,.08,.48,.22,.13,.15,ball)
  obj(cat,0xe99134,.14,.01,.48,.66,.16,.16,ball)
  return cat
}
