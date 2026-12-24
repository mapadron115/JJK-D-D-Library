(() => {
  'use strict';
  const ra=window.RitualArchive;
  if(!ra)return;
  const $=id=>document.getElementById(id);
  const plates=[
    ['e018','Limitless','Satoru Gojo','plate-gojo','Satoru Gojo preparing a hand sign'],
    ['e014','Divergent Fist','Yuji Itadori','plate-itadori','Yuji Itadori drawing back a fist glowing with Cursed Energy'],
    ['e031','Straw Doll Technique','Nobara Kugisaki','plate-kugisaki','Nobara Kugisaki raising her hammer'],
    ['e035','Ten Shadows Technique','Megumi Fushiguro','source-e035','Megumi Fushiguro holding his weapon']
  ];
  let current=0;
  function show(delta){
    current=(current+delta+plates.length)%plates.length;
    const [id,title,name,file,alt]=plates[current];
    const image=$('spotlight-link').querySelector('img');
    image.src='assets/img/'+file+'.jpg';image.alt=alt;
    $('spotlight-link').href=$('spotlight-title').href='dossiers/'+id+'.html';
    const by=document.createElement('span');by.textContent='· '+name;
    $('spotlight-title').replaceChildren(title+' ',by);
    document.querySelector('.plate-index').textContent='0'+(current+1)+' / 0'+plates.length;
  }
  $('plate-next').onclick=()=>show(1);
  $('plate-prev').onclick=()=>show(-1);
  document.querySelector('.cover-art').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}
  });
  async function resume(){
    const ids=Array.from(new Set([...ra.recent(),...ra.saved()]));
    const section=$('resume'),grid=section.querySelector('.resume-grid');
    if(!ids.length){section.hidden=true;return}
    try{
      const {byId}=await ra.index();
      const list=ids.map(k=>byId.get(k)).filter(Boolean).slice(0,3);
      grid.innerHTML=list.map(item=>'<a href="'+ra.esc(item.url)+'">'+ra.icon(ra.pinned(item.id)?'bookmark-check':'history',19)+'<span><small>'+ra.esc(item.kind)+'</small><b>'+ra.esc(item.title)+'</b></span>'+ra.icon('arrow-up-right',17)+'</a>').join('');
      section.hidden=!list.length;
    }catch{section.hidden=true}
  }
  document.addEventListener('ra-pins',resume);
  resume();
})();
