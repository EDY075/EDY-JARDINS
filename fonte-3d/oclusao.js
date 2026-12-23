import * as THREE from 'three'

// Campo de ocupação estático. Um voxel representa 12,5 cm no espaço da planta.
export function ambientField(group) {
  const width=168, depth=112, height=32, plane=width*depth
  const field=new Uint8Array(plane*height)
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),matrix=new THREE.Matrix4()
  function point(out,p,index,instanced){
    out.fromBufferAttribute(p,index)
    if(instanced)out.applyMatrix4(matrix)
    return out.multiplyScalar(8)
  }
  group.traverse(obj=>{
    if(!obj.isMesh||!obj.material.isMeshStandardMaterial||['leaf','pool','metal'].includes(obj.name))return
    const p=obj.geometry.attributes.position,indices=obj.geometry.index.array
    for(let k=0;k<(obj.isInstancedMesh?obj.count:1);k++){
      if(obj.isInstancedMesh)obj.getMatrixAt(k,matrix)
      for(let i=0;i<indices.length;i+=3){
        point(a,p,indices[i],obj.isInstancedMesh)
        point(b,p,indices[i+1],obj.isInstancedMesh)
        point(c,p,indices[i+2],obj.isInstancedMesh)
        if(Math.max(a.y,b.y,c.y)<.2||Math.min(a.y,b.y,c.y)>23.1)continue
        const n=Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))*1.4)
        if(!n)continue
        b.sub(a).divideScalar(n)
        c.sub(a).divideScalar(n)
        for(let u=0;u<=n;u++){
          let x=a.x+u*b.x+84,y=a.y+u*b.y+4,z=a.z+u*b.z+52
          for(let v=0;v<=n-u;v++){
            if(y>4.23&&y<27.1)field[(x|0)+width*(z|0)+plane*(y|0)]=255
            x+=c.x;y+=c.y;z+=c.z
          }
        }
      }
    }
  })
  // Dois filtros separáveis suavizam os contatos sem passes por quadro.
  const tmp=new Uint8Array(field.length)
  function blur(input,output,step){
    for(let i=step*2;i<input.length-step*2;i++)
      output[i]=(input[i]*6+4*(input[i-step]+input[i+step])+input[i-2*step]+input[i+2*step])>>4
  }
  for(const stride of [1,width,plane]){
    blur(field,tmp,stride)
    blur(tmp,field,stride)
  }
  const tex=new THREE.Data3DTexture(field,width,depth,height)
  tex.format=THREE.RedFormat
  tex.minFilter=tex.magFilter=THREE.LinearFilter
  tex.needsUpdate=true
  return tex
}
