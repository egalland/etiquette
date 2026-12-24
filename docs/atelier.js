'use strict';
const $=id=>document.getElementById(id);
const $$=sel=>Array.from(document.querySelectorAll(sel));
const symbols={
  undo:'<path d="M9 5 3 11l6 6M4 11h10c5 0 7 3 7 8"/>',
  redo:'<path d="m15 5 6 6-6 6M20 11H10c-5 0-7 3-7 8"/>',
  reset:'<path d="M3 3v6h6M3 9a9 9 0 1 1 0 6"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.3 2.7Q12 12.4 12 14m0 3h.01"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
  x:'<path d="m5 5 14 14m0-14L5 19"/>',
  paw:'<ellipse cx="8.6" cy="5.6" rx="2.53" ry="3.85" transform="rotate(-12 8.6 5.6)"/><ellipse cx="15.6" cy="5.6" rx="2.53" ry="3.85" transform="rotate(13 15.6 5.6)"/><ellipse cx="3.8" cy="11.1" rx="2.27" ry="3.23" transform="rotate(-29 3.8 11.1)"/><ellipse cx="20.2" cy="11.1" rx="2.27" ry="3.23" transform="rotate(29 20.2 11.1)"/><path d="M4 18.5c0-2.1 2.2-3.1 3.7-5.3 1.4-2 2.7-2.8 4.3-2.8s2.9.8 4.3 2.8c1.5 2.2 3.7 3.2 3.7 5.3 0 3.2-2 4.2-5.1 3.2a9.9 9.9 0 0 0-5.8 0C6 22.7 4 21.7 4 18.5Z"/>',
  spark:'<path stroke-width="2.6" d="M12 1v22M1 12h22M4 4l16 16M20 4 4 20"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  printer:'<path d="M6 17H2V7h20v10h-4M7 7V2h10v5M6 13h12v9H6zm11-3h1"/>',
  mount:'<path d="m2 19 8-15 5 9 3-5 5 11H2Zm5-9 3 2 3-2m2 3 2 4"/><circle cx="18" cy="4" r="1.5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  shuffle:'<path d="M2 5h3c6 0 8 14 14 14h3m-3-3 3 3-3 3M2 19h3c2 0 4-2 5-4m4-6c2-3 3-4 5-4h3m-3-3 3 3-3 3"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-10 12 12)"/><path d="M7.4 8.7h.15M15.2 7.3h.15M12 12h.15M8.8 16.7H9M16.6 15.3h.15" stroke-width="2.7"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',chevron:'<path d="m5 9 7 7 7-7"/>',
  pin:'<path d="m15 2 7 7-2 1-3 1-3 5-1 4-9-9 4-1 5-3 1-3 1-2ZM8 16l-6 6"/>',
  unpin:'<path d="m15 2 7 7-2 1-3 1-1 2M8 10l-4 1 9 9 1-4M8 16l-6 6M2 2l20 20M11 8l2-1 2-5"/>',
  pointer:'<path d="m4 3 16 9-7 1 5 6-3 2-5-6-4 6Z"/>',
  edit:'<path d="m4 15 13-13 5 5L9 20l-7 2 2-7Zm11-10 5 5M3 15l6 6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
