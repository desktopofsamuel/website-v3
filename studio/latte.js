import * as T from 'three'
import {rosetta,crema} from './rosetta.js'

export function makeLatte(parent) {
  const ceramic = new T.MeshStandardMaterial({color:0x5884a5,emissive:0x0b1a2b,flatShading:true,roughness:.48})
  const porcelain = new T.MeshStandardMaterial({color:0xf3eedb,flatShading:true,roughness:.5})
  const metal = new T.MeshStandardMaterial({color:0xe1ded3,metalness:.36,roughness:.3,flatShading:true})
  function mesh(geometry,material) {
    const part=new T.Mesh(geometry,material)
    part.castShadow=part.receiveShadow=true
    parent.add(part)
    return part
  }
  function lathe(profile,material){
    return mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),12),material)
  }
  lathe([[0,0],[.233,0],[.24,.014],[.36,.065],[.36,.083],[.337,.085],[.258,.049],[.19,.041],[0,.041]],porcelain)
  lathe([[0,.042],[.144,.042],[.207,.135],[.25,.264],[.26,.412],[.236,.412],[.232,.36],[0,.36]],ceramic)
  const handle=[[.226,.348],[.332,.358],[.373,.297],[.332,.205],[.188,.13]]
  for(let i=1;i<handle.length;i++){
    const [x,y]=handle[i-1], [u,v]=handle[i]
    const segment=mesh(new T.BoxGeometry(.039,Math.hypot(u-x,v-y)+.018,.045),ceramic)
    segment.position.set((x+u)/2,(y+v)/2,0)
    segment.rotation.z=Math.atan2(x-u,v-y)
  }
  const drink=mesh(crema(.235),new T.MeshBasicMaterial({vertexColors:true}))
  const foam=rosetta()
  foam.scale.set(.235,.235,1)
  drink.add(foam)
  drink.rotation.x=-Math.PI/2
  drink.position.y=.389
  drink.castShadow=false

  const bowl=mesh(new T.SphereGeometry(1,10,4),metal)
  bowl.scale.set(.082,.016,.049)
  bowl.position.set(-.101,.077,.252)
  const stem=mesh(new T.BoxGeometry(.36,.012,.032),metal)
  stem.position.set(.14,.092,.252)
  stem.rotation.z=.059
  const end=mesh(new T.CylinderGeometry(.025,.025,.013,8),metal)
  end.position.set(.319,.103,.252)

  // Overlapping soft puffs rise in world space and drift away from the latte art.
  const count=36
  const steam=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 coord;
      varying float fade;
      void main(){
        coord=uv*2.-1.;
        fade=instanceMatrix[2][2];
        vec4 center=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        center.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float fade;
      void main(){
        float haze=max(0.,1.-dot(coord,coord));
        gl_FragColor=vec4(1.,.97,.9,haze*haze*fade);
        #include <colorspace_fragment>
      }`
  }),count)
  steam.frustumCulled=false
  steam.renderOrder=2
  parent.add(steam)
  const m=new T.Matrix4()
  return time=>{
    for(let i=0;i<count;i++){
      const stream=i%3, phase=stream*2.1
      const age=(time*(.29+.026*stream)+Math.floor(i/3)/12+phase)%1
      const w=.052+.133*age
      const x=(stream-1)*.09+(.018+.055*age)*Math.sin(phase+age*7-time*1.47)
      const z=-.035-.43*age+.04*Math.cos(phase+age*5-time)
      m.makeScale(w,w*1.55,.34*Math.sin(Math.PI*age)*(1-age))
      m.setPosition(x,.409+age*.54,z)
      steam.setMatrixAt(i,m)
    }
    steam.instanceMatrix.needsUpdate=true
  }
}
