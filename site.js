const one=(selector,root=document)=>root.querySelector(selector);
const all=(selector,root=document)=>[...root.querySelectorAll(selector)];
const menu=one('.menu');
function toggleNav(open){
  menu.setAttribute('aria-expanded',String(open));
  one('header').classList.toggle('expanded',open);
}
menu.addEventListener('click',()=>toggleNav(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
    toggleNav(false);menu.focus();
  }
});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleNav(false)});
let slide=0;
all('[data-slide]').forEach(button=>button.onclick=()=>{
  const photos=all('.heroimg'), captions=all('.caption');
  slide=(slide+Number(button.dataset.slide)+photos.length)%photos.length;
  photos.forEach((el,i)=>{el.classList.toggle('current',i===slide);captions[i].hidden=i!==slide});
  one('#counter').textContent=String(slide+1).padStart(2,'0');
  one('.progress i').style.transform='translateX('+slide*100+'%)';
});
function choose(field,update){
  const buttons=all('[data-'+field+']');
  buttons.forEach(button=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
    update(button.dataset[field]);
  });
}
choose('gap',gap=>all('.sample').forEach(el=>el.hidden=el.id!=='gap-'+gap));
choose('filter',f=>{
  const cards=all('.storycard');
  cards.forEach(card=>card.hidden=f!=='All stories'&&!card.dataset.topics.split('|').includes(f));
  const n=cards.filter(c=>!c.hidden).length;
  one('#storycount').textContent=n+(n===1?' story':' stories')+' shown';
});
if(one('#search')){
  const search=one('#search'),year=one('#year');
  function filterPapers(){
    const terms=search.value.toLowerCase().trim().split(/\s+/);
    let total=0;
    for(const section of all('.year')){
      let count=0;
      for(const paper of all('.entry',section)){
        const words=paper.textContent.toLowerCase()+' '+section.dataset.year;
        paper.hidden=(year.value && year.value!==section.dataset.year)||!terms.every(word=>words.includes(word));
        if(!paper.hidden)count++;
      }
      total+=count;
      section.hidden=count===0;
    }
    one('#count').textContent=total+(total===1?' paper':' papers');
    one('#empty').hidden=total!==0;
  }
  search.oninput=year.onchange=filterPapers;
  one('#empty button').onclick=()=>{search.value=year.value='';filterPapers();search.focus()};
  window.addEventListener('pageshow',filterPapers);
}
const viewer=one('dialog');
if(viewer&&viewer.showModal){
  all('.zoom').forEach(link=>link.onclick=e=>{
    e.preventDefault();
    const img=one('img',viewer);
    img.src=link.href;img.alt=one('img',link).alt;
    one('.figcopy').innerHTML=link.nextElementSibling.innerHTML;
    viewer.showModal();
  });
  one('.dismiss').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
}
if(one('#hairs')){
  const input=one('#beat'), button=one('#toggle-wave'),output=one('.scrub output'),arrow=one('#wave-arrow');
  const ns='http://www.w3.org/2000/svg';
  const shafts=Array.from({length:12},(_,i)=>{
    const g=document.createElementNS(ns,'g');
    g.setAttribute('transform','translate('+(58+44*i)+' 176)');
    const layers=['#163b50','#1CA9A1'].map((color,n)=>{
      const s=document.createElementNS(ns,'path');
      s.setAttribute('stroke',color);s.setAttribute('stroke-width',n?'9':'13');s.setAttribute('fill','none');
      g.append(s);
      return s;
    });
    one('#hairs').append(g);
    return layers;
  });
  let direction=1,position=+input.value,frame,last;
  const draw=()=>{
    const phase=position/100;
    shafts.forEach(([outline,shaft],i)=>{
      const moment=2*Math.PI*(phase-direction*i/12);
      const angle=Math.sin(moment);
      const x=angle*49,y=-117+angle*angle*24;
      const d='M0 0Q'+(angle*5)+' -64 '+x+' '+y;
      for(const line of [outline,shaft])line.setAttribute('d',d);
      shaft.setAttribute('stroke',Math.cos(moment)>0?'#18a9a3':'#97c6d5');
    });
    output.value=Math.round(position)+'%';
    input.value=Math.round(position);
    arrow.style.display=direction===0?'none':'';
    arrow.setAttribute('transform',direction===-1?'translate(600 0) scale(-1 1)':'');
  };
  function tick(t){
    if(last!=null)position=(position+Math.min(100,t-last)/55)%100;
    last=t;draw();frame=requestAnimationFrame(tick);
  }
  function pause(){
    if(frame)cancelAnimationFrame(frame);
    frame=undefined;last=undefined;button.textContent='Play';
  }
  button.onclick=()=>{
    if(frame)return pause();
    button.textContent='Pause';frame=requestAnimationFrame(tick);
  };
  input.oninput=()=>{pause();position=+input.value;draw()};
  choose('wave',v=>{
    direction=Number(v);
    one('.wave-note').textContent=direction===0?'All the rows start together. They bend and recover at the same time.':direction===1?'Each row starts slightly later than the one to its left. Watch the bend travel across the carpet.':'The order is reversed. The same delay now sends the wave from right to left.';
    draw();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  draw();
}