const ic=name=>'<svg class="i" aria-hidden="true" viewBox="0 0 24 24">'+symbols[name]+'</svg>';
$$('i[data-i]').forEach(i=>i.innerHTML=ic(i.dataset.i));
const make=(tag,cls,label)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label!==undefined)el.textContent=label;return el};
function iconButton(icon,label,css,fn){
 const b=make('button','iconBtn '+(css||''));b.type='button';b.innerHTML=ic(icon);b.title=label;b.setAttribute('aria-label',label);
 b.addEventListener('click',fn);return b
}
const original=['Camille','Inès','Gabin','Zoé','Arthur','Moka','Pixel'];
const defaultOrder=[0,1,2,3,4,0,5,2,6];
function initial(){
  return {theme:'',people:original.map((name,i)=>({name,cat:i>=5,id:i+1})),cards:defaultOrder.map((p,i)=>({pid:p+1,scene:i,pin:false})),greeting:'Joyeux Noël',guides:false,page:0}
}
const storageKey='etiquette.grandeTraversee.v1';
let canSave=true;
function readState(){
 try{
   const obj=JSON.parse(localStorage.getItem(storageKey)||'null');
   if(!obj||!Array.isArray(obj.people)||!Array.isArray(obj.cards))return initial();
   const ids=new Set(obj.people.map(p=>p.id));
   if(ids.size!==obj.people.length||obj.people.some(p=>!Number.isSafeInteger(p.id)||!p.name||typeof p.name!=='string'))return initial();
   if(obj.cards.some(t=>!ids.has(t.pid)||!Number.isInteger(t.scene)||!allScenes.includes(t.scene)))return initial();
   if(typeof obj.greeting!=='string'||!Number.isInteger(obj.page))return initial();
   if(!themes.includes(obj.theme))obj.theme='';
   return obj
 }catch(e){canSave=false;return initial()}
}
let state=readState(),busy=false,toastTimer,latestURL=null,activeRevision=0;
const past=[],future=[];
const rules=()=>state.cards.length>0&&state.people.every(p=>!!fullName(p.name));
const countOf=person=>state.cards.reduce((s,t)=>s+(t.pid===person.id),0);
const personOf=t=>state.people.find(p=>p.id===t.pid);
const firstOfPage=()=>state.page*onePage;
const pages=()=>Math.ceil(state.cards.length/onePage);
const visible=()=>state.cards.slice(firstOfPage(),firstOfPage()+onePage);
const compose=()=>state.cards.map(t=>({...t,name:personOf(t).name}));
const currentPage=()=>Math.max(0,Math.min(pages()-1,state.page));
function toast(message){
 clearTimeout(toastTimer);
 $('toast').textContent=message;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,2600);
}
let offlineReady=false;
function updateStorageNote(){
 const saved=canSave?'Enregistré dans ce navigateur':'Enregistrement local indisponible';
 $('saveStatus').textContent=saved+(offlineReady?' · Disponible hors ligne':'')
}
function storeState(){
 if(canSave&&state.people.every(p=>!!cleanName(p.name))){
   try{localStorage.setItem(storageKey,JSON.stringify(state))}
   catch(e){canSave=false}
 }
 updateStorageNote()
}
function snapshot(){return JSON.stringify(state)}
function record(s){
 if(past.at(-1)!==s)past.push(s);
 if(past.length>60)past.shift();
 future.length=0;
}
function invalidate(){
 activeRevision++;
 if(latestURL){URL.revokeObjectURL(latestURL);latestURL=null}
 $('status').replaceChildren()
}
function mutate(fn,mode='all'){
 const before=snapshot();fn();state.page=currentPage();
 if(snapshot()!==before){record(before);invalidate()}
 render(mode);storeState()
}
function historyJump(src,dst){
 if(!src.length)return;
 dst.push(snapshot());state=JSON.parse(src.pop());invalidate();render();storeState()
}
$('undo').onclick=()=>historyJump(past,future);
$('redo').onclick=()=>historyJump(future,past);
window.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo').click()}
});
function coerceCount(n){return Math.max(1,Math.min(99,Math.trunc(Number(n))||1))}
function usedCounts(except){
 const counts=allScenes.map(()=>0);
 for(const t of state.cards)if(t!==except)counts[t.scene]++;
 return counts
}
function draw(counts,cat,old=-1,previous=null,pool=scenePool(state.theme)){
 return chooseScene(pool,counts,cat,old,previous,state.people.some(p=>p.cat))
}
function shuffleAll(){
 const list=state.cards.filter(t=>!t.pin);
 if(!list.length){toast('Tous les dessins sont épinglés. Libère une épingle pour mélanger.');return}
 mutate(()=>{
   const counts=allScenes.map(()=>0);
   state.cards.filter(t=>t.pin).forEach(t=>counts[t.scene]++);
   const previous=new Set(list.map(t=>t.scene)),before=new Map(list.map(t=>[t,t.scene]));
   const catsOnly=new Set(state.people.filter(p=>p.cat).map(p=>p.id));
   list.sort((a,b)=>Number(catsOnly.has(b.pid))-Number(catsOnly.has(a.pid)));
   for(const t of list)t.scene=draw(counts,catsOnly.has(t.pid),t.scene,previous);
   // A nearly exhausted selection can leave the last item unchanged. Swap without breaking the cat constraint.
   for(const t of list){
     if(t.scene!==before.get(t))continue;
     const other=list.find(v=>catsOnly.has(v.pid)===catsOnly.has(t.pid)&&v.scene!==t.scene&&before.get(v)!==t.scene);
     if(other)[t.scene,other.scene]=[other.scene,t.scene];
     else {counts[t.scene]--;t.scene=draw(counts,catsOnly.has(t.pid),t.scene)}
   }
 },'sheet');
 const kept=state.cards.length-list.length;
 if(kept)toast(kept+(kept===1?' illustration conservée.':' illustrations conservées.'))
}
$('random').onclick=shuffleAll;
function rollOne(i){
 const t=state.cards[i];
 mutate(()=>{t.scene=draw(usedCounts(t),personOf(t).cat,t.scene);t.pin=false},'sheet');flash(i)
}
function togglePin(i){mutate(()=>{state.cards[i].pin=!state.cards[i].pin},'sheet')}
$('unpin').onclick=()=>mutate(()=>state.cards.forEach(t=>t.pin=false),'sheet');
function flash(num){
 const e=$('slot'+num);
 if(e){e.classList.remove('arrived');void e.offsetWidth;e.classList.add('arrived')}
}
function activateCard(index){
 if(index<0)return;
 const page=Math.floor(index/9);
 if(state.page!==page){state.page=page;render('sheet');storeState()}
 flash(index)
}
function addCards(person,n,counts=usedCounts()){
 for(let j=0;j<n;j++)state.cards.push({pid:person.id,scene:draw(counts,person.cat),pin:false})
}
function adjust(person,count){
 const diff=coerceCount(count)-countOf(person);
 if(!diff)return;
 mutate(()=>{
   if(diff>0){
     addCards(person,diff);state.page=Math.floor((state.cards.length-1)/9)
   }else{
     let n=-diff;
     for(const pinned of [false,true])for(let i=state.cards.length-1;i>=0&&n;i--){
       const t=state.cards[i];
       if(t.pid===person.id&&t.pin===pinned){state.cards.splice(i,1);n--}
     }
   }
 },'counts');
 if(diff>0)flash(state.cards.length-1)
}
function removePerson(person){
 mutate(()=>{
   state.people=state.people.filter(p=>p!==person);
   state.cards=state.cards.filter(t=>t.pid!==person.id)
 });
 toast('Prénom retiré. Tu peux annuler en haut de la page.')
}
function addNames(raw,replace=false){
 const parts=raw.split(/[,;\n\r\t]+/).map(s=>cleanName(s)).filter(Boolean);
 if(!parts.length)return false;
 const clipped=parts.some(s=>Array.from(s).length>60);
 if(clipped){toast('Un prénom dépasse 60 caractères. Raccourcis-le avant de l’ajouter.');return false}
 const catNames=new Set(state.people.filter(p=>p.cat).map(p=>p.name));
 let overflow=false,added=0;
 mutate(()=>{
   if(replace){state.people=[];state.cards=[];state.page=0}
   const counts=usedCounts();
   let nr=state.people.reduce((a,p)=>Math.max(a,p.id),0)+1;
   for(const name of parts){
     let who=state.people.find(person=>person.name===name);
     if(!who){who={name,cat:catNames.has(name),id:nr++};state.people.push(who)}
     if(countOf(who)<99){addCards(who,1,counts);added++}else overflow=true
   }
   if(!replace)state.page=Math.floor((state.cards.length-1)/9)
 });
 $('names').scrollTop=replace?0:$('names').scrollHeight;
 if(overflow)toast('Maximum de 99 exemplaires par prénom.');
 else if(added>1)toast(added+' étiquettes ajoutées.');
 if(added&&!replace)flash(state.cards.length-1);
 return true
}
$('addForm').onsubmit=e=>{
 e.preventDefault();
 const f=$('newName');
 if(addNames(f.value)){f.value='';f.focus({preventScroll:true})}else f.focus()
};
$('newName').addEventListener('paste',e=>{
 const text=e.clipboardData?.getData('text')||'';
 if(/[\r\n]/.test(text)){
   e.preventDefault();openBulk(text)
 }
});
$('single').onclick=()=>{
 mutate(()=>{
   const choose=new Map();
   for(const t of state.cards)if(!choose.has(t.pid)||t.pin&&!choose.get(t.pid).pin)choose.set(t.pid,t);
   state.cards=state.cards.filter(t=>choose.get(t.pid)===t);state.page=0
 })
};
function emptyList(){
 state.people=[];state.cards=[];state.page=0
}
function paintPeople(){
 const box=$('names'),old=box.scrollTop;
 box.replaceChildren();
 state.people.forEach((who,i)=>{
   const row=make('div','nameRow');row.id='row'+who.id;
   const paw=iconButton('paw','Privilégier les chats','paw',()=>{
     mutate(()=>{who.cat=!who.cat},'counts');
     toast(who.cat?'Les prochains tirages de '+who.name+' privilégieront les chats disponibles.':'Tous les dessins sont disponibles pour '+who.name+'.')
   });
   paw.id='paw'+who.id;
   const name=make('input','personName');name.type='text';name.value=who.name;name.maxLength=60;
   name.id='name'+who.id;name.autocomplete='off';name.spellcheck=false;name.placeholder='Prénom';
   name.setAttribute('aria-label','Prénom '+(i+1));name.title='Modifier le prénom';
   let previous,remember=false;
   name.onfocus=()=>{
     previous=who.name;remember=false;
     const delta=visible().findIndex(t=>t.pid===who.id);
     activateCard(delta<0?state.cards.findIndex(t=>t.pid===who.id):firstOfPage()+delta)
   };
   name.oninput=()=>{
     const next=fullName(name.value);
     name.classList.toggle('invalid',!next);
     if(!next){return}
     if(!remember){record(snapshot());remember=true}
     who.name=next;invalidate();
     updateLettering(who.id);updateCounts();storeState()
   };
   name.onkeydown=e=>{
     if(e.isComposing)return;
     if(e.key==='Escape'){name.value=previous;name.dispatchEvent(new Event('input'));name.blur()}
     if(e.key==='Enter'){e.preventDefault();name.blur();$('newName').focus({preventScroll:true})}
   };
   name.onblur=()=>{name.value=who.name;name.classList.remove('invalid');storeState()};
   const count=make('div','qty'),minus=iconButton('minus','Retirer un exemplaire','minus',()=>adjust(who,countOf(who)-1));
   const num=make('input','copies');num.type='number';num.inputMode='numeric';num.id='copies'+who.id;num.min='1';num.max='99';
   num.onfocus=()=>num.select();
   // A partial number should not discard existing illustrations when editing e.g. 12 to 15.
   num.oninput=()=>{if(+num.value>countOf(who)&&Number.isInteger(+num.value)&&+num.value<100)adjust(who,+num.value)};
   num.onchange=()=>{if(num.value!=='')adjust(who,+num.value);num.value=countOf(who)};
   num.onblur=()=>{num.value=countOf(who)};
   num.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();num.blur()}};
   const plus=iconButton('plus','Ajouter un exemplaire','plus',()=>adjust(who,countOf(who)+1));
   const remove=iconButton('x','Supprimer','remove',()=>removePerson(who));
   count.append(minus,num,plus);row.append(paw,name,count,remove);box.append(row)
 });
 if(!state.people.length)box.append(make('p','noPeople','Ajoute un prénom ou colle une liste pour commencer.'));
 box.scrollTop=old;
}
function updateCounts(){
 const qty=new Map();
 for(const t of state.cards)qty.set(t.pid,(qty.get(t.pid)||0)+1);
 for(const p of state.people){
   const n=qty.get(p.id),r=$('row'+p.id),name=p.name;
   const paw=r.querySelector('.paw'),minus=r.querySelector('.minus'),plus=r.querySelector('.plus'),remove=r.querySelector('.remove');
   paw.setAttribute('aria-pressed',String(p.cat));
   paw.title=(p.cat?'Désactiver':'Activer')+' le tirage de chats pour '+name;
   paw.setAttribute('aria-label',paw.title);
   minus.disabled=n<=1;plus.disabled=n>=99;
   remove.title='Retirer '+name;
   remove.setAttribute('aria-label',remove.title);
   minus.setAttribute('aria-label','Un exemplaire de moins pour '+name);
   plus.setAttribute('aria-label','Un exemplaire de plus pour '+name);
   const f=$('copies'+p.id);if(document.activeElement!==f)f.value=n;
   f.setAttribute('aria-label','Quantité pour '+name)
 }
 const n=state.cards.length;
 $('single').disabled=n===state.people.length;
 $('total').textContent=n+(n>1?' étiquettes':' étiquette');
 $('sheets').textContent=pages()+(pages()>1?' feuilles A4':' feuille A4');
 $('download').disabled=$('phoneDownload').disabled=!rules()||busy;
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('greeting').value=document.activeElement===$('greeting')?$('greeting').value:state.greeting;
 $('clearGreeting').hidden=state.greeting==='';
 $('guides').checked=state.guides
}
let focusCard=0;
function albumNow(){
 const shown=visible();
 if(!shown.length)return -1;
 const start=shown[0].scene;
 return start%9===0&&shown.every((t,j)=>t.scene===start+j)?start/9:-1
}
function artTitle(t){
 return personOf(t).name+' · '+book.images[t.scene]+(t.pin?' · épinglé':'')+' · Choisir une illustration'
}
function paintSheet(){
 const shown=visible(),album=albumNow(),n=pages(),pins=state.cards.filter(t=>t.pin).length;
 $('albumName').textContent=album<0?'Panoramas':book.albums[album];
 $('albums').title='Choisir un panorama pour cette page';
 $('random').title='Mélanger les illustrations libres de toutes les pages'+(state.theme?' · '+state.theme:'');
 $('gallery').querySelector('b').textContent=scenePool(state.theme).length;
 $('gallery').title=state.theme?'Parcourir les illustrations · '+state.theme:'Parcourir les illustrations';
 $('gallery').setAttribute('aria-label',$('gallery').title);
 $('catNote').textContent=!state.people.some(p=>p.cat)?'Active la patte pour privilégier les chats.':state.theme&&!scenePool(state.theme).some(i=>catSet.has(i))?'Aucun chat dans ce thème · tirage parmi ses dessins':'Patte activée · priorité aux chats disponibles';
 $$('#themes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===state.theme)));
 $('page').textContent='Page '+(n?state.page+1:0)+' sur '+n;
 $('pager').hidden=!n;
 $('prev').disabled=!state.page;
 $('next').disabled=state.page>=n-1;
 $('random').disabled=$('gallery').disabled=$('albums').disabled=!shown.length;
 $('unpin').hidden=!pins;
 $('unpin').querySelector('span').textContent='Tout désépingler ('+pins+')';
 if(focusCard<firstOfPage()||focusCard>=firstOfPage()+shown.length)focusCard=firstOfPage();
 const root=$('paper');
 if(!shown.length){
   const b=make('div','empty');
   b.innerHTML=ic('mount');
   const start=make('button','paperBtn','Ajouter un prénom');start.onclick=()=>$('newName').focus();
   b.append(make('h3','','À qui offrir un cadeau ?'),start);
   root.replaceChildren(b);return
 }
 const board=make('div','board');
 shown.forEach((card,j)=>{
   const idx=firstOfPage()+j,cell=make('div','cell'),art=make('button','art'),tools=make('div','cellTools');
   cell.id='slot'+idx;
   showArt(art,card.scene,personOf(card).name,state.greeting);
   art.title=artTitle(card);art.setAttribute('aria-label',art.title);
   art.onclick=()=>openGallery(idx);
   const roll=iconButton('dice',card.pin?'Changer ce dessin et retirer l’épingle':'Tirer un autre dessin','die',()=>rollOne(idx));
   const pin=iconButton('pin',card.pin?'Désépingler ce dessin':'Épingler pour conserver ce dessin','pin',()=>togglePin(idx));
   pin.setAttribute('aria-pressed',String(card.pin));
   tools.append(roll,pin);
   cell.append(art,tools);board.append(cell)
 });
 root.replaceChildren(paperStock(),board,cropMarks(state.guides))
}
function updateLettering(who){
 visible().forEach((t,j)=>{
   if(who!==undefined&&t.pid!==who)return;
   const cell=$('slot'+(firstOfPage()+j)),image=cell.querySelector('.art');
   image.querySelector('.letters').replaceWith(lettering(labelLayout(t.scene,personOf(t).name,state.greeting)));
   image.title=artTitle(t);image.setAttribute('aria-label',image.title)
 })
}
function render(mode='all'){
 if(mode==='all')paintPeople();
 updateCounts();paintSheet()
}
function gotoPage(n){
 state.page=n;state.page=currentPage();render('sheet');storeState();
}
$('prev').onclick=()=>gotoPage(state.page-1);
$('next').onclick=()=>gotoPage(state.page+1);
$('guides').onchange=e=>mutate(()=>state.guides=e.target.checked,'sheet');
let phraseEdit=false,phraseStart='';
$('greeting').onfocus=()=>{phraseEdit=false;phraseStart=state.greeting};
$('greeting').oninput=e=>{
 const value=cleanName(e.target.value);
 if(state.greeting===value)return;
 if(!phraseEdit)record(snapshot());
 phraseEdit=true;state.greeting=value;
 invalidate();updateLettering();updateCounts();storeState()
};
$('greeting').onblur=e=>e.target.value=state.greeting;
$('greeting').onkeydown=e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){e.target.value=phraseStart;e.target.dispatchEvent(new Event('input'))}
 if(e.key==='Enter'||e.key==='Escape')e.target.blur()
};
$('clearGreeting').onclick=()=>{mutate(()=>state.greeting='','sheet');$('greeting').focus({preventScroll:true})};
const show=id=>{$(id).showModal();$(id).scrollTop=0};
$$('button[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>{
 let outside=false;
 function isOutside(e){const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)}
 d.onpointerdown=e=>{outside=isOutside(e)};
 d.onclick=e=>{if(outside&&isOutside(e))d.close();outside=false}
});
function confirmAction(title,text,label,fn){
 $('confirmTitle').textContent=title;
 $('confirmText').textContent=text;
 $('confirmYes').textContent=label;
 $('confirmYes').onclick=()=>{$('confirmDialog').close();fn()};
 show('confirmDialog')
}
$('reset').onclick=()=>confirmAction('Revenir au départ ?','Les sept prénoms de départ et le panorama des Alpes remplaceront ta composition. Tu pourras annuler cette action.','Réinitialiser',()=>{
  mutate(()=>{state=initial()});$('names').scrollTop=0;$('newName').value=''
});
$('help').onclick=()=>show('helpDialog');
function openBulk(text=''){
 $('pasted').value=text;$('pasted').setCustomValidity('');$('replace').checked=false;
 $('confirmBulk').textContent='Ajouter';$('clearAll').disabled=!state.people.length;
 show('bulkDialog');$('pasted').focus()
}
$('bulk').onclick=()=>openBulk();
$('replace').onchange=e=>$('confirmBulk').textContent=e.target.checked?'Remplacer':'Ajouter';
$('pasted').oninput=e=>e.target.setCustomValidity('');
$('bulkForm').onsubmit=e=>{
 e.preventDefault();
 const f=$('pasted'),names=f.value.split(/[,;\n\r\t]+/).map(s=>cleanName(s)).filter(Boolean);
 if(!names.length||names.some(s=>Array.from(s).length>60)){
   f.setCustomValidity(names.length?'Limite chaque prénom à 60 caractères.':'Ajoute au moins un prénom.');
   f.reportValidity();return
 }
 if(addNames(f.value,$('replace').checked)){
   $('bulkDialog').close();
   $('newName').value=''
 }
};
$('clearAll').onclick=()=>{
 confirmAction('Vider la liste ?','Les prénoms et les étiquettes seront retirés. Tu pourras annuler et retrouver ta planche.','Vider la liste',()=>{
   $('bulkDialog').close();mutate(emptyList);$('newName').focus()
 })
};
let modalTheme='';
const themeTitle=t=>t||'Tous';
function themeButtons(container,onSelect){
 for(const theme of themes){
   const el=make('button','theme',themeTitle(theme));
   el.type='button';el.dataset.theme=theme;
   el.title=theme?theme+' · '+scenePool(theme).length+' illustrations':'Les '+allScenes.length+' illustrations';
   el.onclick=()=>onSelect(theme);
   container.append(el)
 }
}
function selectTheme(theme){
 if(theme===state.theme)return;
 const page=visible(),album=albumNow();
 mutate(()=>{
   state.theme=theme;
   if(theme&&book.themes[album]!==theme)assignPanorama(page,albumsIn(theme)[0],true)
 },'sheet');
 if(theme&&page.some(t=>t.pin))toast('Les dessins épinglés ont été conservés.');
 else if(!theme)toast('Tous les dessins sont disponibles pour les tirages.')
}
themeButtons($('themes'),selectTheme);
function paintAlbums(theme){
 modalTheme=theme;
 const a=albumNow(),b=$('panoramas');
 b.replaceChildren();b.dataset.size=albumsIn(theme).length;
 $$('#albumThemes button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.theme===theme)));
 $('bands').hidden=albumsIn(theme).length<2;
 for(const k of albumsIn(theme)){
   const btn=make('button'),mini=make('span','mini');
   btn.dataset.album=k;
   for(let j=0;j<3;j++){
     const strip=make('span','strip'),im=new Image();
     im.src=book.png[k*3+j];im.alt='';im.draggable=false;strip.append(im);mini.append(strip)
   }
   const caption=make('span','albumLabel');
   caption.append(make('small','',book.themes[k]),make('span','',book.albums[k]));
   btn.append(mini,caption);btn.setAttribute('aria-pressed',String(a===k));
   btn.onclick=()=>{
     const keep=$('keep').checked;
     $('albumDialog').close();
     mutate(()=>{
       state.theme=theme;
       assignPanorama(visible(),k,keep)
     },'sheet');
     if(keep&&visible().every(t=>t.pin))toast('Tous les dessins de cette page sont épinglés.')
   };
   b.append(btn)
 }
 b.scrollTop=0
}
themeButtons($('albumThemes'),paintAlbums);
function openAlbums(theme=state.theme){
 const pinned=visible().some(t=>t.pin);
 $('keepBox').hidden=!pinned;$('keep').checked=pinned;
 $('albumHint').textContent='Les dessins se raccordent par rangée.'+
   (pages()>1?' Seule la page '+(state.page+1)+' changera.':'')+
   (visible().length===1?' Ta page reprend la première illustration.':visible().length<9?' Ta page reprend les '+visible().length+' premières illustrations.':'');
 paintAlbums(theme);
 show('albumDialog')
}
$('albums').onclick=()=>openAlbums();
$('bands').onclick=()=>{
 const keep=$('keep').checked,shown=visible();
 $('albumDialog').close();
 if(shown.every(t=>keep&&t.pin)){toast('Toutes les illustrations de cette page sont épinglées.');return}
 mutate(()=>{
   state.theme=modalTheme;
   assignRows(shown,modalTheme,keep,card=>personOf(card).cat)
 },'sheet')
};
let selected=0,filter=-1,targetIndex=0;
const filterNames=['Tout',...book.labels];
let galleryPool=allScenes;
const aliases=['avion','telescope','oeufs telepherique ski','ski','chalets alpes','locomotive chemin fer','chat laine','auto sapin','chat boite cadeaux',
 'ballon','rennes pere noel','zeppelin','bonhomme neige','glace','traineau paquets','goupil','ours blancs ourson','lapin',
 'mer','bateau mer','bateaux maisons','mer','bateau port','oiseau mer','pingouins mer','licorne mer','mer glace',
 'manege','manege chevaux','marche noel biscuits','poste courrier','bicyclette facteur cadeaux','train tram','arbre de noel','chien','chouette oiseau',
 'maison','globe neige','chaton','biscuit maison','tasse cacao','gateau','soldat','jouet','nounours doudou jouet',
 'oiseau','cerf','noisettes','chaton','chaton lumiere','chats','foret','animal','nuit',
 'panneau welcome foret','great northern lodge chutes snoqualmie','chouette oiseau','cafe restaurant double rr','cooper tasse','gateau pie cherry',
 'bois moulin','voiture phare auto','feu rouge signalisation','lampe rideaux','loge noire salon rideau chevrons','venus statue',
 'cooper magnetophone','collier medaillon laura','dame buche bois','feu owl cave','foret portail rideaux','bang bang neon',
 'salle deco','noir chapeau pluie','auto voiture','projection film','tournage cinema','popcorn ticket',
 'melies fusee','empire state avion singe','et extraterrestre spielberg lune bicyclette',
 'western diligence cheval','western cowboy cheval','western cactus moulin','western bar','western musique','western chapeau badge etoile',
 'western locomotive','western flammes','western loup lune',
 'sf espace science fiction vaisseau','sf espace 2001 station kubrick','sf espace astronaute cosmonaute',
 'sf espace extraterrestre ovni alien','sf espace automate','sf espace mars planete','sf espace astronaute chaton',
 'sf espace interstellar galaxie','sf espace 2001 kubrick',
 'tricot laine','lettres laine','jeu quiz','laine noel spn','noel cd paquet','noel bnnt tricot',
 'chaton laine','jeton or laine','chaton roux laine'];
const comparable=s=>s.toLocaleLowerCase('fr-FR').normalize('NFD').replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/[^a-z0-9]/g,' ').replace(/ +/g,' ').trim();
const albumOf=id=>book.albums[Math.floor(id/onePage)];
const searchTerms=book.images.map((s,i)=>comparable(s+' '+albumOf(i)+' '+(aliases[i]||'')+' '+filterNames.slice(1).filter((a,k)=>book.groups[k].includes(i)).join(' ')));
function showSelection(id){
 selected=id;
 const t=state.cards[targetIndex],name=personOf(t).name;
 showArt($('big'),id,name,state.greeting);
 $('drawingName').textContent=book.images[id];
 $('drawingAlbum').textContent=albumOf(id);
 $('drawAgain').disabled=!galleryPool.some(i=>i!==id);
 $('drawAgain').title='Tirer un autre dessin parmi les résultats';
 $('drawAgain').setAttribute('aria-label',$('drawAgain').title);
 $$('#results .tile').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===id)));
}
function paintGallery(){
 const words=comparable($('find').value).split(' ');
 const list=(filter<0?allScenes:book.groups[filter]).filter(i=>words.every(w=>searchTerms[i].includes(w)));
 galleryPool=list;$('drawAgain').disabled=!list.some(i=>i!==selected);
 const root=$('results');root.replaceChildren();
 $$('#filters .filter').forEach((b,i)=>b.setAttribute('aria-pressed',String(filter===i-1)));
 for(const i of list){
   const b=make('button','tile'),art=make('span','art');
   art.append(artImage(i));b.dataset.id=i;b.type='button';
   b.setAttribute('aria-pressed',String(i===selected));b.title=book.images[i]+' · '+albumOf(i);
   b.append(art,make('span','caption',book.images[i]));
   b.onclick=()=>showSelection(i);
   b.ondblclick=()=>{showSelection(i);$('pick').click()};
   root.append(b)
 }
 if(!list.length)root.append(make('p','notFound','Aucun dessin trouvé. Essaie un autre mot ou change de filtre.'));
 root.scrollTop=0
}
filterNames.forEach((s,i)=>{
 const b=make('button','filter',s);b.type='button';
 b.onclick=()=>{filter=i-1;paintGallery()};$('filters').append(b)
});
function targetCard(i){
 targetIndex=(i+state.cards.length)%state.cards.length;
 $('target').value=String(targetIndex);
 showSelection(state.cards[targetIndex].scene)
}
function openGallery(i){
 if(!state.cards[i])return;
 focusCard=i;
 $('target').replaceChildren();
 const options=document.createDocumentFragment();
 state.cards.forEach((t,k)=>{
   const text=personOf(t).name+' · '+(pages()>1?'p. '+(Math.floor(k/9)+1)+' · ':'')+'n° '+(k%9+1);
   const o=make('option','',text);o.value=String(k);options.append(o)
 });
 $('target').append(options);
 $('backCard').disabled=$('forwardCard').disabled=state.cards.length===1;
 $('find').value='';filter=book.labels.indexOf(state.theme);
 targetCard(i);paintGallery();show('galleryDialog');$('results').scrollTop=0
}
$('gallery').onclick=()=>openGallery(focusCard);
$('target').onchange=e=>targetCard(+e.target.value);
$('backCard').onclick=()=>targetCard(targetIndex-1);
$('forwardCard').onclick=()=>targetCard(targetIndex+1);
$('find').oninput=paintGallery;
$('drawAgain').onclick=()=>{
 const t=state.cards[targetIndex];
 if(galleryPool.length)showSelection(draw(usedCounts(t),personOf(t).cat,selected,null,galleryPool))
};
$('pick').onclick=()=>{
 const card=state.cards[targetIndex];
 $('galleryDialog').close();
 focusCard=targetIndex;
 mutate(()=>{card.scene=selected;card.pin=true;state.page=Math.floor(targetIndex/9)},'sheet');
 flash(targetIndex)
};
async function download(){
 if(busy||!rules())return;
 busy=true;updateCounts();
 const revision=activeRevision,link=$('status'),caption=$('download').querySelector('span');
 const cards=compose(),n=pages();
 caption.textContent='Préparation du PDF…';
 try{
   if(latestURL){URL.revokeObjectURL(latestURL);latestURL=null}
   link.replaceChildren();
   await document.fonts.ready;
   const data=await makePlanPDF(cards,state.greeting,state.guides,i=>{
     if(n>4)caption.textContent='Page '+i+' sur '+n+'…'
   });
   if(revision!==activeRevision){toast('La planche a changé. Relance le téléchargement.');return}
   const file=new Blob([data],{type:'application/pdf'}),a=make('a','','Télécharger à nouveau');
   latestURL=URL.createObjectURL(file);
   a.href=latestURL;a.download='La-Grande-Traversee-'+cards.length+(cards.length>1?'-etiquettes':'-etiquette')+'.pdf';
   link.append('PDF prêt · ',a);a.click()
 }catch(err){
   console.error(err);
   const b=make('button','linkBtn','Imprimer la planche');b.onclick=()=>window.print();
   link.replaceChildren('Le PDF n’a pas pu être préparé. ',b)
 }finally{
   busy=false;updateCounts();caption.textContent='Télécharger le PDF'
 }
}
$('download').onclick=$('phoneDownload').onclick=download;
function printSheet(){
 const root=$('printRoot');root.replaceChildren();
 const cards=compose();
 for(let i=0;i<cards.length;i+=9){
   const sheet=make('div','paper'),board=make('div','board');
   for(const t of cards.slice(i,i+9)){
     const a=make('div','art');showArt(a,t.scene,t.name,state.greeting);board.append(a)
   }
   sheet.append(paperStock(),board,cropMarks(state.guides));root.append(sheet)
 }
}
window.addEventListener('beforeprint',printSheet);
window.addEventListener('afterprint',()=>$('printRoot').replaceChildren());
state.page=currentPage();render();storeState();
Promise.allSettled(['F','O'].map(face=>document.fonts.load(cssFace(face,100)))).then(()=>{
 updateLettering();
 if($('galleryDialog').open)showSelection(selected)
});
// A shared collection link opens a chooser. It cannot replace a saved design.
function openCollectionLink(){
 const picked=themes.find(t=>t&&routeFor(t)===location.hash.slice(1));
 if(picked&&visible().length&&!document.querySelector('dialog[open]'))openAlbums(picked)
}
window.addEventListener('hashchange',openCollectionLink);
openCollectionLink();

if('serviceWorker' in navigator){
 // Une ancienne installation peut encore être active pendant le téléchargement.
 async function checkEdition(){
   try{
     const style=document.querySelector('link[rel="stylesheet"]');
     offlineReady=Boolean(style && await caches.match(style.href));
     updateStorageNote()
   }catch{ /* Le stockage hors ligne peut être bloqué par le navigateur. */ }
 }
 navigator.serviceWorker.addEventListener('controllerchange',checkEdition);
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async registration=>{
   const active=await navigator.serviceWorker.ready;
   if(active.scope===registration.scope)await checkEdition()
 }).catch(()=>{ /* La composition en ligne reste disponible sans cache local. */ })
}
