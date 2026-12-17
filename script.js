(function(){
  document.getElementById('yr').textContent=new Date().getFullYear();
  var hdr=document.getElementById('hdr'),btn=document.getElementById('menuBtn'),nav=document.getElementById('nav');
  function setMenu(o){hdr.classList.toggle('nav-open',o);btn.setAttribute('aria-expanded',o?'true':'false');}
  btn.addEventListener('click',function(){setMenu(btn.getAttribute('aria-expanded')!=='true');});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A')setMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){setMenu(false);btn.focus();}});
  addEventListener('resize',function(){if(innerWidth>720)setMenu(false);});

  var bar=document.getElementById('bar'),totop=document.getElementById('toTop'),h=document.documentElement,tick=false;
  function upd(){var m=h.scrollHeight-h.clientHeight;bar.style.width=(m>0?h.scrollTop/m*100:0)+'%';totop.classList.toggle('show',h.scrollTop>700);tick=false;}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});upd();

  var toast=document.getElementById('toast'),tt;
  function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show');},1800);}
  document.getElementById('copyBtn').addEventListener('click',function(){
    var v=this.getAttribute('data-copy');
    function fallback(){var a=document.createElement('textarea');a.value=v;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(a);say(ok?'Email copied':'Copy failed. Select the email and copy it.');}
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(v).then(function(){say('Email copied');},fallback);}else{fallback();}
  });

  if('IntersectionObserver' in window){
    var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      nav.querySelectorAll('a').forEach(function(a){a.removeAttribute('aria-current');});
      var a=nav.querySelector('a[href="#'+e.target.id+'"]');if(a)a.setAttribute('aria-current','true');
    }});},{rootMargin:'-45% 0px -50% 0px'});
    ['services','work','experience','about','contact'].forEach(function(id){var s=document.getElementById(id);if(s)spy.observe(s);});
    var flows=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');flows.unobserve(e.target);}});},{threshold:.5});
    document.querySelectorAll('.proj').forEach(function(p){flows.observe(p);});
  }else{document.querySelectorAll('.proj').forEach(function(p){p.classList.add('in');});}
})();
