(function(){
  var lang=document.getElementById('lang');
  var btn=document.getElementById('langBtn');
  var label=document.getElementById('langLabel');
  var flag=document.getElementById('langFlag');
  var items=lang.querySelectorAll('.lang__menu button');

  function select(code){
    if(!window.I18N.has(code)) code='pt';
    window.I18N.apply(code);
    label.textContent=code.toUpperCase();
    items.forEach(function(b){if(b.dataset.lang===code&&flag){var sv=b.querySelector('svg');if(sv) flag.innerHTML=sv.outerHTML;}});
    items.forEach(function(b){b.setAttribute('aria-current',String(b.dataset.lang===code));});
    try{localStorage.setItem('lang',code);}catch(e){}
  }

  btn.addEventListener('click',function(e){
    e.stopPropagation();
    var open=lang.classList.toggle('open');
    btn.setAttribute('aria-expanded',String(open));
  });
  items.forEach(function(b){
    b.addEventListener('click',function(){
      select(b.dataset.lang);
      lang.classList.remove('open');
      btn.setAttribute('aria-expanded','false');
    });
  });
  document.addEventListener('click',function(){lang.classList.remove('open');btn.setAttribute('aria-expanded','false');});

  var saved=null;
  try{saved=localStorage.getItem('lang');}catch(e){}
  if(saved&&saved!=='pt') select(saved);
})();

/* entrada das marcas ao entrar no ecrã */
(function(){
  var rows=document.querySelectorAll('.brand');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)||!rows.length) return;
  document.documentElement.classList.add('js');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){
        var i=Array.prototype.indexOf.call(rows,e.target);
        e.target.style.transitionDelay=(i*70)+'ms';
        e.target.classList.add('in');io.unobserve(e.target);
      }
    });
  },{threshold:.15});
  rows.forEach(function(r){io.observe(r);});
})();
