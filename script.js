(function(){
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* Header & Mobile Menu */
  var hdr = document.getElementById('hdr');
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  var navPill = document.getElementById('navPill');
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a'));

  function setMenu(open){
    hdr.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function(){
    setMenu(btn.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function(e){
    if(e.target.tagName === 'A') setMenu(false);
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true'){
      setMenu(false);
      btn.focus();
    }
  });
  document.addEventListener('click', function(e){
    if(btn.getAttribute('aria-expanded') === 'true' && hdr.contains && !hdr.contains(e.target)){
      setMenu(false);
    }
  });
  window.addEventListener('resize', function(){
    if(window.innerWidth > 760) setMenu(false);
    movePill(nav.querySelector('a[aria-current="true"]') || navLinks[0]);
  });

  function movePill(target){
    if(!navPill || window.innerWidth <= 760){
      navLinks.forEach(function(a){ a.classList.remove('is-pill-active'); });
      return;
    }
    if(!target){
      navPill.classList.remove('is-ready');
      navLinks.forEach(function(a){ a.classList.remove('is-pill-active'); });
      return;
    }
    var w = target.offsetWidth;
    var x = target.offsetLeft;
    requestAnimationFrame(function(){
      navPill.style.width = w + 'px';
      navPill.style.transform = 'translateX(' + x + 'px)';
      navPill.classList.add('is-ready');
      navLinks.forEach(function(a){
        a.classList.toggle('is-pill-active', a === target);
      });
    });
  }
  navLinks.forEach(function(link){
    link.addEventListener('mouseenter', function(){ movePill(link); });
    link.addEventListener('focus', function(){ movePill(link); });
  });
  nav.addEventListener('mouseleave', function(){
    movePill(nav.querySelector('a[aria-current="true"]') || null);
  });
  movePill(nav.querySelector('a[aria-current="true"]') || null);
  if(document.fonts && document.fonts.ready){
    document.fonts.ready.then(function(){
      movePill(nav.querySelector('a[aria-current="true"]') || null);
    });
  }

  /* Scroll Progress, Header Shadow, Back-to-Top & Timeline Spine */
  var bar = document.getElementById('bar');
  var totop = document.getElementById('toTop');
  var expTimeline = document.getElementById('expTimeline');
  var expSpine = document.getElementById('expSpine');
  var heroGridBg = typeof document.querySelector === 'function' ? document.querySelector('.hero-grid-bg') : null;
  var docEl = document.documentElement;
  var ticking = false;

  function onScroll(){
    var maxScroll = docEl.scrollHeight - docEl.clientHeight;
    var y = docEl.scrollTop;
    bar.style.width = (maxScroll > 0 ? (y / maxScroll) * 100 : 0) + '%';
    hdr.classList.toggle('is-scrolled', y > 16);
    totop.classList.toggle('show', y > 640);

    if(heroGridBg && !reducedMotion){
      heroGridBg.style.transform = 'translate3d(0,' + Math.min(y * 0.12, 48) + 'px,0)';
    }

    if(expTimeline && expSpine){
      var rect = expTimeline.getBoundingClientRect();
      var viewH = window.innerHeight || docEl.clientHeight;
      var progress = (viewH * 0.65 - rect.top) / Math.max(rect.height, 1);
      progress = Math.max(0, Math.min(1, progress));
      expSpine.style.height = (progress * 100) + '%';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if(!ticking){
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, {passive: true});
  requestAnimationFrame(onScroll);

  /* Interactive Workbench Tabs & Subtle 3D Tilt */
  var workbench = document.getElementById('workbench');
  if(workbench){
    var tabs = Array.prototype.slice.call(workbench.querySelectorAll('.wb-tab'));
    var panes = workbench.querySelectorAll('.wb-pane');

    function activateTab(tab){
      var target = tab.getAttribute('data-tab');
      tabs.forEach(function(t){
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panes.forEach(function(pane){
        var match = pane.getAttribute('data-pane') === target;
        pane.hidden = !match;
        pane.classList.remove('is-active');
        if(match){
          void pane.offsetWidth;
          pane.classList.add('is-active');
        }
      });
    }

    tabs.forEach(function(tab, idx){
      tab.addEventListener('click', function(){ activateTab(tab); });
      tab.addEventListener('keydown', function(e){
        var next = null;
        if(e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
        else if(e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if(e.key === 'Home') next = tabs[0];
        else if(e.key === 'End') next = tabs[tabs.length - 1];
        if(next){
          e.preventDefault();
          activateTab(next);
          next.focus();
        }
      });
    });

    if(!reducedMotion && window.matchMedia('(hover: hover)').matches){
      workbench.addEventListener('mousemove', function(e){
        var r = workbench.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        workbench.style.transform = 'perspective(1000px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
      });
      workbench.addEventListener('mouseleave', function(){
        workbench.style.transform = '';
      });
    }
  }

  /* Magnetic Buttons */
  if(!reducedMotion && window.matchMedia('(hover: hover)').matches){
    document.querySelectorAll('.magnetic').forEach(function(el){
      el.addEventListener('mousemove', function(e){
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        el.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      });
      el.addEventListener('mouseleave', function(){
        el.style.transform = '';
      });
    });
  }

  /* Stack Category Filter */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var stackChips = document.querySelectorAll('.stack-chip');
  filterBtns.forEach(function(fbtn){
    fbtn.addEventListener('click', function(){
      var cat = fbtn.getAttribute('data-filter');
      filterBtns.forEach(function(b){
        var active = b === fbtn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      stackChips.forEach(function(chip){
        var show = cat === 'all' || chip.getAttribute('data-cat') === cat;
        chip.classList.toggle('is-hidden', !show);
        chip.classList.remove('is-pop');
        if(show){
          void chip.offsetWidth;
          chip.classList.add('is-pop');
        }
      });
    });
  });

  /* Contact Spotlight */
  var contactSec = document.getElementById('contact');
  var spotlight = document.getElementById('spotlight');
  if(contactSec && spotlight && !reducedMotion && window.matchMedia('(hover: hover)').matches){
    contactSec.addEventListener('mousemove', function(e){
      var r = contactSec.getBoundingClientRect();
      spotlight.style.left = (e.clientX - r.left) + 'px';
      spotlight.style.top = (e.clientY - r.top) + 'px';
    });
  }

  /* Copy Email with Morphing Label + Toast */
  var toast = document.getElementById('toast');
  var copyBtn = document.getElementById('copyBtn');
  if(copyBtn && toast){
    var copyLabel = copyBtn.querySelector('.copy-label');
    var toastTimer, copyTimer;

    function showToast(msg){
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2000);
    }
    function markCopied(ok){
      if(ok){
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied!';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function(){
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy email';
        }, 2000);
        showToast('Email copied');
      }else{
        showToast('Copy failed. Select the email and copy it.');
      }
    }
    copyBtn.addEventListener('click', function(){
      var value = this.getAttribute('data-copy');
      function fallback(){
        var a = document.createElement('textarea');
        a.value = value;
        a.setAttribute('readonly', '');
        a.style.position = 'fixed';
        a.style.opacity = '0';
        document.body.appendChild(a);
        a.select();
        var ok = false;
        try{ ok = document.execCommand('copy'); }catch(e){}
        document.body.removeChild(a);
        markCopied(ok);
      }
      if(navigator.clipboard && window.isSecureContext){
        navigator.clipboard.writeText(value).then(function(){ markCopied(true); }, fallback);
      }else{
        fallback();
      }
    });
  }

  /* Intersection Observers: Reveals & Nav Spy */
  if('IntersectionObserver' in window){
    var revealObs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-in');
          revealObs.unobserve(entry.target);
        }
      });
    }, {threshold: 0.16, rootMargin: '0px 0px -40px 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){ revealObs.observe(el); });

    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          navLinks.forEach(function(a){ a.removeAttribute('aria-current'); });
          var active = nav.querySelector('a[href="#' + entry.target.id + '"]');
          if(active){
            active.setAttribute('aria-current', 'true');
            movePill(active);
          }
        }
      });
    }, {rootMargin: '-40% 0px -52% 0px'});
    ['services','apps','work','stack','experience','about','contact'].forEach(function(id){
      var s = document.getElementById(id);
      if(s) spy.observe(s);
    });
  }else{
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('is-in'); });
  }
})();
