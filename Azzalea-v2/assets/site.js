(function(){
"use strict";
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer = window.matchMedia('(pointer:fine)').matches;

var photos = [
 ['513500290_1145798187568170_1039237124975863062_n','Encore'],
 ['513841269_1145797927568196_3481950257913460234_n','Live'],
 ['513842578_1145795244235131_1674703210526213995_n','Backstage'],
 ['513913376_1145795327568456_3695624323633286236_n','On stage'],
 ['513996064_1145797157568273_7056057741860339878_n','The crowd'],
 ['514029934_1145797527568236_5159123700235848152_n','Sound check'],
 ['514052272_1145797580901564_9120645493103333017_n','Stage lights'],
 ['514191270_1145797470901575_1900127556653215150_n','Live'],
 ['514260520_1145797337568255_4422467296364098267_n','Show'],
 ['514342003_1145798180901504_134874038068244745_n','Encore'],
 ['514349298_1145798294234826_6383730163239288595_n','Live'],
 ['514403604_1145798220901500_2994327366061130269_n','Crowd'],
 ['514405633_1145798330901489_4548752643337820382_n','Stage'],
 ['514413244_1145797504234905_2725111909648088157_n','Live'],
 ['514964812_1145797177568271_2646326262525252797_n','Finale']
];

var gGrid = document.getElementById('gGrid');
if(gGrid){
  photos.forEach(function(p,i){
    var f = document.createElement('figure');
    f.setAttribute('data-i', i);
    f.innerHTML = '<img src="assets/img/'+p[0]+'.jpg" alt="'+p[1]+'" loading="lazy">'+
      '<span class="num">'+String(i+1).padStart(2,'0')+'</span><figcaption>'+p[1]+'</figcaption>';
    gGrid.appendChild(f);
  });
}

gsap.registerPlugin(ScrollTrigger);
if(window.SplitText) gsap.registerPlugin(SplitText);

var lenis = null;
if(!reduce && window.Lenis){
  lenis = new Lenis({duration:1.15,smoothWheel:true,wheelMultiplier:.95});
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function(time){ lenis.raf(time*1000); });
  gsap.ticker.lagSmoothing(0);
}
function scrollTo(target){
  var el = document.querySelector(target);
  if(!el) return;
  if(lenis) lenis.scrollTo(el,{offset:-40});
  else el.scrollIntoView({behavior:'smooth'});
}
document.querySelectorAll('a[href^="#"]').forEach(function(a){
  a.addEventListener('click',function(e){
    var href = a.getAttribute('href');
    if(href.length>1){ e.preventDefault(); scrollTo(href); closeMenu(); }
  });
});

ScrollTrigger.create({start:'top -60',onUpdate:function(self){
  var nav = document.getElementById('nav');
  if(nav) nav.classList.toggle('scrolled', self.scroll()>60);
}});

function buildAnimations(){
  try{
    var heroWords = document.querySelectorAll('#heroH .w');
    if(heroWords.length){
      gsap.set(heroWords,{yPercent:120});
      var tl = gsap.timeline({delay:.1});
      tl.to(heroWords,{yPercent:0,duration:1.2,ease:'power4.out',stagger:.12})
        .from('.hero-meta span',{y:14,opacity:0,duration:.7,stagger:.09,ease:'power3.out'},0.3)
        .from('.profile-hero .role',{y:14,opacity:0,duration:.7,ease:'power3.out'},0.3)
        .from('.mask > span',{yPercent:110,duration:.9,ease:'power3.out',stagger:.12},'-=.7')
        .from('.profile-hero .aka',{y:16,opacity:0,duration:.7,ease:'power3.out'},'-=.5')
        .from('.profile-hero .magnet',{y:20,opacity:0,duration:.7,ease:'power3.out'},'-=.45');
    }

    if(document.querySelector('.doors')){
      gsap.from('.door',{y:90,opacity:0,duration:1.15,ease:'power3.out',stagger:.15,delay:.2});
      gsap.from('.door-names li',{y:22,opacity:0,duration:.65,ease:'power3.out',stagger:.07,delay:.65});
    }

    gsap.utils.toArray('.reveal-h').forEach(function(el){
      if(window.SplitText){
        var s = new SplitText(el,{type:'words'});
        gsap.from(s.words,{
          yPercent:115,opacity:0,duration:.9,ease:'power3.out',stagger:.05,
          scrollTrigger:{trigger:el,start:'top 86%'}
        });
      }else{
        gsap.from(el,{y:30,opacity:0,duration:.9,ease:'power3.out',
          scrollTrigger:{trigger:el,start:'top 86%'}});
      }
    });

    if(gGrid){
      gsap.from('.g-grid figure',{
        y:40,opacity:0,duration:.8,ease:'power3.out',stagger:.05,
        scrollTrigger:{trigger:'#gGrid',start:'top 85%'}
      });
    }

    if(document.querySelector('.bio')){
      gsap.from('.bio p',{y:26,opacity:0,duration:.85,ease:'power3.out',stagger:.12,
        scrollTrigger:{trigger:'.bio',start:'top 85%'}});
    }
    if(document.querySelector('.profile-side')){
      gsap.from('.profile-side > *',{y:60,opacity:0,duration:1,ease:'power3.out',stagger:.14,
        scrollTrigger:{trigger:'.profile-grid',start:'top 82%'}});
    }
    if(document.querySelector('.embed-soon')){
      gsap.from('.embed-soon',{y:50,opacity:0,duration:1,ease:'power3.out',
        scrollTrigger:{trigger:'.profile-grid',start:'top 82%'}});
    }
    if(document.querySelector('.reveal-v')){
      gsap.from('.reveal-v',{y:60,opacity:0,duration:1,ease:'power3.out',
        scrollTrigger:{trigger:'.reveal-v',start:'top 85%'}});
    }
    if(document.querySelector('.g-empty')){
      gsap.from('.g-empty',{y:40,opacity:0,duration:.9,ease:'power3.out',
        scrollTrigger:{trigger:'.g-empty',start:'top 88%'}});
    }

    gsap.utils.toArray('.side-photos figure').forEach(function(f,i){
      gsap.fromTo(f,{y:i%2?46:70},{y:i%2?-46:-70,ease:'none',
        scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}});
    });

    if(document.querySelector('#contact .actions a')){
      gsap.fromTo('#contact .actions a',{y:26,opacity:0},{y:0,opacity:1,duration:.7,stagger:.1,ease:'power3.out',
        scrollTrigger:{trigger:'#contact .actions',start:'top 90%'},
        clearProps:'transform'});
    }
    gsap.from('footer > *',{y:20,opacity:0,duration:.7,stagger:.1,
      scrollTrigger:{trigger:'footer',start:'top 96%'}});
  }catch(err){ console.warn('anim fallback',err); }
}

