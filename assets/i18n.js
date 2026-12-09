/* Tradução PT/EN. O PT é o texto original no HTML; aqui ficam as traduções.
   Elementos com [data-i18n] / [data-i18n-ph] são traduzidos. */
(function(){
  var T={
    en:{
      hero_h1:"Flavours and places of the <span class='accent'>Douro.</span>",
      hero_sub:"A family group of brands, in Tabuaço.",
      feat_h2:"Featured",
      ruis_kicker:"Stay · Tabuaço · Douro",
      ruis_p:"A boutique stay in the heart of the Douro, for those who want to stay and live the region.",
      ruis_cta:"Visit the site →",
      rest_h2:"The restaurant",
      rest_kicker:"Restaurant · Tabuaço · since 2003",
      rest_p:"Regional cooking with an accent from afar, Douro wines and a view that needs no introduction.",
      rest_cta:"Visit the site →"
    }
  };
  var originals=null;
  function collect(){
    originals={};
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      if(!(k in originals)) originals[k]=el.innerHTML;
    });
    originals.__ph={};
    document.querySelectorAll('[data-i18n-ph]').forEach(function(el){
      originals.__ph[el.getAttribute('data-i18n-ph')]=el.getAttribute('placeholder');
    });
  }
  function apply(code){
    if(code!=='pt'&&!T[code]) return;
    if(!originals) collect();
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      var txt=code==='pt'?originals[k]:T[code][k];
      if(txt!==undefined) el.innerHTML=txt;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function(el){
      var k=el.getAttribute('data-i18n-ph');
      var txt=code==='pt'?originals.__ph[k]:T[code][k];
      if(txt!==undefined&&txt!==null) el.setAttribute('placeholder',txt);
    });
    document.documentElement.lang=code;
  }
  window.I18N={apply:apply,has:function(c){return c==='pt'||!!T[c];}};
})();
