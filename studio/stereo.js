import * as T from 'three'

export function makeStereo(g,{obj,ink,ball,round,white,red,group,batch,cube}){
  const slate=0x496071,silver=0xbcbcb0,charcoal=0x292a29
  const rim=new T.CylinderGeometry(.5,.5,1,12)
  function dial(x,y,z,d,c,h=.016,parent=g){
   obj(parent,c,x,y,z,d,h,d,rim,0,Math.PI/2)
  }
  obj(g,slate,0,.424,0,.8,.832,.54)
  obj(g,silver,0,.427,.274,.762,.814,.047)
  const drivers=[]
  for(const s of [-1,1]){
   const speaker=group(s*.666,0,0,0,g)
   obj(speaker,slate,0,.435,0,.515,.87,.56)
   obj(speaker,charcoal,0,.423,-.285,.46,.794,.024)
   obj(speaker,0x141514,0,.68,-.301,.22,.055,.014)
   for(let j=0;j<5;j++)obj(speaker,ink,0,.23+j*.034,-.302,.29,.016,.01)
   obj(speaker,silver,0,.671,.289,.21,.21,.023)
   for(const [y,d] of [[.29,.438],[.67,.17]]){
    dial(0,y,.312,d,silver,.046,speaker)
    // Anchor the flexible surround at the fixed mounting ring.
    const driver=group(0,y,.331,0,speaker)
    dial(0,0,.008,d*.86,charcoal,.016,driver)
    dial(0,0,.021,d*.7,0x42413c,.016,driver)
    obj(driver,0x272724,0,0,.042,d*.34,d*.34,d*.24,ball)
    batch(driver)
    drivers.push({driver,travel:d>.2?1:.35,start:null,strength:0})
    for(let k=0;k<4;k++){
     const a=k*Math.PI/2+.785
     dial(Math.cos(a)*d*.47,y+Math.sin(a)*d*.47,.34,.016,ink,.016,speaker)
    }
   }
   batch(speaker)
   obj(g,silver,s*.325,.938,0,.034,.23,.056)
   obj(g,ink,s*.325,.85,0,.065,.03,.085)
   obj(g,silver,s*.325,1.04,0,.056,.052,.06)
   obj(g,silver,s*.215,.86,-.15,.08,.052,.08,round)
  }
  obj(g,slate,0,1.052,0,.605,.076,.081)
  obj(g,charcoal,-.075,.707,.305,.455,.108,.022)
  obj(g,red,.196,.709,.317,.045,.1,.031)
  dial(.297,.708,.326,.093,ink,.047);dial(.297,.708,.355,.081,silver)
  obj(g,0x395548,0,.405,.313,.65,.404,.03)
  obj(g,white,0,.405,.337,.578,.335,.032)
  obj(g,charcoal,0,.405,.357,.414,.176,.018)
  obj(g,0xc26943,0,.344,.369,.392,.032,.01)
  for(let x of [-.11,.11]){dial(x,.424,.373,.104,0x998f81);dial(x,.424,.384,.07,ink)}
  obj(g,ink,0,.116,.314,.638,.089,.034)
  for(let j=0;j<6;j++)obj(g,silver,(j-2.5)*.105,.119,.347,.094,.067,.061)
  obj(g,ink,0,.28,-.279,.49,.29,.02)
  obj(g,slate,0,.28,-.29,.47,.27,.012)
  for(let j=0;j<6;j++)obj(g,ink,.14,.52+j*.03,-.278,.213,.014,.013)
  for(let j=0;j<3;j++)obj(g,ink,.44,.045,-.42+j*.032,1,1,1,new T.TorusGeometry(.135,.012,5,18)).scale.set(1.57,.26,1)
  obj(g,silver,0,.795,-.284,.64,.023,.028)
  obj(g,ink,0,.851,-.147,.26,.022,.064)

  // Frequency scale on the top deck, in front of the handle.
  obj(g,charcoal,0,.848,.15,.658,.016,.197)
  for(let j=0;j<29;j++)obj(g,white,(j-14)*.021,.859,.125,.005,.006,j%4?.042:.082)
  obj(g,red,.168,.865,.15,.01,.006,.156)

  const count=9
  const meter=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),count)
  const bar=new T.Object3D()
  for(let i=0;i<count;i++){
   meter.setColorAt(i,new T.Color(i===count-1?0xff643c:i>=6?0xffcb44:0x6bffb7))
  }
  g.add(meter)
  let staticDisplay=false
  updateStereo(0,false,false)
  return updateStereo

  function updateStereo(time,active,reduced){
   const resting=!active || reduced
   if(resting && staticDisplay)return
   staticDisplay=resting
   // Schedule each cone separately so the motion stays smooth between beats.
   for(const cone of drivers){
    let pulse=0
    if(!resting){
     if(cone.start===null)cone.start=time+Math.random()*.25
     if(time>=cone.start){
      if(!cone.strength)cone.strength=.6+Math.random()*.4
      const progress=(time-cone.start)/.26
      if(progress<1){
       pulse=cone.travel*cone.strength*Math.sin(Math.PI*progress)**2
      }else{
       cone.start=time+.04+Math.random()*.32
       cone.strength=0
      }
     }
    }else{
     cone.start=null
     cone.strength=0
    }
    cone.driver.scale.set(1+.045*pulse,1+.045*pulse,1+.42*pulse)
   }
   const t=resting?0:time
   for(let i=0;i<count;i++){
    const level=.54+.27*Math.sin(8*t+i*1.7)+.18*Math.cos(t*16-i*.73)
    bar.position.set(-.075+(i-4)*.048,.672+.04*level,.33)
    bar.scale.set(.032,.08*level,.012)
    bar.updateMatrix()
    meter.setMatrixAt(i,bar.matrix)
   }
   meter.instanceMatrix.needsUpdate=true
  }
}