var introEl = document.getElementById('intro');
var introVid = document.getElementById('introVid');
var introSeen = false;
try{ introSeen = !!localStorage.getItem('azz-entered'); }catch(e){}
var entered = !introEl || introSeen;
var animsStarted = false;

var gateEl = document.getElementById('dezzGate');
var gateSeen = false;
try{ gateSeen = !!localStorage.getItem('azz-dezz-entered'); }catch(e){}
var gateActive = !!gateEl;

function startAnims(){
  if(animsStarted || !entered || gateActive) return;
  animsStarted = true;
  buildAnimations();
  ScrollTrigger.refresh();
}
function startAnimsWhenReady(){
  if(document.fonts && document.fonts.ready){
    document.fonts.ready.then(startAnims);
  }else{
    startAnims();
  }
}
function enterSite(){
  if(entered) return;
  entered = true;
  if(introEl){
    introEl.classList.add('hide');
    setTimeout(function(){ introEl.style.display='none'; },850);
  }
  try{ if(introVid) introVid.pause(); }catch(e){}
  document.body.classList.remove('lock');
  try{ localStorage.setItem('azz-entered','1'); }catch(e){}
  if(lenis) lenis.start();
  startAnimsWhenReady();
}

if(entered){
  if(introEl) introEl.style.display='none';
  startAnimsWhenReady();
}else{
  document.body.classList.add('lock');
  if(lenis) lenis.stop();
  var safety = setTimeout(enterSite, 21000);
  var skipBtn = document.getElementById('skipBtn');
  if(skipBtn){
    skipBtn.addEventListener('click',function(){
      clearTimeout(safety); enterSite();
    });
  }
  if(introEl){
    introEl.addEventListener('click',function(e){
      if(e.target.id==='skipBtn') return;
      if(introVid && introVid.muted){ introVid.muted=false; introVid.play().catch(function(){}); }
    });
  }
  if(introVid){
    introVid.addEventListener('ended',function(){ clearTimeout(safety); enterSite(); });
    introVid.addEventListener('error',function(){ clearTimeout(safety); enterSite(); });
    var pr = introVid.play(); if(pr && pr.catch) pr.catch(function(){});
  }else{
    clearTimeout(safety);
    enterSite();
  }
}

/* ============ DEZZ ENTRY GATE ============
   Enter = one random song, ONE time per visitor (server checks the IP).
   If the song was already used (or the server can't confirm), the gate never shows. */
if(gateEl){
  var API = '/.netlify/functions/entry-song';
  var songUsed = false;
  try{ songUsed = localStorage.getItem('azz-song-used')==='1'; }catch(e){}
  var gateOpened = false;
  function closeGate(instant){
    if(gateOpened) return;
    gateOpened = true;
    gateActive = false;
    document.body.classList.remove('lock');
    if(lenis) lenis.start();
    gateEl.setAttribute('aria-hidden','true');
    if(instant){ gateEl.classList.add('gone'); }
    else{ gateEl.classList.add('hide'); setTimeout(function(){ gateEl.classList.add('gone'); },850); }
    startAnimsWhenReady();
  }
  if(songUsed){
    closeGate(true);
  }else{
    document.body.classList.add('lock');
    if(lenis) lenis.stop();
    var check = fetch(API,{cache:'no-store'}).then(function(r){ return r.ok ? r.json() : {}; }).catch(function(){ return {}; });
    var timeout = new Promise(function(res){ setTimeout(function(){ res({}); },2500); });
    Promise.race([check,timeout]).then(function(d){
      if(!d || !d.eligible) closeGate(true);   // not eligible / unsure => no gate, no song
    });
    gateEl.addEventListener('click',function(){
      if(gateOpened) return;
      fetch(API,{method:'POST',cache:'no-store'})
        .then(function(r){ return r.ok ? r.json() : {}; })
        .catch(function(){ return {}; })
        .then(function(d){
          if(d && d.ok && d.src){
            try{
              var au = new Audio(d.src);
              au.play().catch(function(){});
              try{ localStorage.setItem('azz-song-used','1'); }catch(e){}
              window.__azzGate = { audio: au };
            }catch(e){}
          }
          closeGate(false);
        });
    });
  }
}

