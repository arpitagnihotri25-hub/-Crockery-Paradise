(()=>{
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const mobile=matchMedia('(max-width:860px)');
document.addEventListener('error',e=>{
 const img=e.target;
 if(!(img instanceof HTMLImageElement)||img.dataset.fallbackApplied)return;
 img.dataset.fallbackApplied='true';
 img.src='assets/products/slate-horizon-mug.jpg';
},true);



const FALLBACK_PRODUCTS=[
{id:1,name:'Cobalt Floral Ceramic Dispenser',description:'Hand-painted blue botanical ceramic oil and vinegar bottle with a glazed cobalt stopper.',price:1490,category:'Serveware',tag:'New',image_url:'assets/products/cobalt-floral-dispenser.jpg'},
{id:2,name:'Crimson Heritage Teapot',description:'Artisanal porcelain teapot adorned with crimson damask motifs and golden speckle detailing.',price:2250,category:'Serveware',tag:'Bestseller',image_url:'assets/products/crimson-heritage-teapot.jpg'},
{id:3,name:'Slate Horizon Matte Mug',description:'Three-tone stoneware coffee mug featuring charcoal matte, slate blue, and speckled cream glaze.',price:690,category:'Cups',tag:'New',image_url:'assets/products/slate-horizon-mug.jpg'},
{id:4,name:'Blush Vine Storage Canister',description:'Embossed terracotta-blush ceramic kitchen jar with a fitted dark wood lid and ivory knob.',price:1650,category:'Serveware',tag:'Bestseller',image_url:'assets/products/blush-vine-canister.jpg'},
{id:5,name:'Golden Botanical Relief Mug',description:'Fine ivory ceramic mug featuring raised gold-toned floral and leaf relief artwork.',price:890,category:'Cups',tag:'New',image_url:'assets/products/golden-botanical-mug.jpg'},
{id:6,name:'Marigold & Olive Ceramic Dispenser',description:'Hand-painted ceramic oil cruet with warm marigold blossoms, olive leaves, and a green stopper.',price:1490,category:'Serveware',tag:'',image_url:'assets/products/marigold-olive-dispenser.jpg'},
{id:7,name:'Azure Bird Botanical Mug',description:'Hand-illustrated ceramic mug featuring cobalt blue birds and botanical branches with a twin rim stripe.',price:790,category:'Cups',tag:'New',image_url:'assets/products/azure-bird-mug.jpg'}
];

let P=[];
let bag=0,wish=new Set(),cat='',cart=[],quickIndex=0;
const sessionId=(()=>{
 let id=localStorage.getItem('cp_session_id');
 if(!id){id='sess_'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('cp_session_id',id)}
 return id;
})();

const fmt=n=>'₹'+Number(n).toLocaleString('en-IN');
let toastT;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2400)};

// Page loader
const loader=$('#loader');
window.addEventListener('load',()=>{
 setTimeout(()=>{loader.classList.add('done');$('.hero').classList.add('loaded')},reduce.matches?50:1050);
});
setTimeout(()=>{loader.classList.add('done');$('.hero').classList.add('loaded')},2500);

// Product catalog
const cats=['All','Serveware','Cups','Dinnerware'];
$('#tabs').innerHTML=cats.map(c=>`<button data-c="${c==='All'?'':c}" class="${c==='All'?'on':''}">${c}</button>`).join('');

function renderProducts(){
 const q=$('#search').value.trim().toLowerCase();
 let visible=0;
 $('#grid').innerHTML=P.map((x,k)=>{
  const ok=(!cat||x.category===cat)&&(!q||(x.name+' '+x.description+' '+x.category).toLowerCase().includes(q));
  if(!ok)return '';
  visible++;
  return `<article class="card reveal" data-k="${k}" style="--delay:${((visible-1)%3)*.09}s">
   <div class="pimg quick"><img loading="lazy" src="${x.image_url}" alt="${x.name}">${x.tag?`<span class="tag">${x.tag}</span>`:''}
   <button class="heart" aria-label="${wish.has(x.name)?'Remove':'Add'} ${x.name} ${wish.has(x.name)?'from':'to'} wishlist">${wish.has(x.name)?'♥':'♡'}</button>
   <button class="quick-btn" type="button" aria-label="Quick view ${x.name}">Quick View</button></div>
   <div class="pinfo"><small>${x.category}</small><h3>${x.name}</h3><p class="pdesc">${x.description}</p><div class="price">${fmt(x.price)}</div><button class="add" type="button">Add to Bag</button></div>
  </article>`;
 }).join('');
 $('#none').hidden=visible>0;
 observeReveals();
}

