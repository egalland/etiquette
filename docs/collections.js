'use strict';
// A theme is a view onto stable scene numbers, never another copy of the user's cards.
const themes=['',...new Set(book.themes)];
const allScenes=book.images.map((_,i)=>i),cats=book.groups[0],catSet=new Set(cats);
const scenesByTheme=new Map(themes.map(theme=>[theme,theme?allScenes.filter(i=>book.themes[Math.floor(i/9)]===theme):allScenes]));
const scenePool=theme=>scenesByTheme.get(theme)||allScenes;
const albumsIn=theme=>book.albums.map((_,i)=>i).filter(i=>!theme||book.themes[i]===theme);
const routeFor=theme=>theme.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ /g,'-');
function chooseScene(pool,counts,cat,old,previous,reserveCats){
 if(!pool.length)return old;
 let list=pool;
 if(cat){
   const pets=pool.filter(n=>catSet.has(n));
   // With a single cat in a collection, avoid handing every pet the same card.
   if(pets.length>1||(pets.length===1&&pets[0]!==old&&counts[pets[0]]===0))list=pets;
 }
 if(list.length>1&&old>=0&&!previous)list=list.filter(n=>n!==old);
 const least=Math.min(...list.map(v=>counts[v]));
 let possible=list.filter(s=>counts[s]===least);
 const others=possible.filter(s=>s!==old);
 if(others.length)possible=others;
 if(!cat&&reserveCats){
   const plain=possible.filter(s=>!catSet.has(s));
   if(plain.length)possible=plain
 }
 if(previous){
   const fresh=possible.filter(s=>!previous.has(s));
   if(fresh.length)possible=fresh
 }
 const id=possible[Math.floor(Math.random()*possible.length)];
 counts[id]++;return id
}
function assignPanorama(shown,album,keep){
 shown.forEach((card,j)=>{
   if(!keep||!card.pin){card.scene=album*9+j;card.pin=false}
 })
}
function assignRows(shown,theme,keep,isCat){
 const chosen=new Set();
 for(let row=0;row<3;row++){
   const strip=shown.slice(3*row,3*row+3);
   if(!strip.length)break;
   const options=albumsIn(theme).map(k=>{
     const start=k*9+row*3;
     let score=chosen.has(k)?0:5;
     strip.forEach((card,j)=>{
       const s=start+j;
       if(keep&&card.pin){if(card.scene===s)score+=100}
       else{
          if(s!==card.scene)score+=2;
          if(isCat(card)&&catSet.has(s))score+=20
       }
     });
     return {k,score,start}
   });
   const best=Math.max(...options.map(x=>x.score));
   const groups=options.filter(x=>x.score===best);
   const pick=groups[Math.floor(Math.random()*groups.length)];
   chosen.add(pick.k);
   strip.forEach((card,j)=>{
     if(!(keep&&card.pin)){card.scene=pick.start+j;card.pin=false}
   })
 }
}
