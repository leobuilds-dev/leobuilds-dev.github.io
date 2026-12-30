/* Movement for the Leo Builds pages. The pages are complete without this file. */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)'),all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var OUT='cubic-bezier(.16,1,.3,1)';

/* 0. Once the first screen is there, fetch the other pictures, so nothing is blank when somebody scrolls fast. */
var fetchAll=function(){if(!(navigator.connection&&navigator.connection.saveData))setTimeout(function(){all('img[loading=lazy]').forEach(function(i){i.loading='eager'})},400)};
if(document.readyState=='complete')fetchAll();else addEventListener('load',fetchAll);

/* 1. Parts below the first screen come up when they are scrolled to. */
if(!calm.matches&&'IntersectionObserver' in window&&Element.prototype.animate){
 var kinds=[['#services h2,.talk,#work h2,#how h2,.ours,.end>*,.read blockquote,.rules>div',28,1],['.svc li,.steps li,.three article',64,1],['.set,.stage,.ban,.post,.sheet',90,.96],['article .cap',28,1]],wait=new Map();
 var show=function(el,d){var k=wait.get(el);if(!k)return;wait.delete(el);io.unobserve(el);el.style.opacity='';
  el.animate([{opacity:0,transform:'translateY('+k[0]+'px) scale('+k[1]+')'},{opacity:1,transform:'none'}],{duration:950,delay:d,easing:OUT,fill:'backwards'})};
 var io=new IntersectionObserver(function(L){var n=0;L.forEach(function(e){if(e.isIntersecting||e.boundingClientRect.bottom<0)show(e.target,e.boundingClientRect.bottom<0?0:90*n++)})},{rootMargin:'0px 0px -7% 0px'});
 kinds.forEach(function(k){all(k[0]).forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){wait.set(el,[k[1],k[2]]);el.style.opacity=0;io.observe(el)}})});
 var free=function(){wait.forEach(function(k,el){el.style.opacity='';io.unobserve(el)});wait.clear()};
 document.addEventListener('focusin',function(e){wait.forEach(function(k,el){if(el.contains(e.target))show(el,0)})});
 addEventListener('beforeprint',free);calm.addEventListener('change',function(){if(calm.matches)free()});
}

/* 2. "Have a look": the small pictures take turns in the big place. */
var sets=all('.set'),head=document.querySelector('#work .head'),stopped=false;
if(sets.length){
 var state=sets.map(function(set){
  var s={set:set,items:all('.it',set),seen:false,held:false,picked:false,lock:0,last:null,t:0,next:1};
  var place=function(it){return +it.dataset.s};
  s.big=function(it){
   var from=place(it);if(!from||Date.now()<s.lock)return;s.lock=Date.now()+1050;s.t=0;
   var old=s.items.filter(function(x){return place(x)==0})[0];
   s.items.forEach(function(x){x.classList.remove('up','down')});it.classList.add('up');old.classList.add('down');
   /* The old picture stays full size until the new one has covered it. A copy already waits in the small place, so no white shows. */
   var copy=old.cloneNode(true);copy.className='it copy';['role','tabindex','aria-label','aria-pressed'].forEach(function(a){copy.removeAttribute(a)});copy.setAttribute('aria-hidden','true');copy.dataset.s=from;set.appendChild(copy);
   old.classList.add('stay');it.dataset.s=0;old.dataset.s=from;name();
   setTimeout(function(){old.classList.add('jump');old.classList.remove('stay');old.offsetWidth;copy.remove();requestAnimationFrame(function(){old.classList.remove('jump','down');it.classList.remove('up')})},1000)};
  function name(){s.items.forEach(function(x){var b=place(x)==0,a=x.querySelector('img').alt;x.setAttribute('aria-label',b?a:'Show bigger: '+a);x.setAttribute('aria-pressed',b)})}
  s.items.forEach(function(it){it.tabIndex=0;it.setAttribute('role','button');
   var pick=function(){s.picked=true;s.big(it)};
   it.addEventListener('click',pick);it.addEventListener('keydown',function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();pick()}});
   /* The mouse has to rest on a small picture. After a change it has to move on first, or the pictures would chase each other. */
   var timer;it.addEventListener('pointermove',function(e){if(e.pointerType!='mouse'||calm.matches||!place(it)||timer)return;if(s.last&&Math.hypot(e.clientX-s.last[0],e.clientY-s.last[1])<24)return;
    var p=[e.clientX,e.clientY];timer=setTimeout(function(){timer=0;if(it.matches(':hover')&&Date.now()>=s.lock){s.last=p;s.big(it)}},320)});
   it.addEventListener('pointerleave',function(){clearTimeout(timer);timer=0})});
  set.addEventListener('pointerenter',function(e){if(e.pointerType=='mouse')s.held=true});set.addEventListener('pointerleave',function(){s.held=false;s.last=null});
  name();requestAnimationFrame(function(){set.classList.add('live')});return s});
 var stage=document.querySelector('.stage'),ran=false;
 if('IntersectionObserver' in window){var w=new IntersectionObserver(function(L){L.forEach(function(e){state.forEach(function(s){if(s.set==e.target)s.seen=e.intersectionRatio>=.5});
  if(e.target==stage&&e.intersectionRatio>=.6&&!ran&&!stopped&&!calm.matches){ran=true;setTimeout(function(){if(!stopped)stage.classList.add('run')},900);setTimeout(function(){stage.classList.remove('run')},15500)}})},{threshold:[0,.5,.6]});
  sets.concat(stage?[stage]:[]).forEach(function(x){w.observe(x)})}
 setInterval(function(){if(stopped||calm.matches||document.hidden)return;state.forEach(function(s){
  if(!s.seen||s.held||s.picked||s.set.querySelector(':focus-visible'))return;s.t+=.5;if(s.t<3.5)return;
  var it=s.items[s.next%s.items.length];s.next++;if(+it.dataset.s)s.big(it);else s.t=3})},500);
 var b=document.createElement('button');b.type='button';b.className='hush';b.textContent='Pause the pictures';
 b.onclick=function(){stopped=!stopped;b.textContent=stopped?'Let the pictures move':'Pause the pictures';if(stopped&&stage)stage.classList.remove('run');if(!stopped)state.forEach(function(s){s.picked=false})};
 var put=function(){b.hidden=calm.matches};put();calm.addEventListener('change',put);head.appendChild(b);
}
/* 3. Cards and pictures that grow under the mouse. Which one grows is decided by where they are at rest, never by where they are
   while they move: a moving edge could slide away from under the mouse, and the pictures would flicker. In a gap nothing changes. */
