/* Torre de abertura. As cotas seguem a fachada de 1672 × 941 pixels. */
;(() => {
  const atlas = new Image()
  window.orbitaTextura = () => { if (!atlas.src) atlas.src = window.edyFachada }
  const vertex = `
    attribute vec3 pos, normal, tint;
    attribute vec2 uv;
    attribute float mode;
    uniform vec4 angle;
    varying vec3 color, n, point;
    varying vec2 st;
    varying float kind;
    void main(){
      vec2 sc=angle.xy, tc=angle.zw;
      float x=dot(pos.xz,sc.yx);
      float z=dot(pos.xz,vec2(-sc.x,sc.y));
      float d=z*tc.y+pos.y*tc.x;
      float perspective=1.-d/3900.;
      gl_Position=vec4(x/520.,(pos.y*tc.y-z*tc.x+6.)/520.,-d/900.,perspective);
      n=normal;point=pos;st=uv;kind=mode;color=tint;
    }`
  const fragment = `
    precision highp float;
    varying vec3 color,n,point;
    varying vec2 st;
    varying float kind;
    uniform sampler2D facade;
    uniform vec4 angle;
    void main(){
      vec3 light=normalize(vec3(-.57,.73,.49));
      vec3 eye=vec3(-angle.x*angle.w,angle.z,angle.y*angle.w);
      float lit=max(0.,dot(n,light));
      float rim=1.-abs(dot(n,eye));
      vec3 base=color;
      float alpha=1.;
      if(kind>3.5){
        float r=length(st*2.-1.);
        gl_FragColor=vec4(.015,.024,.015,.71*(1.-smoothstep(.28,.99,r)));
        return;
      }
      vec3 grain=texture2D(facade,vec2(.936,.03)+fract(point.xz*.012+point.y*.003)*vec2(.029,.73)).rgb;
      if(kind<.5){
        base*=vec3(.74,.74,.78)+lit*vec3(.43,.37,.28);
        base+=.22*(grain-vec3(.66,.574,.538));
      }else if(kind<1.5){
        base*=texture2D(facade,st).rgb;
        base+=vec3(.05,.082,.12)*rim*rim;
      }else if(kind<2.5){
        vec3 ray=reflect(-eye,n);
        float shine=pow(max(0.,dot(ray,normalize(vec3(-.42,.02,.9)))),7.);
        base=mix(vec3(.12,.22,.3),vec3(.98,.67,.37),shine);
        alpha=.19+.28*rim*rim+.18*shine;
      }else{
        base*=.54+.59*lit;
      }
      gl_FragColor=vec4(base,alpha);
    }`
  function tower() {
    const solid=[],glass=[],ground=[]
    const up=[0,1,0],down=[0,-1,0]
    let seed=6879
    const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
    function face(corners,n,col,kind=0,uv=[0,0,1,1],ao=1){
      const data=kind===2?glass:kind===4?ground:solid
      for(const i of [0,1,2,0,2,3]){
        const factor=i<2?1:ao
        data.push(...corners[i],...n,col[0]*factor,col[1]*factor,col[2]*factor,
          uv[i===1||i===2?2:0],uv[i<2?3:1],kind)
      }
    }
    const wall=[.76,.66,.57], wood=[.67,.43,.235], metal=[.16,.14,.105], shadow=[.28,.205,.143]
    function block(x,y,z,w,h,d,col){
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h
      face([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],[0,0,1],col,0,undefined,.94)
      face([[b,y,c],[a,y,c],[a,t,c],[b,t,c]],[0,0,-1],col)
      face([[a,y,c],[a,y,e],[a,t,e],[a,t,c]],[-1,0,0],col)
      face([[b,y,e],[b,y,c],[b,t,c],[b,t,e]],[1,0,0],col)
      face([[a,t,e],[b,t,e],[b,t,c],[a,t,c]],up,col)
      face([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],down,shadow)
    }
    function tree(x,y,z,h){
      block(x,y,z,h*.048,h*.7,h*.048,shadow)
      for(let j=0;j<52;j++){
        const a=rand()*6.283,b=rand(),r=h*(.06+.29*Math.sqrt(rand()))
        const dx=Math.cos(a),dz=Math.sin(a),u=x+dx*r,v=z+dz*r
        const t=y+h*(.45+.56*b),k=h*(.08+.10*rand())
        const gold=rand()*.14+.072*b
        const col=[.118+gold,.187+gold,.05+.4*gold]
        face([[x,y+.38*h,z],[u-dz*k,t-k,v+dx*k],[u+dx*k,t+k,v+dz*k],[u+dz*k,t-k,v-dx*k]],
          [dx*.8,.6,dz*.8],col,3,undefined,1.17)
      }
    }
    face([[-390,-452,325],[390,-452,325],[390,-452,-325],[-390,-452,-325]],up,shadow,4)
    block(0,-451,0,421,5,284,shadow)
    block(0,-446,0,410,5,272,wall)
    block(0,-441,0,392,3,255,wall)
    const lines=[905,791,750,709,669,628,587,545,505,463,423,381,340,299,258,217,176,135,94,22]
    const panels=[null,[263,78],[91,63],[339,23],[85,64],[262,71],[92,62],[91,61],null,[262,51],null,[260,56],null,[94,93],null,[96,62],null,[262,105]]
    for(let i=0;i<19;i++){
      const y=467-lines[i],pitch=lines[i]-lines[i+1],h=pitch-6
      // Os vidros ficam recuados em relação às lajes e aos guarda-corpos.
      block(0,y+h,0,364,6,227,wall)
      block(0,y+h-.9,0,362,.9,225,shadow)
      if(i)block(0,y-1.4,0,362,1.4,225,[.94,.793,.59])
      for(const side of [0,1,2,3]){
        const lateral=side%2,dir=side<2?1:-1
        const span=lateral?89:161, depth=lateral?162:89
        const n=lateral?[dir,0,0]:[0,0,dir]
        const pt=(x,t,d)=>lateral?[dir*d,y+t,-dir*x]:[dir*x,y+t,dir*d]
        const panel=(a,b,bottom,top,z,col,mode,uv,ao)=>face(
          [pt(a,bottom,z),pt(b,bottom,z),pt(b,top,z),pt(a,top,z)],n,col,mode,uv,ao)
        const post=(u,bottom,z,w,h,d,col)=>block(...pt(u,bottom,z),lateral?d:w,h,lateral?w:d,col)
        const row=side&&i&&i<18?1+(i+side*5)%17:i
        const start=lateral?44+(i*37+side*19)%119:43
        const finish=lateral?start+167:373
        const uv=[start/410,(lines[row+1]+7)/941,finish/410,(lines[row]-2)/941]
        const f=side===0?1.09:side===1?.81:side===2?.91:1
        panel(-span,span,0,h,depth,[f,f,f],1,uv,.79)
        const count=lateral?6:11
        for(let j=0;j<=count;j++)post(-span+2*span*j/count,0,depth+.6,1.45,h,1.7,metal)
        if(i===0){
          if(!lateral)panel(-13,13,56,82,depth+4,[1,1,1],1,[0,0,36/512,36/1024])
          post(0,53,depth+1.7,span*2,3,3,metal)
          for(const s of [-1,1])post(s*span*.62,0,depth+9,9,h,13,wall)
          continue
        }
        const outer=depth+20,w=lateral?109:179
        panel(-w,w,0,14.6,outer,metal,2)
        post(0,14.6,outer,w*2,1.13,1.1,[.33,.289,.221])
        for(let j=-2;j<=2;j++)post(j*w/3,0,outer,.72,14.6,.8,metal)
        const slat=panels[row]
        if(slat){
          const a=(slat[0]-205)*(lateral?.53:1),size=slat[1]*(lateral?.68:1)
          for(let j=0;j<size;j+=4.65)post(a+j,0,outer+1,1.83,h,4.2,wood)
        }
        if((i+side*3)%4===0||i===18){
          const u=(i%3?-.66:.63)*span
          post(u,0,depth+12,31,6,13,shadow)
          tree(...pt(u,5,depth+12),i===18?44:22)
        }
      }
    }
    block(171,-438,103,22,883,22,wall)
    block(-171,-438,-103,22,883,22,wall)
    for(const s of [-1,1]){
      block(s*174,-438,0,14,883,43,wall)
      for(let j=-3;j<=3;j++)block(s*182,-438,j*5,2,883,2,wood)
      for(const sign of [-1,1]){
        block(s*134,-438,sign*116,88,8,26,shadow)
        for(let k=0;k<11;k++)tree(s*(104+k*6.2),-430,sign*(110+rand()*13),14+rand()*36)
      }
    }
    // Jardim elevado e pergolado na cobertura.
    block(0,445,0,334,3,194,shadow)
    block(0,448,-22,130,19,68,wall)
    block(0,467,-22,137,2,74,wood)
    block(-65,448,42,144,2,62,[.17,.365,.377])
    for(let i=0;i<29;i++)block(48+i*3.6,450,33,2.1,4,85,wood)
    for(const sign of [-1,1]){
      block(sign*142,448,0,23,7,176,shadow)
      for(let k=0;k<12;k++)tree(sign*142,451,k*14-78,9+rand()*11)
      block(0,445,sign*109,361,6,7,wall)
      block(sign*178,445,0,7,6,218,wall)
    }
    return [ground,solid,glass].map(v=>new Float32Array(v))
  }
  let current
  function create(canvas) {
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false})
    if(!gl)return null
    const program=gl.createProgram()
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const angle=gl.getUniformLocation(program,'angle')
    const buffers=tower().map(vertices=>{
      const buffer=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
      return {buffer,count:vertices.length/12}
    })
    const fields=['pos','normal','tint','uv','mode'].map(name=>gl.getAttribLocation(program,name))
    const tex=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,tex)
    const tile=document.createElement('canvas')
    tile.width=512;tile.height=1024
    const ctx=tile.getContext('2d')
    ctx.drawImage(atlas,0,0,512,1024)
    ctx.fillStyle='#1e2b28'
    ctx.fillRect(0,0,36,36)
    ctx.fillStyle='#ffe2aa'
    ctx.scale(.5,.5)
    ctx.fill(new Path2D('M3 4H69V7Q62 7 62 12V42Q62 67 33 68Q17 68 6 59Q20 64 33 63Q53 62 53 42V12Q53 8 48 8H20V26H31Q37 26 37 19H40V37H37Q37 30 31 30H20V49H32Q42 49 44 39H47L45 53H3V50Q10 50 10 45V12Q10 7 3 7Z'))
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.enable(gl.DEPTH_TEST)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    return {
      paint(p){
        if(gl.isContextLost())throw Error('Contexto perdido')
        const a=2*Math.PI*p+.096,t=-.057+.30*(1-Math.cos(2*Math.PI*p))*.5
        gl.viewport(0,0,canvas.width,canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        gl.uniform4f(angle,Math.sin(a),Math.cos(a),Math.sin(t),Math.cos(t))
        buffers.forEach(({buffer,count},i)=>{
          if(i===1)gl.disable(gl.BLEND)
          else gl.enable(gl.BLEND)
          gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
          fields.forEach((id,j)=>{
            gl.enableVertexAttribArray(id)
            gl.vertexAttribPointer(id,[3,3,3,2,1][j],gl.FLOAT,false,48,[0,12,24,36,44][j])
          })
          gl.drawArrays(gl.TRIANGLES,0,count)
        })
      },
      dispose(){
        for(const {buffer} of buffers)gl.deleteBuffer(buffer)
        gl.deleteTexture(tex)
        gl.deleteProgram(program)
      }
    }
  }
  window.orbita = (canvas,p)=>{
    if(!atlas.complete)return false
    if(!atlas.naturalWidth)throw Error('Sem textura')
    current ||= create(canvas)
    if(!current){
      const ctx=canvas.getContext('2d'),w=canvas.width
      ctx.clearRect(0,0,w,w)
      ctx.drawImage(atlas,37,22,361,883,w*.33,w*.06,w*.34,w*.84)
    }else current.paint(p)
    return true
  }
  window.orbita.dispose=()=>{current?.dispose();current=null}
})()
