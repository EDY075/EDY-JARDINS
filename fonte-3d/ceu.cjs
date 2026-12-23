// Calcula a oclusão do céu nas coordenadas originais, sem regravar fotografias.
// Execute com Node e sharp disponíveis para atualizar os dados da galeria.
const path=require('node:path'),fs=require('node:fs'),sharp=require('sharp')
const regions={"balcony":[1080,0,592,478],"pool":[580,0,1092,540],"master":[840,115,610,306],"panorama":[900,0,772,435],"living":[0,160,460,265],"cobertura":[70,0,400,445],"kitchen":[0,90,290,290],"suite":[1310,0,362,365]}
const clamp=x=>Math.min(1,Math.max(x,0))
const smooth=(v,a,b)=>clamp((v-a)/(b-a))
const boundary=(x,profile)=>{
  let y=profile[0]
  for(let i=1;i<profile.length;i+=2){
    if(x<profile[i])break
    y=profile[i+1]
  }
  return y
}
function coverage(name,x,y,r,g,b){
  switch(name){
    case 'balcony':{
      if(x<14||y<295-x*.52||y>406)return 0
      const roof=boundary(x,[395,29,388,57,399,92,391,119,399,138,397,167,405,193,388,202,382,219,386,242,401,274,394,290,401,313,382,325,376,336,382,349,402,379,395,393,402,447,391,466,403,486,395,495,392,505,400,549,408])
      if(y>=roof)return 0
      if(y>281&&x>502){
        if(x<505+Math.pow(y-364,2)*.00075&&y<394)return 1
        if(x<530+Math.pow(y-364,2)*.0008)return 0
      }
      return y<285?smooth(g,126,193)*smooth(b,70,147):smooth(r,193,226)*smooth(g,130,174)
    }
    case 'pool':{
      if(x<13||y>478||y<Math.min(x<296?333:314,657-.873*x)||x>=296&&x<328)return 0
      if(x>=380&&x<487&&y<=436&&y>322&&b>75&&Math.min(r,g)>85)return 1
      if(x<487)return y<455?smooth(b,40,100)*smooth(b-g,-45,-2):0
      const roof=boundary(x,[436,493,418,512,414,545,423,565,439,584,460,613,467,682,457,704,450,715,445,739,430,764,455,816,468,891,453,906,448,931,452,941,470,976,462,986,456,998,463,1020,470,1036,459,1058,469])
      if(y>=roof)return 0
      if(y>388&&Math.abs(x-801)<1+(y-388)*.08)return smooth(r,119,199)
      return y>400?smooth(r,131,186):1
    }
    case 'master':{
      if(x<23||x>=576||y<62-x*.043||y>266||x>=151&&x<163||x>=464&&x<473)return 0
      if(y>159&&Math.abs(x-321)<1+(y-159)*.035)return smooth(r,150,226)
      const roof=boundary(x,[244,46,264,61,206,85,201,103,214,128,260,136,247,149,264,208,248,226,260,244,256,272,228,294,262,310,234,338,258,406,245,424,257,443,251,452,264,484,252,512,254,533,244,559,254,566,239])
      return y<roof?smooth(r,184,220):0
    }
    case 'panorama':{
      if(x<44||x>=750||y>=399)return 0
      if(x<315)return x<135&&y>293?smooth(r,196,227):0
      if(x>=328&&x<346||x>=475&&x<502||y<359-.445*x)return 0
      if(y>332&&(Math.abs(x-659)<1+(y-332)*.06||Math.abs(x-581)<1+(y-332)*.045))return smooth(r,181,245)
      return y<370?1:smooth(r,209,237)
    }
    case 'living':{
      if(x>446||y<13+x*.306||y>201)return 0
      return smooth(r,188,225)*smooth(g,177,206)
    }
    case 'cobertura':{
      if(x<32||y>=390||x>=383)return 0
      if(y>310&&y>=boundary(x,[362,178,386,202,380,225,366,243,362,260,384,300,390,331,368]))return 0
      return smooth(b-r,27,63)*smooth(b,91,142)
    }
    case 'kitchen':return x<63&&y>77+x*.248&&y<156?smooth(g,197,226):0
    case 'suite':return x>=24&&x<339&&y>106-x*.49&&y<215?smooth(b,194,230)*smooth(g,184,221):0
  }
}
async function build(){
  const masks={}
  for(const [name,box] of Object.entries(regions)){
    const [left,top,width,height]=box
    const data=await sharp(path.join(__dirname,'../assets',name+'.webp')).extract({left,top,width,height}).removeAlpha().raw().toBuffer()
    const alpha=Buffer.alloc(width*height),lum=Buffer.alloc(width*height)
    for(let i=0;i<alpha.length;i++){
      const x=i%width,y=Math.floor(i/width),r=data[3*i],g=data[3*i+1],b=data[3*i+2]
      alpha[i]=Math.round(255*coverage(name,x,y,r,g,b))
      lum[i]=Math.round(.33*r+.52*g+.15*b)
    }
    const blur=(bytes,sigma)=>sharp(bytes,{raw:{width,height,channels:1}}).greyscale().blur(sigma).raw().toBuffer()
    const soft=await blur(alpha,.64)
    const weighted=Buffer.from(lum.map((l,i)=>l*alpha[i]/255))
    const avg=await blur(weighted,11),weight=await blur(alpha,11)
    const field=Buffer.alloc(width*height*4)
    for(let i=0;i<alpha.length;i++){
      const x=i%width,y=Math.floor(i/width)
      const removeSun=name==='balcony'?smooth(Math.hypot(x-491,y-372),65,127):1
      const depth=soft[i]/255
      const detail=(lum[i]-255*avg[i]/Math.max(1,weight[i]))*depth*removeSun
      const cloud=Math.round(16+Math.max(-13,Math.min(13,detail*.46)))*8
      field[4*i]=field[4*i+1]=field[4*i+2]=depth?cloud:0
      field[4*i+3]=Math.round(depth*15)*17
    }
    const png=await sharp(field,{raw:{width,height,channels:4}}).png({palette:true,colours:128,dither:0}).toBuffer()
    masks[name]=[box,png.toString('base64')]
  }
  fs.writeFileSync(path.join(__dirname,'../mascaras-ceu.js'),'window.EDYSkyMasks='+JSON.stringify(masks)+'\n')
}
build().catch(e=>{console.error(e);process.exitCode=1})