$('#tabs').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 cat=b.dataset.c;
 $$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));renderProducts();
};
$$('.col').forEach(a=>a.addEventListener('click',()=>{
 cat=a.dataset.filter;
 $$('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.c===cat));
 renderProducts();
}));
$('#grid').onclick=e=>{
 const card=e.target.closest('.card');if(!card)return;
 const x=P[Number(card.dataset.k)];
 if(e.target.closest('.heart')){
  const b=e.target.closest('.heart');b.classList.toggle('on');
  b.textContent=b.classList.contains('on')?'♥':'♡';
  b.classList.contains('on')?wish.add(x.name):wish.delete(x.name);
  $('#wishCount').textContent=wish.size;toast(b.classList.contains('on')?'Saved to wishlist':'Removed from wishlist');
 }
 if(e.target.closest('.add')){
  addToCart(x);
  const b=e.target.closest('.add');b.classList.add('done');b.textContent='Added';setTimeout(()=>{b.classList.remove('done');b.textContent='Add to Bag'},1200);
 }
 if(e.target.closest('.quick-btn')||e.target.closest('.pimg')){
  if(e.target.closest('.heart')||e.target.closest('.add'))return;
  openQuick(Number(card.dataset.k));
 }
};
$('#search').addEventListener('input',()=>{renderProducts();if($('#search').value)$('#products').scrollIntoView({behavior:'smooth'})});

// Wishlist, bag and toast
$('#searchBtn').onclick=()=>{const s=$('#searchbar');s.classList.toggle('open');if(s.classList.contains('open'))$('#search').focus()};
$('#search').addEventListener('keydown',e=>{if(e.key==='Escape')$('#searchbar').classList.remove('open')});
$('#wishBtn').onclick=()=>toast(wish.size?`${wish.size} item(s) in wishlist`:'Your wishlist is empty');
$$('[data-toast]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();toast(el.dataset.toast)}));

async function loadProducts(){
 try{
  const res=await fetch('/api/products');
  if(!res.ok)throw new Error('API error');
  P=await res.json();
 }catch{
  P=FALLBACK_PRODUCTS;
 }
 renderProducts();
}

async function loadCart(){
 try{
  const res=await fetch(`/api/cart?session_id=${encodeURIComponent(sessionId)}`);
  if(!res.ok)return;
  cart=await res.json();
  renderCart();
 }catch{}
}

async function addToCart(product){
 try{
  const res=await fetch('/api/cart',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({session_id:sessionId,product_id:product.id,quantity:1})
  });
  if(!res.ok)throw new Error('Failed');
  cart=await res.json();
  renderCart();
  toast(product.name+' added to bag');
 }catch{
  toast('Could not add item to bag');
 }
}

function renderCart(){
 bag=cart.reduce((sum,x)=>sum+x.quantity,0);
 $('#bagCount').textContent=bag;
 $('#cartItems').innerHTML=cart.length?cart.map(x=>`
 <article class="cart-row"><img src="${x.image_url}" alt="${x.name}">
 <div><h3>${x.name}</h3><small>${fmt(x.price)}</small><div class="qty"><button data-action="minus" data-id="${x.id}" data-qty="${x.quantity}" aria-label="Decrease quantity">−</button><span>${x.quantity}</span><button data-action="plus" data-id="${x.id}" data-qty="${x.quantity}" aria-label="Increase quantity">+</button></div></div>
 <div><strong>${fmt(x.amount)}</strong><br><button class="remove-cart" data-action="remove" data-id="${x.id}">Remove</button></div></article>`).join(''):'<p class="empty-cart">Your bag is empty</p>';
 $('#cartTotal').textContent=fmt(cart.reduce((sum,x)=>sum+Number(x.amount),0));
}

function openCart(){$('#cartDrawer').classList.add('open');$('#cartOverlay').classList.add('show');$('#cartDrawer').setAttribute('aria-hidden','false');document.body.classList.add('modal-open');$('#closeCart').focus()}
function closeCart(){$('#cartDrawer').classList.remove('open');$('#cartOverlay').classList.remove('show');$('#cartDrawer').setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
$('#bagBtn').onclick=openCart;$('#closeCart').onclick=closeCart;$('#cartOverlay').onclick=closeCart;

$('#cartItems').onclick=async e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const id=b.dataset.id,action=b.dataset.action,qty=Number(b.dataset.qty||1);
 try{
  let res;
  if(action==='remove'){
   res=await fetch(`/api/cart/${id}`,{method:'DELETE'});
  }else{
   const nextQty=action==='plus'?qty+1:qty-1;
   res=await fetch(`/api/cart/${id}`,{
    method:'PUT',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({quantity:nextQty})
   });
  }
  if(res.ok){cart=await res.json();renderCart()}
 }catch{}
};

// Checkout modal
const checkoutModal=$('#checkoutModal');
function openCheckout(){
 if(!cart.length){toast('Your bag is empty');return}
 closeCart();
 $('#checkoutErr').textContent='';
 $('#checkoutItems').innerHTML=cart.map(x=>`
  <div class="checkout-item">
   <div><strong>${x.name}</strong><small>Qty: ${x.quantity} × ${fmt(x.price)}</small></div>
   <strong>${fmt(x.amount)}</strong>
  </div>`).join('');
 $('#checkoutTotal').textContent=fmt(cart.reduce((s,x)=>s+Number(x.amount),0));
 checkoutModal.classList.add('open');checkoutModal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');
}
function closeCheckout(){checkoutModal.classList.remove('open');checkoutModal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
$('#checkoutBtn').onclick=openCheckout;
$('#closeCheckout').onclick=closeCheckout;
checkoutModal.onclick=e=>{if(e.target===checkoutModal)closeCheckout()};

$('#checkoutForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const fd=new FormData(e.target);
 const user=Object.fromEntries(fd.entries());
 $('#checkoutErr').textContent='';
 try{
  const res=await fetch('/api/orders',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({session_id:sessionId,user})
  });
  const data=await res.json();
  if(!res.ok){$('#checkoutErr').textContent=data.error||'Failed to place order';return}
  cart=[];renderCart();closeCheckout();e.target.reset();
  toast(`Order ${data.order_code} confirmed!`);
 }catch{
  $('#checkoutErr').textContent='Server error. Please try again.';
 }
});

