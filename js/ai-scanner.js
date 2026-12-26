// Visual Trait Snake Identifier (Beta) — honest trait filter, no ML model.
// Filters the 326 fully profiled species (data.js SNAKES) by region/habitat
// fields and descriptive words already present in name/profile text.
// Never a photo identification, confidence score, or medical/safety verdict.
(function () {
  'use strict';
  var STATUS = 'trait-beta';
  var MODEL_ENDPOINT = null;
  var COLOR_WORDS = { green:['green'], brown:['brown','copper','bronze'], black:['black'], yellow:['yellow','gold','golden'], red:['red','crimson','scarlet'], grey:['grey','gray','greyish'], olive:['olive'], blue:['blue'] };
  var PATTERN_WORDS = { banded:['banded','bands','banding','ringed','rings'], striped:['striped','stripe','stripes','lined'], blotched:['blotched','blotches','spotted','spots','mottled','patterned','diamond','saddle'], solid:['solid','plain','uniform','unpatterned'] };
  var HEAD_WORDS = { triangular:['triangular','triangle-shaped','broad head','wide head'], hooded:['hood','hooded','cobra'], narrow:['narrow head','pointed head','pointed snout','narrow snout'], rounded:['rounded head','blunt head','blunt snout','rounded snout'] };
  var HABITAT_WORDS = { forest:['forest','jungle','woodland','rainforest'], grassland:['grassland','savanna','savannah','prairie','steppe','plain'], desert:['desert','arid','sand','dune'], wetland:['wetland','swamp','marsh','river','lake','pond','stream','aquatic','freshwater','mangrove'], mountain:['mountain','montane','highland','hill'], coastal:['coastal','marine','sea','ocean','reef','estuary'] };
  function textOf(s){return [s.name,s.scientific,s.note,s.profile,s.habitat,s.region,s.category,s.behavior].filter(Boolean).join(' ').toLowerCase();}
  function anyWord(text,words){return words.some(function(w){return text.indexOf(w)!==-1;});}
  function matches(s,f){
    f=f||{};
    var text=textOf(s);
    if(f.region){
      if(f.region==='Sea'){ if(!/sea/.test(String(s.category||'').toLowerCase())) return false; }
      else if((s.continents||[]).indexOf(f.region)===-1 && String(s.region||'').indexOf(f.region)===-1) return false;
    }
    if(f.color && !anyWord(text,COLOR_WORDS[f.color]||[f.color])) return false;
    if(f.pattern && !anyWord(text,PATTERN_WORDS[f.pattern]||[f.pattern])) return false;
    if(f.head && !anyWord(text,HEAD_WORDS[f.head]||[f.head])) return false;
    if(f.habitat && !anyWord(String(s.habitat||'').toLowerCase()+' '+text,HABITAT_WORDS[f.habitat]||[f.habitat])) return false;
    return true;
  }
  function filterSpecies(list,f){return (list||[]).filter(function(s){return matches(s,f);});}
  function identify(file){
    return {status:'unavailable',reason:'NO_VALIDATED_MODEL',fileName:file&&file.name?file.name:null,
      message:'No validated snake-identification model exists yet, so a photo cannot be identified. Use the trait filters instead.',
      warning:'Never approach, capture or handle a snake you cannot identify with certainty.',
      result:null,confidence:null,matches:[]};
  }
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function init(){
    var toggle=document.getElementById('menuToggle'),nav=document.getElementById('mainNav');
    if(toggle&&nav)toggle.addEventListener('click',function(){var open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',open?'true':'false');});
    var ids={region:'traitRegion',color:'traitColor',pattern:'traitPattern',head:'traitHead',habitat:'traitHabitat'};
    var results=document.getElementById('traitResults'),count=document.getElementById('traitCount');
    if(!results)return;
    function render(){
      var f={};Object.keys(ids).forEach(function(k){var el=document.getElementById(ids[k]);f[k]=el?el.value:'';});
      var list=(typeof SNAKES!=='undefined'?SNAKES:[]);
      var found=filterSpecies(list,f);
      if(count)count.textContent=found.length+' possible match'+(found.length===1?'':'es')+' among '+list.length+' fully profiled species — trait guide only, not an identification.';
      results.replaceChildren();
      if(!found.length){var p=document.createElement('p');p.textContent='No profiled species matched those trait words. Try removing a filter — this does not mean no such snake exists.';results.append(p);return;}
      found.slice(0,60).forEach(function(s){
        var a=document.createElement('a');a.className='trait-card';a.href='species/'+encodeURIComponent(s.slug||s.id)+'.html';
        a.innerHTML=(s.image?'<img src="'+esc(s.image)+'" alt="" loading="lazy" decoding="async">':'')+
          '<h3>'+esc(s.name)+'</h3><p><em>'+esc(s.scientific)+'</em></p>'+
          '<p><span class="profile-badge profile-full">Full Profile</span>'+(s.rating===null||s.rating===undefined?'<span class="profile-badge profile-venom-unknown">Venom Unverified</span>':'')+'</p>'+
          '<p>'+esc(s.region||'')+' · '+esc(s.habitat||'')+'</p>';
        results.append(a);
      });
      if(found.length>60){var more=document.createElement('p');more.textContent='Showing first 60 — add more traits to narrow down.';results.append(more);}
    }
    Object.keys(ids).forEach(function(k){var el=document.getElementById(ids[k]);if(el)el.addEventListener('change',render);});
    render();
  }
  window.SnakeMeniaTrait={STATUS:STATUS,matches:matches,filterSpecies:filterSpecies};
  window.SnakeMeniaAI={STATUS:'unavailable',MODEL_ENDPOINT:MODEL_ENDPOINT,identify:identify,esc:esc,
    RESULT_SCHEMA:{warning:'UNVERIFIED — do not approach, capture or handle the snake.',humanReview:true},
    PIPELINE:[{id:'capture',status:'built-ui-only'},{id:'preprocess',status:'designed'},{id:'endpoint',status:'blocked'},{id:'result',status:'designed'},{id:'review',status:'designed'}]};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
