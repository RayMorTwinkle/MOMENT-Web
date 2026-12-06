(function(){
'use strict';
const $=id=>document.getElementById(id);
const controls=Array.from(document.querySelectorAll('#rail button'));
const interactive='input,select,textarea,[contenteditable="true"]';
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(e.key==='Escape'&&Moment.isStats()){e.preventDefault();Moment.back();return;}
 if(Moment.isStats()||e.target.closest(interactive))return;
 if(['1','2','3'].includes(e.key)){e.preventDefault();controls[Number(e.key)-1].click();}
 else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();$('next').click();}
 else if(e.code==='Space'&&document.body.dataset.mode==='0'&&!e.target.closest('button')){e.preventDefault();$('wordTap').click();}
});
// Prevent keyboard or assistive technology from reaching obscured controls.
const mainChildren=[...$('app').children].filter(e=>!['stats','settings'].includes(e.id));
let surface='main';
function syncOverlay(){
 const next=!$('settings').hidden?'settings':!$('stats').hidden?'stats':'main';
 if(next===surface)return;
 mainChildren.forEach(e=>e.inert=next!=='main');
 $('stats').inert=next==='settings';
 surface=next;
 const focus=next==='settings'?'settingsBack':next==='stats'?'closeStats':'statsOpen';
 $(focus).focus({preventScroll:true});
}
const observer=new MutationObserver(syncOverlay);
observer.observe($('stats'),{attributes:true,attributeFilter:['hidden']});
observer.observe($('settings'),{attributes:true,attributeFilter:['hidden']});
const haptic=document.querySelector('[data-pref=haptic]');
haptic.disabled=true;
haptic.closest('label').title='Web 版不提供原生触觉反馈';
haptic.closest('label').firstChild.textContent='轻柔触觉反馈（仅原生端）';
const note=document.createElement('p');
note.id='web-storage-note';
note.textContent='此浏览器保存个人记录；清除网站数据或使用隐私窗口可能丢失记录。不同设备暂不自动同步。';
$('settingsNotice').before(note);
const mq=matchMedia('(prefers-color-scheme: dark)');
mq.addEventListener?.('change',()=>Moment.refresh());
window.addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden)Moment.resume(false)});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