// Quick view with focus trap
const quickModal=$('#quickModal');
function openQuick(i){
 quickIndex=i;const x=P[i];
 $('#quickImage').src=x.image_url;$('#quickImage').alt=x.name;$('#quickCategory').textContent=x.category;$('#quickTitle').textContent=x.name;$('#quickPrice').textContent=fmt(x.price);$('#quickDesc').textContent=x.description;
 quickModal.classList.add('open');quickModal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');$('#closeQuick').focus();
}
function closeQuick(){quickModal.classList.remove('open');quickModal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
$('#closeQuick').onclick=closeQuick;quickModal.onclick=e=>{if(e.target===quickModal)closeQuick()};
$('#quickAdd').onclick=()=>{const x=P[quickIndex];addToCart(x);closeQuick()};

// Navigation
const nav=$('#nav'),menu=$('#menu'),burger=$('#burger'),top=$('#top');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.innerHTML=o?'✕':'☰'};
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
menu.addEventListener('click',e=>{if(e.target.matches('a'))setMenu(false)});
let lastY=scrollY,navTick=false;
addEventListener('scroll',()=>{if(navTick)return;navTick=true;requestAnimationFrame(()=>{const y=scrollY;
 nav.classList.toggle('solid',y>60);nav.classList.toggle('hidden',y>lastY&&y>240);top.classList.toggle('show',y>600);lastY=y;
 updateProgress(y);updateParallax(y);navTick=false})},{passive:true});
top.onclick=()=>scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});

// Progress, active nav and pinned story
function updateProgress(y){const max=document.documentElement.scrollHeight-innerHeight;$('#progressBar').style.transform=`scaleX(${max>0?Math.min(y/max,1):0})`}
const sections=[...$$('main section[id]')];
const sectionObserver=new IntersectionObserver(entries=>{
 entries.forEach(e=>{if(e.isIntersecting){$$('.nav-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===('#'+e.target.id)))}})
},{rootMargin:'-35% 0px -55%',threshold:0});
sections.forEach(s=>sectionObserver.observe(s));

// Scroll reveal system
let revealObserver;
function observeReveals(){
 if(!('IntersectionObserver'in window)){$$('.reveal,.reveal-mask,.image-reveal,.line').forEach(e=>e.classList.add('in'));return}
 if(!revealObserver)revealObserver=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('in');revealObserver.unobserve(e.target)}
 }),{threshold:.12,rootMargin:'0px 0px -8%'});
 $$('.reveal,.reveal-mask,.image-reveal,.line').forEach(el=>revealObserver.observe(el));
 setTimeout(()=>{
  $$('.cols .reveal-image').forEach(el=>el.classList.add('in'));
 },350);
}

