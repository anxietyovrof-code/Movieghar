/* MASTER_STAGE3_13_V478
   Additive layer: low-data/slow-net, lazy images, Live TV channel search,
   local error log, update/offline notice. No player redesign, no deletes,
   no network calls of its own. */
(function(){
'use strict';
var LS='mgMasterV478';
function logErr(msg){try{var a=JSON.parse(localStorage.getItem(LS+'Err')||'[]');a.push({t:new Date().toISOString(),m:String(msg).slice(0,200)});localStorage.setItem(LS+'Err',JSON.stringify(a.slice(-30)));}catch(e){}}
window.addEventListener('error',function(e){logErr(e.message||'error');});
window.addEventListener('unhandledrejection',function(e){logErr(e.reason||'rejection');});

function lowData(){
  try{
    var saved=localStorage.getItem(LS+'LowData');
    if(saved!==null)return saved==='1';
    var c=navigator.connection||{};
    return !!(c.saveData||/^(slow-)?2g$/.test(c.effectiveType||''));
  }catch(e){return false;}
}
function applyLowData(){
  var on=lowData();
  document.body.classList.toggle('mg-low-data',on);
  document.querySelectorAll('img').forEach(function(img,i){
    if(!img.loading)img.loading=i<8?'eager':'lazy';
    img.decoding='async';
    if(on&&img.src&&img.src.indexOf('maxresdefault')>-1&&!img.dataset.mgOrig){
      img.dataset.mgOrig=img.src;img.src=img.src.replace('maxresdefault','hqdefault');
    }else if(!on&&img.dataset.mgOrig){img.src=img.dataset.mgOrig;delete img.dataset.mgOrig;}
  });
}
var pending=false;
function schedule(){if(pending)return;pending=true;(window.requestIdleCallback||function(f){setTimeout(f,200);})(function(){pending=false;applyLowData();channelSearch();});}
new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
if(navigator.connection&&navigator.connection.addEventListener)navigator.connection.addEventListener('change',schedule);

/* Live TV channel search: filters existing channel cards in place. */
function channelSearch(){
  var grid=document.querySelector('#liveGrid,.live-grid,#channelGrid,.channel-grid');
  if(!grid||document.getElementById('mgChannelSearch'))return;
  var input=document.createElement('input');
  input.id='mgChannelSearch';input.className='mg-channel-search';input.type='search';
  input.placeholder='চ্যানেল খুঁজুন… / Search channel…';input.setAttribute('aria-label','Search Live TV channel');
  grid.parentNode.insertBefore(input,grid);
  var note=document.createElement('div');note.className='mg-empty-note';note.hidden=true;
  note.textContent='এই নামে কোনো চ্যানেল পাওয়া যায়নি।';grid.parentNode.insertBefore(note,grid.nextSibling);
  input.addEventListener('input',function(){
    var q=input.value.trim().toLowerCase(),shown=0;
    grid.querySelectorAll(':scope > *').forEach(function(card){
      var hit=!q||card.textContent.toLowerCase().indexOf(q)>-1;
      card.style.display=hit?'':'none';if(hit)shown++;
    });
    note.hidden=shown>0;
  });
}

function toast(text,btn,fn){
  var old=document.querySelector('.mg-update-toast');if(old)old.remove();
  var d=document.createElement('div');d.className='mg-update-toast';d.setAttribute('role','status');
  d.textContent=text;
  if(btn){var b=document.createElement('button');b.type='button';b.textContent=btn;b.onclick=fn;d.appendChild(b);}
  document.body.appendChild(d);setTimeout(function(){d.remove();},12000);
}
window.addEventListener('offline',function(){toast('ইন্টারনেট নেই — cache থেকে চলছে।');});
window.addEventListener('online',function(){toast('ইন্টারনেট ফিরে এসেছে ✅');});
if('serviceWorker' in navigator){
  var hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(hadController)toast('নতুন update এসেছে।','Reload',function(){location.reload();});
  });
}
/* Expose for Settings/Admin diagnostics + tests. */
window.MG_MASTER={version:'v478',lowData:lowData,
  setLowData:function(on){try{localStorage.setItem(LS+'LowData',on?'1':'0');}catch(e){}applyLowData();},
  errors:function(){try{return JSON.parse(localStorage.getItem(LS+'Err')||'[]');}catch(e){return[];}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);else schedule();
})();
