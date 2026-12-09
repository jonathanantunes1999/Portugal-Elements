/* Tradução PT/EN. O PT é o texto original no HTML; aqui ficam as traduções.
   Elementos com [data-i18n] / [data-i18n-ph] são traduzidos. */
(function(){
  var T={
    en:{
      hero_alt:"Terraced vineyards above the river Douro",
      shop_name:"Online shop",
      shop_kicker:"Olive oil · Vinho verde",
      shop_p:"Olive oil and vinho verde, with a catalogue and online ordering.",
      soon:"Coming soon",
      contact_h2:"Contact",
      contact_lead:"For the group, partnerships and press.",
      hero_tag:"Flavours and places of the <em>Douro.</em>",
      brands_h2:"The brands",
      brands_lead:"Family-run houses in Tabuaço, in the heart of the Douro.",
      ruis_kicker:"Stay · Tabuaço",
      ruis_p:"A boutique stay in the heart of the Douro, for those who want to stay and live the region.",
      rest_kicker:"Restaurant · Tabuaço",
      rest_p:"Regional cooking with an accent from afar, Douro wines and a view that needs no introduction."
    },
    de:{
      hero_alt:"Weinberge in Terrassen über dem Fluss Douro",
      shop_name:"Online-Shop",
      shop_kicker:"Olivenöl · Vinho Verde",
      shop_p:"Olivenöl und Vinho Verde, mit Katalog und Online-Bestellung.",
      soon:"Demnächst",
      contact_h2:"Kontakt",
      contact_lead:"Für die Gruppe, Partnerschaften und Presse.",
      hero_tag:"Geschmack und Orte des <em>Douro.</em>",
      brands_h2:"Die Marken",
      brands_lead:"Familiengeführte Häuser in Tabuaço, im Herzen des Douro.",
      ruis_kicker:"Unterkunft · Tabuaço",
      ruis_p:"Boutique-Unterkunft im Herzen des Douro, für alle, die bleiben und die Region erleben möchten.",
      rest_kicker:"Restaurant · Tabuaço",
      rest_p:"Regionale Küche mit einem Akzent aus der Ferne, Weine vom Douro und eine Aussicht, die keiner Vorstellung bedarf."
    },
    es:{
      hero_alt:"Viñedos en terrazas sobre el río Duero",
      shop_name:"Tienda online",
      shop_kicker:"Aceite · Vinho verde",
      shop_p:"Aceite de oliva y vinho verde, con catálogo y pedidos online.",
      soon:"Próximamente",
      contact_h2:"Contacto",
      contact_lead:"Para hablar con el grupo, colaboraciones y prensa.",
      hero_tag:"Sabores y lugares del <em>Duero.</em>",
      brands_h2:"Las marcas",
      brands_lead:"Casas familiares en Tabuaço, en el corazón del Duero.",
      ruis_kicker:"Alojamiento · Tabuaço",
      ruis_p:"Alojamiento boutique en el corazón del Duero, para quien quiere quedarse y vivir la región.",
      rest_kicker:"Restaurante · Tabuaço",
      rest_p:"Cocina regional con acento de fuera, vinos del Duero y unas vistas que no necesitan presentación."
    },
    fr:{
      hero_alt:"Vignes en terrasses au-dessus du fleuve Douro",
      shop_name:"Boutique en ligne",
      shop_kicker:"Huile d'olive · Vinho verde",
      shop_p:"Huile d'olive et vinho verde, avec catalogue et commande en ligne.",
      soon:"Bientôt",
      contact_h2:"Contact",
      contact_lead:"Pour joindre le groupe, partenariats et presse.",
      hero_tag:"Saveurs et lieux du <em>Douro.</em>",
      brands_h2:"Les marques",
      brands_lead:"Des maisons familiales à Tabuaço, au cœur du Douro.",
      ruis_kicker:"Hébergement · Tabuaço",
      ruis_p:"Hébergement boutique au cœur du Douro, pour ceux qui veulent s'attarder et vivre la région.",
      rest_kicker:"Restaurant · Tabuaço",
      rest_p:"Cuisine régionale avec un accent d'ailleurs, vins du Douro et une vue qui n'a pas besoin de présentation."
    }
  };
  var originals=null;
  function collect(){
    originals={};
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      if(!(k in originals)) originals[k]=el.innerHTML;
    });
    originals.__alt={};
    document.querySelectorAll('[data-i18n-alt]').forEach(function(el){originals.__alt[el.getAttribute('data-i18n-alt')]=el.getAttribute('alt');});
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
    document.querySelectorAll('[data-i18n-alt]').forEach(function(el){
      var k=el.getAttribute('data-i18n-alt');
      var txt=code==='pt'?originals.__alt[k]:T[code][k];
      if(txt) el.setAttribute('alt',txt);
    });
    document.documentElement.lang=code;
  }
  window.I18N={apply:apply,has:function(c){return c==='pt'||!!T[c];}};
})();