// Parallax & scroll-reactive hero slideshow (both up & down scroll)
const HERO_SLIDES=[
 {
  img:'assets/products/crimson-heritage-teapot.jpg',
  alt:'Crimson Heritage Ceramic Teapot',
  t1:'The Art of',
  t2:'Elevated Living.',
  copy:'Where exceptional craftsmanship meets timeless design. Discover heirloom porcelain made for everyday rituals.',
  overlay:'linear-gradient(100deg,rgba(14,12,10,.84) 0%,rgba(14,12,10,.58) 54%,rgba(14,12,10,.28) 100%)'
 },
 {
  img:'assets/products/cobalt-floral-dispenser.jpg',
  alt:'Cobalt Floral Ceramic Dispenser',
  t1:'Handcrafted',
  t2:'Blue Botanicals.',
  copy:'Artisanal ceramic dispensers painted with cobalt florals to bring quiet elegance to your dining table.',
  overlay:'linear-gradient(100deg,rgba(10,16,28,.84) 0%,rgba(10,16,28,.56) 54%,rgba(10,16,28,.25) 100%)'
 },
 {
  img:'assets/products/slate-horizon-mug.jpg',
  alt:'Slate Horizon Matte Mug',
  t1:'Quiet Luxury',
  t2:'In Every Sip.',
  copy:'Sculpted stoneware mugs in matte charcoal and speckled cream, balanced for warmth and comfort.',
  overlay:'linear-gradient(100deg,rgba(16,15,14,.82) 0%,rgba(16,15,14,.52) 54%,rgba(16,15,14,.22) 100%)'
 },
 {
  img:'assets/products/blush-vine-canister.jpg',
  alt:'Blush Vine Storage Canister',
  t1:'Timeless',
  t2:'Kitchen Artistry.',
  copy:'Embossed ceramic canisters with natural wood lids, designed to turn daily storage into a statement.',
  overlay:'linear-gradient(100deg,rgba(24,14,12,.84) 0%,rgba(24,14,12,.58) 54%,rgba(24,14,12,.26) 100%)'
 },
 {
  img:'assets/products/azure-bird-mug.jpg',
  alt:'Azure Bird Botanical Mug',
  t1:'Inspired by',
  t2:'Nature & Form.',
  copy:'Delicate hand-illustrated motifs on fine ceramic, crafted to make morning tea and coffee unforgettable.',
  overlay:'linear-gradient(100deg,rgba(12,15,24,.84) 0%,rgba(12,15,24,.56) 54%,rgba(12,15,24,.24) 100%)'
 }
];
let heroIdx=0,lastHeroScrollY=scrollY,heroSwapLock=false;
function applyHeroSlide(nextIdx){
 if(nextIdx===heroIdx||heroSwapLock)return;
 heroSwapLock=true;
 heroIdx=(nextIdx+HERO_SLIDES.length)%HERO_SLIDES.length;
 const s=HERO_SLIDES[heroIdx];
 const img=$('#heroImg'),ov=$('#heroOverlay'),hin=$('.hero-in');
 if(img)img.classList.add('fading');
 if(hin)hin.classList.add('text-fading');
 setTimeout(()=>{
  if(img){img.src=s.img;img.alt=s.alt;img.classList.remove('fading')}
  if($('#heroT1'))$('#heroT1').textContent=s.t1;
  if($('#heroT2'))$('#heroT2').textContent=s.t2;
  if($('#heroCopy'))$('#heroCopy').textContent=s.copy;
  if(ov)ov.style.background=s.overlay;
  if(hin)hin.classList.remove('text-fading');
  heroSwapLock=false;
 },180);
}

function updateParallax(y){
 const delta=y-lastHeroScrollY;
 if(Math.abs(delta)>=140){
  applyHeroSlide(heroIdx+(delta>0?1:-1));
  lastHeroScrollY=y;
 }
 if(mobile.matches||reduce.matches)return;
 $$('.parallax').forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){el.style.transform=`translate3d(0,${y*Number(el.dataset.speed||.08)*-1}px,0)`}});
 const hero=$('.hero');if(hero){const r=hero.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=Math.min(1,Math.max(0,-r.top/Math.max(r.height,1)));$('.hero-img').style.transform=`scale(${1.1-p*.05})`;$('.hero-title').style.transform=`translate3d(0,${p*-45}px,0)`;$('.hero-copy').style.opacity=1-p*.35}}
 const story=$('#story');if(story&&y>=story.offsetTop&&y<=story.offsetTop+story.offsetHeight-innerHeight){const progress=Math.min(1,(y-story.offsetTop)/(story.offsetHeight-innerHeight));const lines=$$('.story-line');const i=Math.min(lines.length-1,Math.floor(progress*lines.length));lines.forEach((l,k)=>l.classList.toggle('active',k===i))}
}

