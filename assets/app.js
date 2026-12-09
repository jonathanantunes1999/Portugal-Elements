(function(){
  var lang=document.getElementById('lang');
  var btn=document.getElementById('langBtn');
  var label=document.getElementById('langLabel');
  var items=lang.querySelectorAll('.lang__menu button');

  function select(code){
    if(!window.I18N.has(code)) code='pt';
    window.I18N.apply(code);
    label.textContent=code.toUpperCase();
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
