'use strict';
// Distances in tenths of a millimetre. Identical label geometry for the DOM and PDF.
const unit=72/254,slotW=900,slotH=600,pageW=2970,pageH=2100,marginX=135,marginY=150;
const onePage=9,slotAt=i=>({x:marginX+i%3*slotW,y:marginY+Math.floor(i/3)*slotH});
const cleanName=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
const mkSVG=(tag,attrs={})=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
 return el
};
const fullName=s=>Array.from(cleanName(s)).slice(0,60).join('');
const cssFace=(f,size)=>f==='F'?'italic 900 '+size+'px Affiche, Georgia, "Segoe UI", sans-serif':'700 '+size+'px Petit, DM, "Segoe UI", sans-serif';
const scratch=document.createElement('canvas').getContext('2d');
const tall=s=>/[À-ÖØ-Þ]/.test(s);
function textMetric(s,face){
  const glyphs=Array.from(s,c=>book.fonts[face][c]);
  if(glyphs.every(Boolean))return {vector:true,len:glyphs.length,adv:glyphs.reduce((sum,g)=>sum+g[2],0)};
  scratch.font=cssFace(face,100);scratch.fontKerning='none';
  return {vector:false,len:glyphs.length,adv:Math.max(.1,scratch.measureText(s).width/100)}
}
function lineFit(s,face,x,y,nominal,limit,tracking,ratio){
  const metric=textMetric(s,face),relative=metric.vector?tracking/nominal:0;
  const ems=Math.max(.08,metric.adv+(metric.len-1)*relative);
  const size=Math.min(nominal,limit/(ems*ratio)),width=Math.min(limit,ems*size);
  return {s,face,x,y,size,tracking:relative*size,width,k:width/(ems*size),vector:metric.vector}
}
function nameBreaks(s,limit){
  const width=z=>textMetric(z,'F').adv;
  if(width(s)<limit/58)return [s];
  const chars=Array.from(s);
  function divide(onlyWords){
    let best=null,score=Infinity;
    for(let i=1;i<chars.length;i++){
      if(onlyWords&&!/[- –·‐‑]/.test(chars[i-1]))continue;
      if(/^\p{M}/u.test(chars[i]))continue;
      const s1=chars.slice(0,i).join('').trim(),s2=chars.slice(i).join('').trim();
      if(!s1||!s2)continue;
      const a=width(s1),b=width(s2),v=Math.max(a,b)+Math.abs(a-b)*.03;
      if(v<score){score=v;best=[s1,s2]}
    }
    return best;
  }
  const both=divide(true);
  if(both&&Math.max(...both.map(width))<width(s)*.86)return both;
  if(width(s)>limit/25)return divide(false)||[s];
  return [s];
}
function labelLayout(drawing,name,greeting){
  const limit=book.widths[drawing];
  const lines=[],text=fullName(name),phrase=cleanName(greeting).toLocaleUpperCase('fr-FR');
  const parts=nameBreaks(text,limit);
  const [ink,accent]=book.palettes[Math.floor(drawing/3)];
  const lift=({3:7,10:12,13:8,32:18,33:5,34:4,35:5,43:9,48:6})[drawing]||0;
  const base=(parts.length===2?72:83)-lift;
  if(phrase)lines.push(lineFit(phrase,'O',108,base,30,278,6.35,.86));
  if(parts.length===1&&text){
    let target=tall(text)?94:Array.from(text).length>4?111:120;
    if(drawing===32)target=Math.min(target,95);
    const i=lineFit(text,'F',54,187-lift,target,limit,-2.6,.775);
    if(!i.vector&&i.size>89){Object.assign(i,lineFit(text,'F',54,187-lift,89,limit,-2.6,.82))}
    if(i.size<80)i.y-=Math.min(18,(80-i.size)*.46);
    if(!phrase)i.y=157;
    lines.push(i)
  }else if(parts.length===2){
    let target=parts.some(tall)?49:57;
    const each=parts.map((s,j)=>lineFit(s,'F',54,(phrase?134-lift:102)+j*61,target,limit,-1.1,.78));
    target=Math.min(...each.map(i=>i.size));
    parts.forEach((s,j)=>lines.push(lineFit(s,'F',54,each[j].y,target,limit,-1.1,.78)))
  }
  return {lines,ink,accent,star:phrase?base-10:null}
}
// Keep the paper and lettering separate from automatic darkening of UI elements.
// Only the text corner needs a canvas. In the exported PDF the type stays vector.
function paperStock(){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1;sheet.className='stock';sheet.setAttribute('aria-hidden','true');
  const ctx=sheet.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,1,1);
  return sheet
}
function lettering(layout){
  const canvas=document.createElement('canvas');
  canvas.className='letters';canvas.setAttribute('aria-hidden','true');
  const resolution=1.5;
  canvas.width=540*resolution;canvas.height=270*resolution;
  const ctx=canvas.getContext('2d');
  ctx.scale(resolution,resolution);
  if(layout.star!==null){
    ctx.strokeStyle='#'+layout.accent;ctx.lineWidth=5.3;ctx.beginPath();
    for(let n=0;n<4;n++){
      const a=(n*45+1)*Math.PI/180,dx=18*Math.cos(a),dy=18*Math.sin(a);
      ctx.moveTo(75-dx,layout.star-dy);ctx.lineTo(75+dx,layout.star+dy)
    }
    ctx.stroke()
  }
  ctx.fillStyle='#'+layout.ink;
  for(const z of layout.lines){
    ctx.save();ctx.translate(z.x,z.y);ctx.font=cssFace(z.face,z.size);ctx.fontKerning='none';
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    if(z.vector){
      ctx.scale(z.k,1);let x=0;
      for(const ch of z.s){
        ctx.fillText(ch,x,0);
        x+=book.fonts[z.face][ch][2]*z.size+z.tracking
      }
    }else{
      ctx.scale(z.width/Math.max(.1,ctx.measureText(z.s).width),1);
      ctx.fillText(z.s,0,0)
    }
    ctx.restore()
  }
  return canvas
}
function artImage(id){
  const im=new Image();im.src=book.png[Math.floor(id/3)];
  im.style.left=-(id%3)*100+'%';im.alt='';im.draggable=false;
  return im;
}
function showArt(box,id,name,greeting){
  box.replaceChildren(artImage(id),lettering(labelLayout(id,name,greeting)));
  box.dataset.scene=id
}
function cropMarks(guides){
  const svg=mkSVG('svg',{viewBox:'0 0 2970 2100','aria-hidden':'true',class:'crops'});
  const marks=[],dots=[];
  for(let n=0;n<=3;n++){
    const x=135+n*900,y=150+n*600;
    marks.push('M'+x+' 114v29M'+x+' 1957v29M99 '+y+'h29M2842 '+y+'h29');
    dots.push('M'+x+' 150v1800M135 '+y+'h2700');
  }
  svg.append(mkSVG('path',{d:marks.join(''),stroke:'#746c64','stroke-width':2.75,fill:'none'}));
  if(guides){
    for(const [color,phase] of [['#fff',0],['#455156',9]])svg.append(mkSVG('path',{d:dots.join(''),stroke:color,'stroke-width':2.25,'stroke-dasharray':'9 9','stroke-dashoffset':phase,fill:'none'}))
  }
  return svg
}
function pdfColor(hex){return [0,2,4].map(pos=>parseInt(hex.slice(pos,pos+2),16)/255)}
function pdfGuides(page){
  const p=PDFLib;
  function dotted(x,y,w,h){
    for(const [color,phase] of [[.98,0],[.27,2.1]]){
      page.drawLine({start:{x:x*unit,y:(2100-y)*unit},end:{x:(x+w)*unit,y:(2100-y-h)*unit},
        color:p.grayscale(color),thickness:.35,dashArray:[2.1,2.1],dashPhase:phase})
    }
  }
  for(let n=0;n<=3;n++){dotted(135+n*900,150,0,1800);dotted(135,150+n*600,2700,0)}
}
function glyphRun(z){
  const runs=[];
  for(const c of z.s){
    const [key,code]=book.fonts[z.face][c];
    if(!runs.length||runs.at(-1).key!==key)runs.push({key,chars:''});
    runs.at(-1).chars+=code;
  }
  return runs
}
async function pdfText(doc,page,layout,x,y,cache){
  const p=PDFLib;
  if(layout.star!==null){
    for(let i=0;i<4;i++){
      const a=Math.PI*(i*45+1)/180,dx=Math.cos(a)*18,dy=Math.sin(a)*18;
      page.drawLine({start:{x:(x+75-dx)*unit,y:(2100-y-layout.star+dy)*unit},
        end:{x:(x+75+dx)*unit,y:(2100-y-layout.star-dy)*unit},thickness:5.3*unit,color:p.rgb(...pdfColor(layout.accent))})
    }
  }
  for(const z of layout.lines){
    if(z.vector){
      const ops=[p.pushGraphicsState(),p.beginText(),p.setFillingRgbColor(...pdfColor(layout.ink)),
        p.setTextMatrix(z.k,0,0,1,(x+z.x)*unit,(2100-y-z.y)*unit),p.setCharacterSpacing(z.tracking*unit)];
      for(const chunk of glyphRun(z))ops.push(p.setFontAndSize(p.PDFName.of(chunk.key),z.size*unit),p.showText(p.PDFHexString.of(chunk.chars)));
      page.pushOperators(...ops,p.endText(),p.popGraphicsState())
    }else{
      // The bundled faces cover Latin names. Other scripts use the browser's own shaping and fonts.
      const key=JSON.stringify([z,layout.ink]);
      if(!cache.has(key)){
        const k=3,can=document.createElement('canvas');
        can.width=Math.ceil((z.width+46)*k);can.height=Math.ceil((z.size*1.82+20)*k);
        const ctx=can.getContext('2d');ctx.scale(k,k);ctx.font=cssFace(z.face,z.size);ctx.fontKerning='none';
        ctx.fillStyle='#'+layout.ink;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.translate(22,z.size*1.22+4);
        ctx.scale(z.width/Math.max(.1,ctx.measureText(z.s).width),1);
        ctx.fillText(z.s,0,0);const im=await doc.embedPng(can.toDataURL('image/png'));
        cache.set(key,{im,w:can.width/k,h:can.height/k})
      }
      const {im,w,h}=cache.get(key);
      page.drawImage(im,{x:(x+z.x-22)*unit,y:(2100-y-z.y+z.size*1.22+4-h)*unit,width:w*unit,height:h*unit})
    }
  }
}
let archive;
async function matrices(){
  if(!archive){
    const res=await fetch('assets/illustrations.pdf?v=6');
    if(!res.ok)throw new Error('Impossible de charger les illustrations pour le PDF.');
    archive=await res.arrayBuffer()
  }
  return archive
}
async function makePlanPDF(cards,greeting,guides,onPage){
  const p=PDFLib,doc=await p.PDFDocument.create(),src=await p.PDFDocument.load(await matrices());
  doc.setTitle('La Grande Traversée · Étiquettes cadeaux');doc.setLanguage('fr-FR');
  doc.setCreator('La Grande Traversée');doc.setSubject('Étiquettes 9 × 6 cm sur papier A4');
  const prefs=doc.catalog.getOrCreateViewerPreferences();
  prefs.setPrintScaling(p.PrintScaling.None);prefs.setDuplex(p.Duplex.Simplex);
  const bands=[...new Set(cards.map(t=>Math.floor(t.scene/3)))];
  const [trim,...stamps]=await doc.embedPages([src.getPage(0),...bands.map(i=>src.getPage(1+i))]);
  await trim.embed();
  const fonts=doc.context.lookup(trim.ref).dict.lookup(p.PDFName.of('Resources')).lookup(p.PDFName.of('Font'));
  const cache=new Map();
  for(let n=0;n<cards.length;n+=9){
    const subset=cards.slice(n,n+9);
    const page=doc.addPage([pageW*unit,pageH*unit]);
    page.drawPage(trim,{x:0,y:0,width:pageW*unit,height:pageH*unit});
    for(const [key,f] of fonts.entries())page.node.setFontDictionary(key,f);
    for(let j=0;j<subset.length;){
      const card=subset[j],{x,y}=slotAt(j),rowId=Math.floor(card.scene/3);
      let count=1;
      while(j+count<subset.length&&(j+count)%3!==0&&card.scene%3+count<3&&subset[j+count].scene===card.scene+count)count++;
      page.pushOperators(p.pushGraphicsState(),p.rectangle(x*unit,(2100-y-600)*unit,900*count*unit,600*unit),p.clip(),p.endPath());
      page.drawPage(stamps[bands.indexOf(rowId)],{x:(x-900*(card.scene%3))*unit,y:(2100-y-600)*unit,width:2700*unit,height:600*unit});
      page.pushOperators(p.popGraphicsState());j+=count
    }
    for(let j=0;j<subset.length;j++){
      const {scene,name}=subset[j],{x,y}=slotAt(j);
      await pdfText(doc,page,labelLayout(scene,name,greeting),x,y,cache)
    }
    if(guides)pdfGuides(page);
    if(onPage&&n%36===0){onPage(n/9+1);await new Promise(r=>requestAnimationFrame(r))}
  }
  return await doc.save({useObjectStreams:false});
}