// Slider
const tr=$('#track'),n=tr.children.length;let idx=0,sx=0,auto;
$('#dots').innerHTML=[...tr.children].map((_,i)=>`<button aria-label="Slide ${i+1}"></button>`).join('');
function go(i){idx=(i+n)%n;tr.style.transform=`translateX(-${idx*100}%)`;$$('#dots button').forEach((d,k)=>d.classList.toggle('on',k===idx))}
$('#prev').onclick=()=>go(idx-1);$('#next').onclick=()=>go(idx+1);$$('#dots button').forEach((d,k)=>d.onclick=()=>go(k));
tr.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});tr.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)go(idx+(d<0?1:-1))},{passive:true});
go(0);if(!reduce.matches)auto=setInterval(()=>go(idx+1),6000);$('#slider').addEventListener('pointerenter',()=>clearInterval(auto));

// Newsletter
$('#newsForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#email').value.trim(),m=$('#newsMsg');if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.className='ok';m.textContent='Thank you for subscribing to Crockery Paradise.';e.target.reset()}else{m.className='err';m.textContent='Enter a valid email address, like name@example.com.'}});

// Gallery featuring the new product photography
const galImages=[
 'assets/products/cobalt-floral-dispenser.jpg',
 'assets/products/crimson-heritage-teapot.jpg',
 'assets/products/slate-horizon-mug.jpg',
 'assets/products/blush-vine-canister.jpg',
 'assets/products/golden-botanical-mug.jpg',
 'assets/products/marigold-olive-dispenser.jpg',
 'assets/products/azure-bird-mug.jpg',
 'https://images.unsplash.com/photo-1576020799627-aeac74d58064?w=500&q=75'
];
$('#gal').innerHTML=galImages.map((src,i)=>`<div class="reveal" style="--delay:${(i%4)*.08}s"><div class="image-reveal"><img loading="lazy" src="${src}" alt="Crockery Paradise product ${i+1}"></div></div>`).join('');

// Lightweight eased wheel scrolling
if(!mobile.matches&&!reduce.matches){
 let targetY=scrollY,currentY=scrollY,wheelActive=false;
 addEventListener('wheel',e=>{
  if(document.body.classList.contains('modal-open')||e.ctrlKey)return;
  e.preventDefault();
  targetY=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,targetY+e.deltaY));
  if(!wheelActive){wheelActive=true;requestAnimationFrame(easeScroll)}
 },{passive:false});
 function easeScroll(){
  currentY+=(targetY-currentY)*.115;
  scrollTo(0,currentY);
  if(Math.abs(targetY-currentY)<.5){currentY=targetY;wheelActive=false;scrollTo(0,targetY);return}
  requestAnimationFrame(easeScroll);
 }
 addEventListener('scroll',()=>{if(!wheelActive){targetY=scrollY;currentY=scrollY}},{passive:true});
}

// Magnetic buttons and cursor
if(!mobile.matches&&!reduce.matches){
 $$('.magnetic').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;el.style.transform=`translate3d(${x*.12}px,${y*.12}px,0)`},{passive:true}));
 $$('.magnetic').forEach(el=>el.addEventListener('pointerleave',()=>el.style.transform='translate3d(0,0,0)',{passive:true}));
 const dot=$('#cursorDot'),ring=$('#cursorRing');let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
 addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;dot.style.opacity=1;ring.style.opacity=1;dot.style.transform=`translate3d(${mx-2.5}px,${my-2.5}px,0)`},{passive:true});
 function cursorLoop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.transform=`translate3d(${rx-16}px,${ry-16}px,0)`;requestAnimationFrame(cursorLoop)}cursorLoop();
 $$('a,button,.card').forEach(el=>{el.addEventListener('pointerenter',()=>ring.classList.add('hover'));el.addEventListener('pointerleave',()=>ring.classList.remove('hover'))});
}

// Escape and focus trap
addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeCart();closeQuick();closeCheckout();$('#searchbar').classList.remove('open');setMenu(false)}
 if(e.key==='Tab'&&(quickModal.classList.contains('open')||checkoutModal.classList.contains('open')||$('#cartDrawer').classList.contains('open'))){
  const root=quickModal.classList.contains('open')?quickModal:checkoutModal.classList.contains('open')?checkoutModal:$('#cartDrawer');
  const f=[...root.querySelectorAll('button,a,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled);
  if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});

loadProducts();
loadCart();
observeReveals();
updateProgress(scrollY);
})();
