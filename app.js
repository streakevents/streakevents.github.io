(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],T=window.T,D=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wideQ=matchMedia('(min-width:900px)');
let L=D.lang=='en'?1:0;const t=k=>T[k][L];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2;

/* ---------- request ---------- */
const need=['booth','s360','carpet','full','stage','kosha','tables','stand','game'],st={occ:'',date:'',place:'',add:new Set()};
try{const s=JSON.parse(sessionStorage.getItem('streak')||'{}');st.occ=s.occ||'';st.date=s.date||'';st.place=s.place||'';(s.add||[]).forEach(x=>need.includes(x)&&st.add.add(x))}catch(e){}
const day=v=>{if(!v)return'';const[y,m,d]=v.split('-').map(Number);return L?new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):`${d}/${m}/${y}`};
function lines(extra){
  const a=need.filter(k=>st.add.has(k)||k==extra).map(k=>t('n_'+k)),r=[];
  if(st.occ&&st.occ!='other')r.push([t('m_occ'),t('c_'+st.occ)]);
  if(st.date)r.push([t('date'),day(st.date)]);
  if(st.place.trim())r.push([t('place'),st.place.trim()]);
  if(a.length)r.push([t('m_need'),a.join(L?', ':'، ')]);
  return r}
const text=x=>{const r=lines(x);return r.length?t('m_hi')+'\n'+r.map(([a,b])=>`${a}: ${b}`).join('\n'):t('m_empty')};
const url=x=>'https://wa.me/201011829208?text='+encodeURIComponent(text(x));
let shown=[];
function paint(){
  $$('[data-add]').forEach(b=>{const on=st.add.has(b.dataset.add);b.setAttribute('aria-pressed',on);if(!('plain'in b.dataset))$('span',b).textContent=t(on?'added':'add')});
  $$('[data-occ]').forEach(b=>b.setAttribute('aria-pressed',st.occ==b.dataset.occ));
  $$('[data-wa]').forEach(a=>a.href=url());$$('[data-wa-full]').forEach(a=>a.href=url('full'));
  const n=st.add.size;$$('[data-wa] b').forEach(b=>{b.hidden=!n;b.textContent=n});$('.bar').classList.toggle('has',n>0);label();
  const r=lines(),m=$('#msg'),rows=r.length?[t('m_hi'),...r]:[t('m_empty')],key=rows.map(x=>x+'');
  if(key.join()!=shown.join()){m.replaceChildren(...rows.map((x,i)=>{const p=document.createElement('p');if(typeof x=='string')p.textContent=x;else{const b=document.createElement('b');b.textContent=x[0]+': ';p.append(b,x[1])}if(shown.includes(key[i]))p.style.animation='none';return p}));shown=key}
  try{sessionStorage.setItem('streak',JSON.stringify({...st,add:[...st.add]}))}catch(e){}
}
function label(){const n=st.add.size,k=n||st.occ||st.date||st.place?(inMix&&!wideQ.matches?'wa2':'wa1'):'wa0';$$('[data-wat]').forEach(s=>s.textContent=t(k))}
let inMix=false;
function fly(from){
  const to=wideQ.matches?$('.navwa'):$('.bar'),b=$('b',to),end=()=>{b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')};
  if(calm)return;show(true);
  const i=new Image,r=from.getBoundingClientRect(),q=to.getBoundingClientRect();i.src=`img/print${1+Math.random()*6|0}.webp`;i.className='fly';i.alt='';
  const x=r.left+r.width/2-46,y=r.top+r.height/2-57,X=q.left+q.width/2-46,Y=Math.max(q.top,8)+q.height/2-57;Object.assign(i.style,{left:x+'px',top:y+'px'});document.body.append(i);
  i.animate([{transform:'scale(.2) rotate(-20deg)',opacity:0},{transform:`translate(${(X-x)*.25}px,${Math.min(0,Y-y)*.35-110}px) scale(1.15) rotate(9deg)`,opacity:1,offset:.42},{transform:`translate(${X-x}px,${Y-y}px) scale(.18) rotate(24deg)`,opacity:.9}],{duration:760,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish=()=>{i.remove();end()}
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');if(a){const k=a.dataset.add,on=!st.add.has(k);on?st.add.add(k):st.add.delete(k);paint();if(on)fly(a);return}
  const o=e.target.closest('[data-occ]');if(o){st.occ=st.occ==o.dataset.occ?'':o.dataset.occ;paint();return}
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go,g);return}
  const x=e.target.closest('[data-act]');if(x){x.dataset.act=='shoot'?shoot():lap(true);return}
});
const fd=$('#f-date'),fp=$('#f-place'),now=new Date;fd.min=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,0)}-${String(now.getDate()).padStart(2,0)}`;
fd.value=st.date;fp.value=st.place;fd.addEventListener('change',()=>{st.date=fd.value;paint()});fp.addEventListener('input',()=>{st.place=fp.value;paint()});

/* ---------- language ---------- */
function lang(n){
  L=n;D.lang=L?'en':'ar';D.dir=L?'ltr':'rtl';document.title=t('title');
  $$('[data-t]').forEach(e=>e.innerHTML=t(e.dataset.t));$$('[data-tl]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.tl)));$$('[data-tp]').forEach(e=>e.placeholder=t(e.dataset.tp));paint()}
$('.lang').addEventListener('click',()=>{const k=cur;lang(1-L);try{localStorage.setItem('streak-lang',L?'en':'ar')}catch(e){}if(!wideQ.matches)go(k,null,true)});

/* ---------- the streak: painted along its own centre line ---------- */
class Streak{
  constructor(el){this.el=el;this.img=$('img',el);this.P=JSON.parse(el.dataset.path);this.p=0;this.want=0;this.at=0;el._s=this}
  async start(){
    if(this.cv||this.dead)return;if(calm){this.finish();return}
    try{await this.img.decode()}catch(e){this.finish();return}
    const w=Math.min(this.img.naturalWidth,Math.ceil(this.el.offsetWidth*Math.min(devicePixelRatio||1,2)))||1,h=Math.round(w*this.img.naturalHeight/this.img.naturalWidth);
    this.cv=document.createElement('canvas');this.mk=document.createElement('canvas');this.cv.width=this.mk.width=w;this.cv.height=this.mk.height=h;this.c=this.cv.getContext('2d');this.m=this.mk.getContext('2d');this.m.lineCap='round';this.el.append(this.cv);this.w=w;this.h=h;
    const S=[0];for(let i=1;i<this.P.length;i++){const[a,b]=[this.P[i-1],this.P[i]];S[i]=S[i-1]+Math.hypot((b[0]-a[0])*w,(b[1]-a[1])*h)}this.S=S;this.len=S.at(-1);this.to(this.want)}
  to(p){this.want=p;if(!this.cv||p<=this.p)return;const{P,S,m,w,h}=this,goal=p*this.len;let a=this.p*this.len;
    for(let i=Math.max(1,this.at);i<P.length;i++){if(S[i]<a)continue;const s=S[i]-S[i-1]||1,f=clamp((a-S[i-1])/s,0,1),g=clamp((goal-S[i-1])/s,0,1),A=P[i-1],B=P[i],q=(k,d)=>(A[k]+(B[k]-A[k])*d)*(k?h:w);
      m.lineWidth=Math.max(A[2],B[2])*w*2.7+6;m.beginPath();m.moveTo(q(0,f),q(1,f));m.lineTo(q(0,g),q(1,g));m.stroke();this.at=i;if(S[i]>=goal)break}
    this.p=p;const c=this.c;c.globalCompositeOperation='copy';c.drawImage(this.mk,0,0);c.globalCompositeOperation='source-in';c.drawImage(this.img,0,0,w,h);if(p>=1)this.finish()}
  finish(){this.dead=true;this.el.classList.add('done');this.cv&&this.cv.remove();this.cv=this.mk=null}
  run(ms){const t0=performance.now(),f=n=>{if(this.dead)return;this.to(ease(clamp((n-t0)/ms,0,1)));requestAnimationFrame(f)};this.start().then(()=>requestAnimationFrame(f))}
}

/* ---------- load only the composition this screen uses ---------- */
function wake(sc){if(sc._on)return;sc._on=1;$$('img[data-src]',sc).forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});$$('.rib',sc).forEach(r=>{const s=new Streak(r);if(r.dataset.rib=='load')s.run(2100);if(r.dataset.rib=='scroll'){s.start();scrollers.push(s)}})}
const scrollers=[];
function pickScenes(){const k=wideQ.matches?'d':'m';wake($(`.hero-sc.${k}`));near.observe($(`.isle-sc.${k}`))}
const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){wake(e.target);near.unobserve(e.target)}}),{rootMargin:'900px 0px'});

/* ---------- signatures ---------- */
const track=$('.track'),pans=$$('.pan');let cur='booth';
function setCur(k){cur=k;pans.forEach(p=>p.classList.toggle('on',p.id==k));$$('.tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.go==k));$('.tabs').classList.toggle('w',$('#'+k).dataset.ink=='w');if(k=='s360')lap();head()}
function go(k,from,instant){
  const p=$('#'+k),mode=calm||instant?'instant':'smooth',hero=from&&from.closest('.hero-sc');
  const move=()=>{if(!wideQ.matches){const d=p.getBoundingClientRect().left-track.getBoundingClientRect().left;track.scrollBy({left:d,behavior:hero?'instant':mode})}setCur(k);if(hero||!instant&&!from)track.scrollIntoView({behavior:mode,block:'start'})};
  if(hero&&!calm){const r=from.getBoundingClientRect(),q=hero.getBoundingClientRect();hero.style.transformOrigin=`${r.left+r.width/2-q.left}px ${r.top+r.height/2-q.top}px`;const base=getComputedStyle(hero).transform;hero.animate([{scale:1},{scale:1.32}],{duration:420,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).onfinish=e=>{move();setTimeout(()=>{e.target.cancel();hero.style.transformOrigin=''},700)}}
  else move()}
track.addEventListener('scroll',()=>{if(wideQ.matches)return;const c=track.getBoundingClientRect(),m=c.left+c.width/2,p=pans.find(p=>{const r=p.getBoundingClientRect();return r.left<=m&&r.right>=m});if(p&&p.id!=cur)setCur(p.id)},{passive:true});
pans.forEach(p=>{p.addEventListener('pointerenter',e=>{if(wideQ.matches&&e.pointerType=='mouse')setCur(p.id)});p.addEventListener('click',()=>{if(wideQ.matches&&p.id!=cur)setCur(p.id)});p.addEventListener('focusin',()=>{if(wideQ.matches&&p.id!=cur)setCur(p.id)})});
$$('.pan h3').forEach(h=>{h.tabIndex=-1});

/* booth: an endless river of prints */
const stream=$('.stream'),sp=JSON.parse(stream.dataset.pts),si=$$('img',stream);let boost=0,phase=0,boothOn=false;
sp.push([sp.at(-1)[0]-.12,sp.at(-1)[1]-.2,.17]);
function river(dt,W,H){phase+=dt/2600*(1+boost*5);boost*=Math.exp(-dt/420);const n=sp.length-1,m=si.length;
  si.forEach((e,i)=>{let u=(phase+i*n/m)%n;const k=u|0,f=u-k,P=j=>sp[clamp(j,0,n)],cr=c=>{const a=P(k-1)[c],b=P(k)[c],d=P(k+1)[c],g=P(k+2)[c];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-g)*f*f+(3*b-a-3*d+g)*f**3)};
    const w=cr(2)/.15,o=clamp(u/.35,0,1)*clamp((n-u-.6)/.9,0,1);e.style.opacity=o;e.style.transform=`translate(${cr(0)*W}px,${cr(1)*H}px) translate(-50%,-50%) perspective(700px) rotateX(${14*Math.sin(u*1.7+i)}deg) rotateY(${26*Math.sin(u*1.3+i*2)}deg) rotate(${14*Math.sin(u*1.05+i*1.4)}deg) scale(${w})`})}
function shoot(){boost=1;const f=$('.flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}

/* 360: the camera arm really travels round the platform */
const lc=$('.lap'),lx=lc.getContext('2d'),sheet=new Image;let lapT=null,lapF=-1,fw,fh,spinOn=false,dragF=0;
sheet.onload=()=>{fw=sheet.width/8;fh=sheet.height/6;lc.width=fw;lc.height=fh;draw(0)};
function draw(f){f=((Math.round(f)%48)+48)%48;if(f==lapF||!fw)return;lapF=f;lx.clearRect(0,0,fw,fh);lx.drawImage(sheet,(f%8)*fw,(f/8|0)*fh,fw,fh,0,0,fw,fh)}
function lap(force){if(calm&&!force)return;if(force||lapT===null)lapT=performance.now()}
const LAP=3600;

/* carpet: the streak rolls in as you arrive */
const cr=new Streak($('.p-carpet .rib'));let crGo=false;
const see=new IntersectionObserver(es=>es.forEach(e=>{const id=e.target.id,on=e.isIntersecting;if(id=='booth')boothOn=on;if(id=='s360'){spinOn=on;if(on){if(!sheet.src)sheet.src=lc.dataset.src;lap()}}if(id=='carpet'&&on&&!crGo){crGo=true;cr.run(1900)}}),{threshold:.35});
pans.forEach(p=>see.observe(p));

/* ---------- one loop, asleep when nothing moves ---------- */
let last=0,mx=0,my=0,sx=0,sy=0;const hero=$('.hero');let heroOn=true;
new IntersectionObserver(e=>heroOn=e[0].isIntersecting).observe(hero);
function tick(n){const dt=Math.min(60,n-last);last=n;
  if(boothOn){const s=stream;river(dt,s.offsetWidth,s.offsetHeight)}
  if(spinOn&&lapT!==null){const e=(n-lapT)/LAP;if(e<1)draw(ease(e)*48);else{draw(0);if(e>1.5)lapT=n}}
  if(heroOn&&(Math.abs(mx-sx)>.002||Math.abs(my-sy)>.002)){sx+=(mx-sx)*.07;sy+=(my-sy)*.07;hero.style.setProperty('--x',sx.toFixed(3));hero.style.setProperty('--y',sy.toFixed(3))}
  requestAnimationFrame(tick)}
if(calm){river(0,stream.offsetWidth,stream.offsetHeight);addEventListener('resize',()=>river(0,stream.offsetWidth,stream.offsetHeight))}else{requestAnimationFrame(tick);
  hero.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});
  if(!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission))addEventListener('deviceorientation',e=>{if(e.gamma==null||wideQ.matches)return;mx=clamp(e.gamma/24,-1,1);my=clamp((e.beta-45)/30,-1,1)})}

/* ---------- header and bar follow the section behind them ---------- */
const top=$('.top'),bar=$('.bar'),secs=$$('main>section');let ly=scrollY;
const show=v=>top.classList.toggle('off',!v);
function head(){
  const y=scrollY,H=innerHeight,at=v=>secs.find(s=>{const r=s.getBoundingClientRect();return r.top<=v&&r.bottom>v}),a=at(40),b=at(H-50);
  const src=s=>s&&s.classList.contains('sig')&&!wideQ.matches?$('#'+cur):s;
  let ink=a?(src(a).dataset.ink||'k'):'w';if(wideQ.matches&&a&&a.classList.contains('sig')){const r=track.getBoundingClientRect();ink=r.top<60?null:'k'}
  if(ink)top.classList.toggle('kk',ink=='k');const bb=src(b);bar.classList.toggle('kk',!!bb&&bb.dataset.bar=='k');
  const m=!!b&&b.id=='mix';if(m!=inMix){inMix=m;label()}
  top.classList.toggle('dk',!!a&&a.id=='occasion');const near0=secs.some(s=>!(wideQ.matches&&s.id=='event')&&Math.abs(s.getBoundingClientRect().top)<50);if(y<80||near0)show(true);else if(Math.abs(y-ly)>6)show(y<ly&&!(wideQ.matches&&ink===null));if(Math.abs(y-ly)>6)ly=y;
  scrollers.forEach(s=>{const r=s.el.getBoundingClientRect();if(r.height)s.to(clamp((H*.88-r.top)/(H*.74),0,1))})}
let q=false;addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;head()})}},{passive:true});addEventListener('resize',()=>{pickScenes();head()});
wideQ.addEventListener('change',()=>{pickScenes();label();head()});

if(L)lang(1);else paint();
setCur('booth');pickScenes();head();
})();
