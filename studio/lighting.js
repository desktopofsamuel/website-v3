import * as T from 'three'

export function makeLighting(scene,desk,{group,obj,ink,round,cube,ball}){
  const sun=new T.DirectionalLight(0xffe4c5,2.25)
  sun.position.set(-7,9,3);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:25})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.00015
  const sky=new T.HemisphereLight(0xfff4e4,0xf1bb91,1.65)
  scene.add(sun,sky)
  const lamp=group(3.02,0,.40,1.72,desk)
  obj(lamp,ink,0,.05,0,.5,.1,.5,round)
  obj(lamp,ink,.12,.62,0,.065,1.18,.065,cube,-.22)
  obj(lamp,ink,-.15,1.45,0,.065,.99,.065,cube,.99)
  const lampHead=group(-.63,1.68,0,0,lamp)
  lampHead.rotation.z=-.62
  // The collar connects the arm to the narrow end of the shade.
  obj(lampHead,ink,0,.217,0,.18,.105,.18,round)
  obj(lampHead,0xb38a57,0,.196,0,.25,.025,.25,round)
  obj(lampHead,0x414842,0,0,0,.57,.39,.57,new T.CylinderGeometry(.22,.5,1,12))
  const light=new T.PointLight(0xffc078,.25,14)
  light.decay=1;light.position.y=-.195;lampHead.add(light)
  const fill=new T.PointLight(0xffd4a0,0,12)
  fill.decay=1;fill.position.set(0,2.6,0);desk.add(fill)
  const bulbMat=new T.MeshBasicMaterial({color:0x8a7a5c})
  const bulb=new T.Mesh(ball,bulbMat)
  bulb.scale.setScalar(.32);light.add(bulb)
  const glowMat=new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.12,depthWrite:false})
  const bulbGlow=new T.Mesh(ball,glowMat)
  bulbGlow.scale.setScalar(.62);light.add(bulbGlow)
  const warm=new T.Color(0xfff4e4),cool=new T.Color(0x7096ee)
  const dayBg=new T.Color(0xf6f1e6),nightBg=new T.Color(0x1b2234)
  const dayLight=new T.Color(0xffe4c5),moonLight=new T.Color(0x9bb4e6)
  const bulbOn=new T.Color(0xfff3c4),bulbOff=new T.Color(0x8a7a5c)
  function update(night,k){
   sun.intensity+=((night?.09:2.25)-sun.intensity)*k;sky.intensity+=((night?.32:1.65)-sky.intensity)*k;sky.color.lerp(night?cool:warm,k)
   light.intensity+=((night?10:.25)-light.intensity)*k;fill.intensity+=((night?6.5:0)-fill.intensity)*k
   sun.color.lerp(night?moonLight:dayLight,k);scene.background.lerp(night?nightBg:dayBg,k)
   bulbMat.color.lerp(night?bulbOn:bulbOff,k)
   glowMat.opacity+=( (night?.38:.08)-glowMat.opacity)*k
   }
  return {lamp,sun,update}
}