var groups=[['.wall','a'],['.svc','li'],['.steps','li']].map(function(g){var el=document.querySelector(g[0]);return el&&{el:el,items:all(g[1],el),on:null,rest:null}}).filter(Boolean),mouse=null;
if(groups.length){
 var at=function(e){var x=0,y=0,w=e.offsetWidth,h=e.offsetHeight;for(;e;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop}return{x:x,y:y,r:x+w,b:y+h}};
 var rest=function(g){g.el.classList.add('still');if(g.on)g.on.classList.remove('on');g.el.offsetWidth;var o=at(g.el);
  g.rest=g.items.map(function(i){var a=at(i);return{x:a.x-o.x,y:a.y-o.y,r:a.r-o.x,b:a.b-o.y}});
  if(g.on)g.on.classList.add('on');g.el.offsetWidth;g.el.classList.remove('still')};
 var grow=function(g,i){if(g.on==i)return;if(g.on)g.on.classList.remove('on');g.on=i;if(i)i.classList.add('on')};
 var look=function(){groups.forEach(function(g){if(!mouse)return grow(g,null);if(!g.rest)rest(g);
  var o=g.el.getBoundingClientRect(),x=mouse[0]-o.left,y=mouse[1]-o.top,R=g.rest,hit=-1,inside=false;
  R.forEach(function(r,n){if(x>=r.x&&x<r.r&&y>=r.y&&y<r.b)hit=n});
  if(hit<0)inside=x>=Math.min.apply(0,R.map(function(r){return r.x}))&&x<Math.max.apply(0,R.map(function(r){return r.r}))&&y>=Math.min.apply(0,R.map(function(r){return r.y}))&&y<Math.max.apply(0,R.map(function(r){return r.b}));
  if(hit>=0)grow(g,g.items[hit]);else if(!inside)grow(g,null)})};
 addEventListener('pointermove',function(e){mouse=e.pointerType=='mouse'?[e.clientX,e.clientY]:null;look()},{passive:true});
 addEventListener('scroll',function(){if(mouse)look()},{passive:true});
 document.documentElement.addEventListener('pointerleave',function(){mouse=null;look()});
 var again=function(){groups.forEach(function(g){g.rest=null})};addEventListener('resize',again);addEventListener('load',again);if(document.fonts)document.fonts.ready.then(again);
}
})();
