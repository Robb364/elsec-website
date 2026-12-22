/* ELSEC — gedeelde code voor de website én de bouwer (admin).
   Alles wat op de pagina komt wordt als tekst geplaatst, nooit als HTML. */
(function(){
'use strict';

/* ===== VASTE GEGEVENS — niet aanpasbaar via de bouwer ===== */
var KEY = "ded2e640-3b3c-4b65-9e38-d6297cec7122";
var CONTACT = { naam:"Nico Hermans", email:"elsec.nico@gmail.com", regio:"Vlaams-Brabant", btw:"BE 0837.524.625", telefoon:"" };
var BEDRIJF = "ELSEC";
/* ========================================================== */

var TYPES = {
  hero:      { naam:'Bovenaan', icoon:'⭐', vast:true },
  tekst:     { naam:'Tekst', icoon:'📝', uitleg:'Een titel met een stuk tekst eronder.',
               nieuw:function(){ return {titel:'Nieuwe titel', tekst:'Typ hier je tekst.'}; } },
  tekstfoto: { naam:'Tekst met foto', icoon:'🖼️', uitleg:'Een stuk tekst met een foto ernaast.',
               nieuw:function(){ return {titel:'Nieuwe titel', tekst:'Typ hier je tekst.', foto:'', kant:'rechts'}; } },
  kaartjes:  { naam:'Kaartjes', icoon:'🗂️', uitleg:'Kaartjes naast elkaar, bijvoorbeeld voor diensten.',
               nieuw:function(){ return {titel:'Nieuwe titel', sub:'', items:[{titel:'Eerste kaartje',tekst:'Uitleg'},{titel:'Tweede kaartje',tekst:'Uitleg'}]}; },
               lijsten:{ items:function(){ return {titel:'',tekst:''}; } } },
  slideshow: { naam:'Slideshow', icoon:'🎞️', uitleg:"Foto's die één voor één voorbijkomen.",
               nieuw:function(){ return {titel:'Nieuwe slideshow', sub:'', fotos:[], seconden:6}; } },
  galerij:   { naam:'Fotogalerij', icoon:'📷', uitleg:"Meerdere foto's naast elkaar.",
               nieuw:function(){ return {titel:"Foto's", fotos:[]}; } },
  lijst:     { naam:'Lijst met vinkjes', icoon:'✅', uitleg:'Korte puntjes, bijvoorbeeld "Waarom Elsec?".',
               nieuw:function(){ return {titel:'Waarom Elsec?', items:['Eerste punt','Tweede punt']}; },
               lijsten:{ items:function(){ return ''; } } },
  citaat:    { naam:'Citaat', icoon:'💬', uitleg:'Een uitspraak van een tevreden klant.',
               nieuw:function(){ return {tekst:'Heel tevreden van het werk!', naam:'Een klant'}; } },
  oproep:    { naam:'Oproep met knop', icoon:'📣', uitleg:'Een korte boodschap met een knop naar het contactformulier.',
               nieuw:function(){ return {titel:'Vragen?', tekst:'Neem gerust contact op.', knop:'Naar het formulier'}; } },
  contact:   { naam:'Contact', icoon:'🔒', vast:true }
};

/* ---------- kleine hulpjes ---------- */
function h(tag, attrs){
  var el = document.createElement(tag), k, i, c;
  if(attrs) for(k in attrs){
    var v = attrs[k];
    if(v==null || v===false) continue;
    if(k==='class') el.className = v; else if(k==='text') el.textContent = v; else el.setAttribute(k, v===true ? '' : v);
  }
  for(i=2;i<arguments.length;i++){ c = arguments[i]; if(c==null || c===false) continue; el.appendChild(typeof c==='string' ? document.createTextNode(c) : c); }
  return el;
}
function voeg(ouder){ for(var i=1;i<arguments.length;i++){ var c=arguments[i]; if(c!=null && c!==false) ouder.appendChild(typeof c==='string' ? document.createTextNode(c) : c); } return ouder; }
function str(v){ return typeof v==='string' ? v : (typeof v==='number' ? String(v) : ''); }
function schoon(v){ return str(v).replace(/\r/g,'').trim(); }
function obj(v){ return (v && typeof v==='object' && !Array.isArray(v)) ? v : {}; }
function arr(v){ return Array.isArray(v) ? v : []; }
function uid(){ return 'b' + Math.random().toString(36).slice(2,8); }
function fotoOk(s){ s = schoon(s); return /^(\/?media\/|data:image\/)/.test(s) ? s : ''; }
function cssUrl(s){ return 'url("' + String(s).replace(/["\\()\s]/g, function(c){ return '%' + c.charCodeAt(0).toString(16).padStart(2,'0'); }) + '")'; }
function lees(o, pad){ return String(pad).split('.').reduce(function(a,k){ return a==null ? a : a[k]; }, o); }
function zet(o, pad, w){ var d = String(pad).split('.'), l = d.pop(); var doel = d.reduce(function(a,k){ return a==null ? a : a[k]; }, o); if(doel!=null) doel[l] = w; }

/* ---------- inhoud nakijken en in vorm zetten ---------- */
function nFotos(a){ return arr(a).map(function(x){ x=obj(x); return {src:fotoOk(x.src), onderschrift:schoon(x.onderschrift)}; }).filter(function(x){ return x.src; }); }
function nBlok(b){
  b = obj(b);
  if(!Object.prototype.hasOwnProperty.call(TYPES, b.type)) return null;
  var o = { type:b.type, id:(/^[a-z][a-z0-9-]{0,30}$/i.test(str(b.id)) ? b.id : uid()), menu:schoon(b.menu).slice(0,24),
            achtergrond:(['wit','grijs','kleur'].indexOf(b.achtergrond)>=0 ? b.achtergrond : 'wit') };
  function T(k){ o[k] = schoon(b[k]); }
  switch(b.type){
    case 'hero': T('titel'); T('tekst'); T('knop1'); T('knop2'); o.foto = fotoOk(b.foto); break;
    case 'tekst': T('titel'); T('tekst'); break;
    case 'tekstfoto': T('titel'); T('tekst'); o.foto = fotoOk(b.foto); o.kant = (b.kant==='links' ? 'links' : 'rechts'); break;
    case 'kaartjes': T('titel'); T('sub'); o.items = arr(b.items).filter(function(x){ return x && typeof x==='object'; }).map(function(x){ return {titel:schoon(x.titel), tekst:schoon(x.tekst)}; }); break;
    case 'slideshow': T('titel'); T('sub'); o.fotos = nFotos(b.fotos); var s = Number(b.seconden); o.seconden = (s>=2 && s<=20) ? Math.round(s) : 6; break;
    case 'galerij': T('titel'); o.fotos = nFotos(b.fotos); break;
    case 'lijst': T('titel'); o.items = arr(b.items).map(schoon); break;
    case 'citaat': T('tekst'); T('naam'); break;
    case 'oproep': T('titel'); T('tekst'); T('knop'); break;
    case 'contact': T('titel'); T('sub'); break;
  }
  return o;
}
/* Oude indeling (losse velden) omzetten naar blokken */
function migreer(d){
  var t = obj(d.titels), hr = obj(d.hero), toon = obj(d.toon), uit = [];
  uit.push({type:'hero', id:'top', titel:schoon(hr.titel)||'Elektriciteitswerken waar u op kan rekenen', tekst:d.slogan,
            knop1:schoon(hr.knop1)||'Vrijblijvende offerte', knop2:schoon(hr.knop2)||'Bekijk diensten'});
  if(schoon(d.intro) && toon.over!==false)
    uit.push({type:'tekst', id:'over', menu:'Over', titel:schoon(t.over)||'Over Elsec', tekst:d.intro});
  if(arr(d.diensten).length && toon.diensten!==false)
    uit.push({type:'kaartjes', id:'diensten', menu:'Diensten', achtergrond:'grijs', titel:schoon(t.diensten)||'Onze diensten',
              sub:schoon(t.diensten_sub)||'Eén aanspreekpunt voor al uw elektrowerk — van klein tot groot.', items:d.diensten});
  if(arr(d.slides).length && toon.realisaties!==false)
    uit.push({type:'slideshow', id:'werk', menu:'Realisaties', titel:schoon(t.realisaties)||'Realisaties',
              sub:schoon(t.realisaties_sub)||'Een greep uit recent uitgevoerde installaties.', seconden:d.slideshow_seconden,
              fotos:arr(d.slides).map(function(s){ s=obj(s); return {src:s.afbeelding, onderschrift:s.onderschrift}; })});
  arr(d.extra_blokken).forEach(function(b,i){ b=obj(b);
    if(!schoon(b.titel) && !schoon(b.tekst)) return;
    uit.push({type:(fotoOk(b.foto) ? 'tekstfoto' : 'tekst'), titel:b.titel, tekst:b.tekst, foto:b.foto, achtergrond:(i%2===0 ? 'grijs' : 'wit')});
  });
  uit.push({type:'contact', id:'contact', menu:'Contact', titel:schoon(t.contact)||'Contact',
            sub:schoon(t.contact_sub)||'Vragen of een offerte nodig? Vul gerust het formulier in.'});
  return uit;
}
function normaliseer(d){
  d = obj(d);
  var s = obj(d.stijl), m = obj(d.melding), stijl = {};
  if(/^#[0-9a-f]{6}$/i.test(str(s.hoofdkleur))) stijl.hoofdkleur = s.hoofdkleur.toLowerCase();
  if(/^#[0-9a-f]{6}$/i.test(str(s.accentkleur))) stijl.accentkleur = s.accentkleur.toLowerCase();
  stijl.lettertype = (['modern','klassiek','rond'].indexOf(s.lettertype)>=0 ? s.lettertype : 'modern');
  stijl.hoeken = (s.hoeken==='recht' ? 'recht' : 'afgerond');
  var blokken = (Array.isArray(d.blokken) ? d.blokken : migreer(d)).map(nBlok).filter(Boolean);
  var hero = blokken.filter(function(b){ return b.type==='hero'; })[0] ||
             nBlok({type:'hero', id:'top', titel:'Elektriciteitswerken waar u op kan rekenen', knop1:'Vrijblijvende offerte'});
  var contact = blokken.filter(function(b){ return b.type==='contact'; })[0] ||
             nBlok({type:'contact', id:'contact', menu:'Contact', titel:'Contact', sub:'Vragen of een offerte nodig? Vul gerust het formulier in.'});
  blokken = [hero].concat(blokken.filter(function(b){ return b.type!=='hero' && b.type!=='contact'; }), [contact]);
  var gezien = {};
  blokken.forEach(function(b){ while(gezien[b.id]) b.id = uid(); gezien[b.id] = true; });
  return { versie:2, melding:{aan:m.aan===true, tekst:schoon(m.tekst)}, stijl:stijl, blokken:blokken };
}

/* ---------- kleuren: altijd leesbaar, welke kleur er ook gekozen wordt ---------- */
function rgb(x){ var m = /^#?([0-9a-f]{6})$/i.exec(String(x||'').trim()); if(!m) return null; var n = parseInt(m[1],16); return [n>>16&255, n>>8&255, n&255]; }
function hex(c){ return '#' + c.map(function(v){ return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0'); }).join(''); }
function meng(c,d,p){ return c.map(function(v,i){ return v + (d[i]-v)*p; }); }
function licht(c){ var f = c.map(function(v){ v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }); return .2126*f[0] + .7152*f[1] + .0722*f[2]; }
function opKleur(c){ return licht(c)>0.42 ? '#1c2531' : '#ffffff'; }
function stijl(s){
  s = obj(s);
  var r = document.documentElement.style;
  var hoofd = rgb(s.hoofdkleur) || [31,58,95], accent = rgb(s.accentkleur) || [245,181,10];
  r.setProperty('--blauw', hex(hoofd));
  r.setProperty('--blauw-licht', hex(meng(hoofd,[255,255,255],.28)));
  r.setProperty('--op-hoofd', opKleur(hoofd));
  var kop = hoofd, n = 0;
  while(licht(kop)>0.18 && n++<12) kop = meng(kop,[0,0,0],.15);   // titels op een lichte achtergrond leesbaar houden
  r.setProperty('--kop', hex(kop));
  r.setProperty('--geel', hex(accent));
  r.setProperty('--op-accent', opKleur(accent));
  var fonts = { modern:'"Segoe UI",system-ui,-apple-system,Arial,sans-serif', klassiek:'Georgia,"Times New Roman",serif', rond:'"Trebuchet MS",Verdana,sans-serif' };
  r.setProperty('--font', fonts[s.lettertype] || fonts.modern);
  r.setProperty('--radius', s.hoeken==='recht' ? '0px' : '14px');
  r.setProperty('--knop-radius', s.hoeken==='recht' ? '4px' : '999px');
}

/* ---------- de pagina opbouwen ---------- */
var timers = [];
function bouwPagina(root, model, opt){
  opt = opt || {};
  var bewerk = !!opt.bewerk, bron = opt.bron || function(s){ return s; };
  timers.forEach(clearInterval); timers = [];
  stijl(model.stijl);
  root.textContent = '';

  var contactBlok = model.blokken[model.blokken.length-1];
  var secties = [], getoond = {};
  model.blokken.forEach(function(b,i){
    var el = bouwBlok(b, i);
    if(el){ secties.push(el); getoond[b.id] = true; }
  });

  if(model.melding.aan && model.melding.tekst) root.appendChild(h('div',{class:'melding', text:model.melding.tekst}));

  var links = h('nav',{class:'nav-links'});
  model.blokken.forEach(function(b){ if(b.menu && b.type!=='hero' && getoond[b.id] && links.children.length<6) links.appendChild(h('a',{href:'#'+b.id, text:b.menu})); });
  root.appendChild(h('header',{class:'sitekop'}, h('div',{class:'wrap nav'},
    h('a',{href:'#', class:'logo', text:BEDRIJF}), links,
    h('a',{href:'#'+contactBlok.id, class:'nav-cta', text:'Vraag offerte'}))));

  secties.forEach(function(s){ root.appendChild(s); });

  root.appendChild(h('footer',{class:'sitevoet'}, h('div',{class:'wrap'},
    h('p',{text:'© ' + new Date().getFullYear() + ' ' + BEDRIJF + ' — ' + CONTACT.naam + ' · BTW ' + CONTACT.btw}))));

  function bouwBlok(b, i){
    function veld(tag, klas, pad, o){
      o = o || {};
      var w = str(lees(b, pad));
      if(!bewerk && !w.trim()) return null;
      var el = h(tag, {class:klas||null, 'data-veld':pad, 'data-ph':o.ph||'Typ hier…', 'data-multi':o.multi ? '1' : null});
      el.textContent = w;
      return el;
    }
    function sectie(extra){
      var sec = h('section',{class:'blok blok-'+b.type+' vlak-'+b.achtergrond+(extra||''), id:b.id, 'data-blok':String(i)});
      var wrap = h('div',{class:'wrap'}); sec.appendChild(wrap);
      return {sec:sec, wrap:wrap};
    }
    function img(src, alt, lui){ return h('img',{src:bron(src), alt:alt||'', loading:lui ? 'lazy' : null}); }
    var s;

    switch(b.type){
      case 'hero': {
        s = sectie(b.foto ? ' metfoto' : '');
        var bg = h('div',{class:'hero-bg','data-foto':'foto'});
        if(b.foto) bg.style.backgroundImage = cssUrl(bron(b.foto));
        s.sec.insertBefore(bg, s.wrap);
        var volgende = model.blokken[1] || contactBlok;
        var k1 = veld('a','btn btn-geel','knop1',{ph:'Tekst op de knop'}), k2 = veld('a','btn btn-rand','knop2',{ph:'Tweede knop (mag leeg blijven)'});
        if(k1) k1.setAttribute('href','#'+contactBlok.id);
        if(k2) k2.setAttribute('href','#'+volgende.id);
        voeg(s.wrap, veld('h1','','titel',{ph:'De grote titel'}), veld('p','slogan','tekst',{multi:true, ph:'Een zin onder de titel'}),
             (k1||k2) ? voeg(h('div',{class:'knoppen'}), k1, k2) : null);
        return s.sec;
      }
      case 'tekst': {
        if(!bewerk && !b.titel && !b.tekst) return null;
        s = sectie();
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','intro','tekst',{multi:true, ph:'Typ hier je tekst.'}));
        return s.sec;
      }
      case 'tekstfoto': {
        if(!bewerk && !b.titel && !b.tekst && !b.foto) return null;
        s = sectie();
        var metFoto = bewerk || b.foto;
        var kol = h('div',{class:(metFoto ? 'tweekolom' + (b.kant==='links' ? ' fotolinks' : '') : null)});
        voeg(kol, voeg(h('div'), veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','intro','tekst',{multi:true, ph:'Typ hier je tekst.'})));
        if(metFoto) kol.appendChild(voeg(h('div',{class:'fotovak','data-foto':'foto'}), b.foto ? img(b.foto, b.titel, true) : null));
        s.wrap.appendChild(kol);
        return s.sec;
      }
      case 'kaartjes': {
        var items = b.items.map(function(it,n){ return {it:it, n:n}; }).filter(function(x){ return bewerk || x.it.titel || x.it.tekst; });
        if(!bewerk && !items.length) return null;
        s = sectie();
        var grid = h('div',{class:'grid','data-lijst':'items'});
        items.forEach(function(x){
          grid.appendChild(voeg(h('div',{class:'kaart','data-item':'items.'+x.n}),
            voeg(h('h3'), h('span',{class:'dot'}), veld('span','','items.'+x.n+'.titel',{ph:'Titel'})),
            veld('p','','items.'+x.n+'.tekst',{multi:true, ph:'Uitleg (mag leeg blijven)'})));
        });
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','sec-sub','sub',{ph:'Een zinnetje onder de titel (mag leeg blijven)'}), grid);
        return s.sec;
      }
      case 'slideshow': {
        var fotos = b.fotos;
        if(!bewerk && !fotos.length) return null;
        s = sectie();
        var slider = h('div',{class:'slider'}), baan = h('div',{class:'slides'}), dots = h('div',{class:'dots'}), nu = 0;
        var ga = function(n){
          if(!fotos.length) return;
          nu = ((n % fotos.length) + fotos.length) % fotos.length;
          baan.style.transform = 'translateX(-' + (nu*100) + '%)';
          Array.prototype.forEach.call(dots.children, function(d,x){ d.classList.toggle('actief', x===nu); });
          slider.setAttribute('data-nu', String(nu));
        };
        fotos.forEach(function(f,n){
          var achter = h('div',{class:'bg'}); achter.style.backgroundImage = cssUrl(bron(f.src));
          baan.appendChild(voeg(h('div',{class:'slide','data-item':'fotos.'+n}), achter, img(f.src, f.onderschrift, n>0),
            veld('div','cap','fotos.'+n+'.onderschrift',{ph:'Tekst onder de foto (mag leeg blijven)'})));
          var d = h('button',{type:'button','aria-label':'Foto '+(n+1)}); d.addEventListener('click', function(){ ga(n); }); dots.appendChild(d);
        });
        slider.appendChild(baan);
        if(!fotos.length) slider.appendChild(h('div',{class:'leeg', text:"Nog geen foto's. Voeg er hieronder toe."}));
        if(fotos.length>1){
          var vorige = h('button',{type:'button',class:'pijl prev','aria-label':'Vorige',text:'‹'}), verder = h('button',{type:'button',class:'pijl next','aria-label':'Volgende',text:'›'});
          vorige.addEventListener('click', function(){ ga(nu-1); }); verder.addEventListener('click', function(){ ga(nu+1); });
          voeg(slider, vorige, verder);
        }
        slider.__ga = ga; ga(0);
        if(!bewerk && fotos.length>1) timers.push(setInterval(function(){ ga(nu+1); }, b.seconden*1000));
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','sec-sub','sub',{ph:'Een zinnetje onder de titel (mag leeg blijven)'}), slider, fotos.length>1 ? dots : null);
        return s.sec;
      }
      case 'galerij': {
        if(!bewerk && !b.fotos.length) return null;
        s = sectie();
        var gal = h('div',{class:'galerij','data-lijst':'fotos'});
        b.fotos.forEach(function(f,n){
          gal.appendChild(voeg(h('figure',{'data-item':'fotos.'+n,'data-foto':'fotos.'+n+'.src'}), img(f.src, f.onderschrift, true),
            veld('figcaption','','fotos.'+n+'.onderschrift',{ph:'Tekst onder de foto (mag leeg blijven)'})));
        });
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), gal);
        return s.sec;
      }
      case 'lijst': {
        var punten = b.items.map(function(it,n){ return {it:it, n:n}; }).filter(function(x){ return bewerk || x.it; });
        if(!bewerk && !punten.length) return null;
        s = sectie();
        var ul = h('ul',{class:'vinkjes','data-lijst':'items'});
        punten.forEach(function(x){ ul.appendChild(voeg(h('li',{'data-item':'items.'+x.n}), veld('span','','items.'+x.n,{ph:'Typ hier…'}))); });
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), ul);
        return s.sec;
      }
      case 'citaat': {
        if(!bewerk && !b.tekst) return null;
        s = sectie();
        s.wrap.appendChild(voeg(h('div',{class:'citaat'}), veld('blockquote','','tekst',{multi:true, ph:'Wat zei de klant?'}), veld('cite','','naam',{ph:'Naam van de klant'})));
        return s.sec;
      }
      case 'oproep': {
        if(!bewerk && !b.titel && !b.tekst && !b.knop) return null;
        s = sectie();
        var knop = veld('a','btn btn-geel','knop',{ph:'Tekst op de knop'});
        if(knop) knop.setAttribute('href','#'+contactBlok.id);
        s.wrap.appendChild(voeg(h('div',{class:'oproep'}), veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','intro','tekst',{multi:true, ph:'Een korte boodschap'}), knop));
        return s.sec;
      }
      case 'contact': {
        s = sectie();
        var c = CONTACT, geg = h('div',{class:'gegevens'});
        geg.appendChild(voeg(h('p'), h('strong',{text:c.naam}), h('br'), BEDRIJF + ' — eenmanszaak'));
        if(c.telefoon) geg.appendChild(voeg(h('p'), h('strong',{text:'Tel: '}), h('a',{href:'tel:'+c.telefoon.replace(/\s/g,''), text:c.telefoon})));
        geg.appendChild(voeg(h('p'), h('strong',{text:'E-mail: '}), h('a',{href:'mailto:'+c.email, text:c.email})));
        geg.appendChild(voeg(h('p'), h('strong',{text:'Werkgebied: '}), c.regio));
        geg.appendChild(voeg(h('p'), h('strong',{text:'BTW: '}), c.btw));
        var form = h('form',{class:'contactform'}), status = h('p',{class:'formstatus'});
        var rij = function(label, id, naam, type, verplicht, groot){
          form.appendChild(h('label',{for:id, text:label}));
          var inp = groot ? h('textarea',{id:id, name:naam, rows:'4', required:verplicht}) : h('input',{id:id, name:naam, type:type||'text', required:verplicht});
          if(bewerk) inp.disabled = true;
          form.appendChild(inp); return inp;
        };
        var fNaam = rij('Naam','f-naam','naam','text',true), fMail = rij('E-mail','f-email','email','email',true),
            fTel = rij('Telefoon','f-tel','telefoon','text',false), fBericht = rij('Uw vraag','f-bericht','bericht','text',true,true);
        var verstuur = h('button',{type:'submit', text:'Verstuur bericht'}); if(bewerk) verstuur.disabled = true;
        voeg(form, verstuur, status);
        if(!bewerk) form.addEventListener('submit', function(e){
          e.preventDefault();
          status.style.display = 'block'; status.style.color = '#5c6773'; status.textContent = 'Versturen…';
          var mis = function(){ status.style.color = '#c0392b'; status.textContent = 'Er ging iets mis. Probeer opnieuw of mail rechtstreeks.'; };
          fetch('https://api.web3forms.com/submit', { method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
            body: JSON.stringify({ access_key:KEY, subject:'Nieuwe aanvraag via Elsec-website', from_name:fNaam.value, name:fNaam.value,
                                   email:fMail.value, telefoon:fTel.value, bericht:fBericht.value }) })
          .then(function(r){ return r.json(); })
          .then(function(j){ if(j && j.success){ status.style.color = '#15843a'; status.textContent = 'Bedankt! Uw bericht is verstuurd.'; form.reset(); } else mis(); })
          .catch(mis);
        });
        voeg(s.wrap, veld('h2','sec-titel','titel',{ph:'Titel'}), veld('p','sec-sub','sub',{ph:'Een zinnetje onder de titel'}),
             voeg(h('div',{class:'contact-grid'}), geg, form));
        return s.sec;
      }
    }
    return null;
  }
}

window.ELSEC = { TYPES:TYPES, CONTACT:CONTACT, normaliseer:normaliseer, bouwPagina:bouwPagina, stijl:stijl, lees:lees, zet:zet, uid:uid, h:h, voeg:voeg };
})();