/* ============ MENU ============ */
var mm = document.getElementById('mm');
function openMenu(){ if(!mm) return; mm.classList.add('open'); mm.setAttribute('aria-hidden','false'); }
function closeMenu(){ if(!mm) return; mm.classList.remove('open'); mm.setAttribute('aria-hidden','true'); }
var menuBtn = document.getElementById('menuBtn');
var mmClose = document.getElementById('mmClose');
if(menuBtn) menuBtn.addEventListener('click', openMenu);
if(mmClose) mmClose.addEventListener('click', closeMenu);

/* ============ PORTAL DOORS ============ */
var doors = document.querySelectorAll('.door');
doors.forEach(function(d){
  d.addEventListener('click',function(e){
    if(e.target.closest('a')) return;
    doors.forEach(function(x){ if(x!==d) x.classList.remove('open'); });
    d.classList.toggle('open');
  });
});

/* ============ GALLERY LIGHTBOX ============ */
var lb = document.getElementById('lb');
var lbIndex = 0;
function openLb(i){
  if(!lb || !gGrid) return;
  var lbImg = lb.querySelector('img');
  var lbCount = document.getElementById('lbCount');
  lbIndex = (i + photos.length) % photos.length;
  lbImg.src = 'assets/img/'+photos[lbIndex][0]+'.jpg';
  lbImg.alt = photos[lbIndex][1];
  lbCount.textContent = String(lbIndex+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  lb.classList.add('open');
  lb.setAttribute('aria-hidden','false');
  if(lenis) lenis.stop();
}
function closeLb(){
  if(!lb) return;
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden','true');
  if(lenis) lenis.start();
}
if(lb && gGrid){
  gGrid.addEventListener('click',function(e){
    var fig = e.target.closest('figure');
    if(fig) openLb(parseInt(fig.getAttribute('data-i'),10));
  });
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  if(lbClose) lbClose.addEventListener('click', closeLb);
  if(lbPrev) lbPrev.addEventListener('click', function(){ openLb(lbIndex-1); });
  if(lbNext) lbNext.addEventListener('click', function(){ openLb(lbIndex+1); });
  lb.addEventListener('click', function(e){ if(e.target===lb) closeLb(); });
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') closeLb();
    if(e.key==='ArrowLeft') openLb(lbIndex-1);
    if(e.key==='ArrowRight') openLb(lbIndex+1);
  });
}

/* ============ MAGNET BUTTON ============ */
(function(){
  var m = document.getElementById('magnet');
  if(!m || m.classList.contains('off')) return;
  var mx=0,my=0,cx=0,cy=0,raf=null;
  function loop(){
    cx+=(mx-cx)*.16; cy+=(my-cy)*.16;
    m.style.transform='translate('+cx+'px,'+cy+'px)';
    if(Math.abs(mx-cx)>.3||Math.abs(my-cy)>.3) raf=requestAnimationFrame(loop);
    else raf=null;
  }
  m.addEventListener('mousemove',function(e){
    var r=m.getBoundingClientRect();
    mx=(e.clientX-(r.left+r.width/2))*.35;
    my=(e.clientY-(r.top+r.height/2))*.5;
    if(!raf) raf=requestAnimationFrame(loop);
  });
  m.addEventListener('mouseleave',function(){ mx=0;my=0; if(!raf) raf=requestAnimationFrame(loop); });
})();

/* ============ FB 3D TILT ============ */
(function(){
  if(!finePointer) return;
  var btns = document.querySelectorAll('.btn-cube,.btn-fb');
  for(var i=0;i<btns.length;i++){
    (function(b){
      var t = b.querySelector('.fb3d-tilt');
      if(!t) return;
      b.addEventListener('mousemove',function(e){
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        t.style.transform = 'rotateY(' + (x * 42) + 'deg) rotateX(' + (-y * 42) + 'deg)';
      });
      b.addEventListener('mouseleave',function(){ t.style.transform = ''; });
    })(btns[i]);
  }
})();

/* ============ CLOCK ============ */
(function(){
  var el = document.getElementById('clock'); if(!el) return;
  function tick(){
    var d = new Date();
    el.textContent = 'RA '+String(d.getHours()).padStart(2,'0')+'h '+String(d.getMinutes()).padStart(2,'0')+'m';
  }
  tick();
  setInterval(tick, 20000);
})();

})();
