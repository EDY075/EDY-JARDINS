import { ambientField } from './oclusao.js'
import * as THREE from 'three'

// Uma amostra por superfície controla cor, relevo e rugosidade.
// Os mapas de luminância têm média de 50% e não usam conversão sRGB.
const vertex = `
  varying vec3 place;
  varying vec3 axis;
  varying vec3 faceNormal;
  varying vec2 metricUV;
`
const fragment = `
  uniform sampler2D surface;
  uniform highp sampler3D nearby;
  uniform vec3 finish;
  uniform float openingPower;
  uniform float warmth;
  varying vec3 place;
  varying vec3 axis;
  varying vec3 faceNormal;
  varying vec2 metricUV;
`
const color = `
  #include <color_fragment>
  vec2 coord=axis.y>.6 ? place.xz : (axis.x>.6 ? place.zy : place.xy);
  if (finish.x==1.) {
    if(axis.y<.6) coord=coord.yx;
    coord/=vec2(1.85,1.03);
  } else if(finish.x==2.) {
    // As bancadas usam o miolo de uma placa. O piso conserva a paginação.
    coord=place.y>.08 ? vec2(.16,.73)+metricUV*vec2(.039,.085) : coord*.235;
  } else if(finish.x==3.) {
    coord=metricUV*1.15;
  } else {
    coord*=.5;
  }
  float relief=texture2D(surface,coord).r-.5;
  float contrast=relief*finish.y;
  vec3 lookup=(place.xzy+faceNormal.xzy*.175+vec3(10.5,6.5,.5))/vec3(21.,14.,4.);
  float contact=smoothstep(.028,.56,texture(nearby,lookup).r);
  if(finish.x==1.)diffuseColor.rgb*=vec3(.93,.83,.735);
  if(finish.x==3.)diffuseColor.rgb*=vec3(.994,.972,.93);
  if(finish.x==2.)diffuseColor.rgb*=vec3(.99,.93,.84);
  float floorAO=1.-smoothstep(0.,.37,place.y);
  float ceilingAO=smoothstep(2.48,2.93,place.y);
  float wallAO=1.-smoothstep(.0,.46,min(10.-abs(place.x),6.+place.z));
  float shade=(.29*floorAO+.16*ceilingAO)*(1.-axis.y)+.27*axis.y*wallAO;
  diffuseColor.rgb*=max(.45,1.+contrast)*(1.-shade);
`
const detail = `
  #include <normal_fragment_maps>
  vec2 slope=clamp(vec2(dFdx(relief),dFdy(relief)),vec2(-.24),vec2(.24));
  normal=normalize(normal-vec3(slope*finish.z,0.));
`
const bounce = `
  // Luz refletida pelas esquadrias, pendentes e fita de bancada.
  float opening=smoothstep(-4.5,4.8,place.z);
  float backsplash=length(vec2(place.y-1.27,place.z+5.71));
  float counter=smoothstep(3.35,3.78,place.x)*(1.-smoothstep(7.9,8.3,place.x));
  float lamp=exp(-4.3*backsplash)*counter;
  vec2 offset=vec2(abs(place.x+6.39)-1.15,place.z+.05);
  float bedside=exp(-2.65*length(vec3(offset,place.y-.86)));
  vec3 bounce=vec3(1.,.82,.60)*opening*openingPower;
  bounce+=vec3(1.,.61,.30)*warmth*(lamp*1.32+bedside*.89);
  // É possível ver o recorte de luz indireta junto ao forro e às cabeceiras.
  float cove=exp(-6.4*abs(2.86-place.y));
  float edge=min(abs(3.38+place.x),min(abs(9.65-place.x),abs(5.46+place.z)));
  float halo=cove*exp(-3.7*edge)*smoothstep(-3.9,-3.3,place.x);
  float panel=exp(-4.*abs(place.z+.38))*exp(-5.*abs(place.y-2.655))*(1.-smoothstep(1.27,1.52,abs(place.x+6.39)));
  float suite=1.-smoothstep(.25,2.15,length(vec2(mod(place.x+8.8,4.4)-2.2,place.z+5.74)));
  bounce+=vec3(1.,.59,.265)*warmth*(halo*.65+panel*.85+suite*.24*exp(-1.65*abs(place.y-1.18)));
  outgoingLight+=diffuseColor.rgb*bounce;
  outgoingLight*=1.-vec3(.48,.52,.55)*contact;
  // Compressão gradual de altas luzes, preservando o detalhe do tecido.
  vec3 excess=max(outgoingLight-.62,vec3(0.));
  outgoingLight=min(outgoingLight,vec3(.62))+excess/(1.+2.4*excess);
  #include <opaque_fragment>
`

export function coat(group,refresh,lighting){
  const nearby=ambientField(group)
  const textures = {}
  const loader=new THREE.TextureLoader()
  for(const [name,source] of Object.entries(window.WedgeMaterials)){
    const texture=loader.load(source,refresh)
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping
    texture.anisotropy=2
    textures[name]=texture
  }
  const settings={
    timber:[1,1.51,.31],stone:[2,1.10,.18],fabric:[3,1.23,.48],
    solid:[0,.32,.125],metal:[0,.22,.06],leaf:[0,.5,.25]
  }
  group.traverse(obj=>{
    const mat=obj.material
    if(!mat?.isMeshStandardMaterial || obj.name==='pool')return
    const name=obj.name
    if(mat.map){mat.map.dispose();mat.map=null}
    if(name==='timber')mat.roughness=.55
    if(name==='stone')mat.roughness=.39
    mat.customProgramCacheKey=()=>'wedge-surface-v2'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.nearby={value:nearby}
      shader.uniforms.surface={value:textures[name]||textures.solid}
      shader.uniforms.finish={value:new THREE.Vector3(...(settings[name]||settings.solid))}
      shader.uniforms.warmth=lighting.warmth
      shader.uniforms.openingPower=lighting.opening
      shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        place=transformed;
        #ifdef USE_INSTANCING
          place=(instanceMatrix*vec4(place,1.)).xyz;
        #endif
        axis=abs(normal);
        faceNormal=normal;
        metricUV=uv;
      `)
      shader.fragmentShader=fragment+shader.fragmentShader
        .replace('#include <color_fragment>',color)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-relief*.27,.25,1.);')
        .replace('#include <normal_fragment_maps>',detail)
        .replace('#include <opaque_fragment>',bounce)
    }
  })
  return ()=>{ nearby.dispose(); Object.values(textures).forEach(t=>t.dispose()) }
}
