const el = id => document.getElementById(id);
const number = i => String(i+1).padStart(2,'0');
let index, currentGroup;
lessons.forEach(({id,title,group}, i) => {
  if(group!==currentGroup) {
    currentGroup=group;
    const heading=document.createElement('h2');
    heading.textContent=group;
    el('library').append(heading);
  }
  const link=document.createElement('a');
  link.href='#'+id;
  link.innerHTML='<span>'+number(i)+'</span>'+title;
  el('library').append(link);
  el('pick').add(new Option(number(i)+' · '+title,id));
});
function paint() {
  const id=lessons[index].id, fraction=Number(el('amount').value)/100;
  const alt=el('state').checked, guides=el('guides').checked;
  el('before').innerHTML=draw(id,0,alt,guides);
  el('after').innerHTML=draw(id,fraction,alt,guides);
  el('value').value=el('amount').value+'%';
}
function openStudy(){
  index=Math.max(0,lessons.findIndex(item=>item.id===location.hash.slice(1)));
  const item=lessons[index];
  el('position').textContent=number(index)+' / '+lessons.length+' · '+item.group;
  el('title').textContent=item.question;
  document.title=item.title+' · Website Playbook';
  for(const key of ['why','tryIt','check','code']) el(key).textContent=item[key];
  el('pick').value=item.id;
  el('amount').value=100;
  el('state').checked=item.id==='loading';
  el('other').hidden=!item.state;
  el('action').textContent=item.state||'';
  document.querySelectorAll('nav a').forEach((link,i)=>{
    if(i===index) {
      link.setAttribute('aria-current','page');
      const nav=el('library').parentElement;
      if(link.offsetTop<nav.scrollTop || link.offsetTop+44>nav.scrollTop+nav.clientHeight)
        nav.scrollTop=link.offsetTop-60;
    } else link.removeAttribute('aria-current');
  });
  paint();
  window.scrollTo(0,0);
}
for(const key of ['amount','guides','state']) el(key).oninput=paint;
el('pick').onchange=e=>location.hash=e.target.value;
el('prev').onclick=()=>location.hash=lessons[(index+lessons.length-1)%lessons.length].id;
el('next').onclick=()=>location.hash=lessons[(index+1)%lessons.length].id;
window.onhashchange=openStudy;
openStudy();
