import * as T from 'three'
import {createTuning} from './tuning.js'

export function createPrintShader(){
  // Stable irregular triangles in photo space, with a single ink tone per face.
  const slideTuning=createTuning('studio.photoShader.v2')
  const posterTuning=createTuning('studio.posterShader.v2',{
   columns:90,jitter:0,levels:22,softness:1.6,warmth:-64,strength:100,shape:'Squares'
  })
  const bookTuning=createTuning('studio.bookShader.v1',posterTuning.preset)
  function slideMaterial(map,profile=slideTuning){
   const portrait=profile!==slideTuning
   const {uniforms}=profile
   return new T.ShaderMaterial({
    uniforms:{...uniforms,portrait:{value:portrait},photoMap:{value:map}},
    vertexShader:`
     varying vec2 photoUV, originalUV;
     void main(){
      photoUV=uv;originalUV=position.xy/vec2(.42,.28)+.5;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     uniform sampler2D photoMap;
     uniform float softness,levels,warmth,strength,columns,jitter;
     uniform int tileShape;
     // Nearest centers on a square, rotated square or staggered triangular lattice.
     vec2 tileUV(vec2 uv){
      vec2 size=vec2(columns,columns*2./3.);
      mat2 rotation=tileShape==2 ? mat2(.707107,.707107,-.707107,.707107) : mat2(1.);
      vec2 p=rotation*((uv-.5)*size);
      float pitch=tileShape==3 ? .8660254 : 1.;
      vec2 base=floor(p/vec2(1.,pitch)+.5);
      float best=10.;
      vec2 center=base;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
       vec2 id=base+vec2(float(x),float(y));
       vec2 q=vec2(id.x,id.y*pitch);
       if(tileShape==3)q.x+=.5*mod(id.y,2.);
       vec2 noise=fract(sin(vec2(dot(id,vec2(23.,71.)),dot(id,vec2(91.,31.))))*4375.3);
       q+=(noise-.5)*jitter*.006;
       float d=dot(p-q,p-q);
       if(d<best){best=d;center=q;}
      }
      return (center*rotation)/size+.5;
     }
     uniform bool portrait;
     varying vec2 photoUV, originalUV;
     vec2 orient(vec2 v){
      return portrait ? vec2(1.-v.y,v.x) : v;
     }
     void main(){
      vec3 rgb=textureLod(photoMap,orient(tileShape==0 ? photoUV : tileUV(originalUV)),softness).rgb;
      vec3 pigment=sqrt(rgb);
      pigment=floor(pigment*levels+.5)/levels;
      vec3 tint=vec3(1.)-vec3(0.,.0008,.0022)*warmth;
      gl_FragColor=vec4(mix(texture2D(photoMap,orient(originalUV)).rgb,pigment*pigment*tint,strength*.01),1.);
      #include <colorspace_fragment>
     }`
   })
  }
  function slideGeometry(settings){
   if(settings.shape!=='Triangles')return new T.PlaneGeometry(.42,.28)
   const cols=settings.columns,rows=cols*2/3,stride=cols+1
   const geom=new T.PlaneGeometry(.42,.28,cols,rows)
   const p=geom.attributes.position
   // Repeat the same displacement pattern when a slider is moved back.
   let state=731
   const offset=()=>((state=state*16807%2147483647)/2147483647-.5)*settings.jitter*.0042/cols
   for(let i=0;i<p.count;i++){
    if(i%stride!==0 && i%stride!==cols)p.setX(i,p.getX(i)+offset())
    if(i>=stride && i<p.count-stride)p.setY(i,p.getY(i)+offset())
   }
   const flat=geom.toNonIndexed()
   const uv=flat.attributes.uv
   for(let i=0;i<uv.count;i+=3){
    const x=(flat.attributes.position.getX(i)+flat.attributes.position.getX(i+1)+flat.attributes.position.getX(i+2))/(3*.42)+.5
    const y=(flat.attributes.position.getY(i)+flat.attributes.position.getY(i+1)+flat.attributes.position.getY(i+2))/(3*.28)+.5
    for(let j=0;j<3;j++)uv.setXY(i+j,x,y)
   }
   return flat
  }
  return {slideTuning,bookTuning,posterTuning,slideMaterial,slideGeometry}
}
