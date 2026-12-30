'use strict';
// Runs before CSS; only an explicit preference enables dark mode.
try {
  document.documentElement.dataset.theme = localStorage.getItem('dhebe-theme') === 'dark' ? 'dark' : 'light';
} catch {
  document.documentElement.dataset.theme = 'light';
}

// Decorative motion is independent of collection, research and trading state.
(() => {
  let preference='on';
  try { preference=localStorage.getItem('dhebe-motion')==='paused'?'paused':'on'; } catch { /* An in-memory pause still works. */ }
  let media=null;
  try { if(typeof window!=='undefined'&&typeof window.matchMedia==='function')media=window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { /* Unsupported preferences fail to still visuals. */ }
  if(typeof media?.matches!=='boolean')media=null;
  const controls=()=>typeof document.querySelectorAll==='function'?document.querySelectorAll('[data-motion-toggle]'):[];
  const render=()=>{
    const reduced=media?.matches===true,unavailable=!media,paused=unavailable||reduced||preference==='paused';
    document.documentElement.dataset.motion=paused?'paused':'on';
    const label=unavailable?'Motion unavailable':reduced?'Motion reduced':paused?'Resume animations':'Pause animations';
    for(const button of controls()){
      const caption=button.querySelector?.('[data-motion-label]')||button;
      caption.textContent=button.hasAttribute?.('data-motion-compact')?(unavailable?'Unavailable':reduced?'Reduced':paused?'Resume':'Pause'):label;
      button.setAttribute('aria-label',label);button.removeAttribute?.('aria-pressed');
      button.setAttribute('title',reduced?'Your device requests reduced motion.':unavailable?'Motion preferences are unavailable; decorations remain still.':`${label}. Decorative effects only.`);
      button.disabled=reduced||unavailable;
    }
  };
  const bind=()=>{
    for(const button of controls())button.addEventListener('click',()=>{
      if(!media||media.matches)return;
      preference=preference==='paused'?'on':'paused';
      try { localStorage.setItem('dhebe-motion',preference); } catch { /* Keep the current page usable without storage. */ }
      render();
    });
    render();
  };
  render();
  if((document.readyState==='loading'||!document.readyState)&&typeof document.addEventListener==='function')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
  if(typeof media?.addEventListener==='function')media.addEventListener('change',render);
  else if(typeof media?.addListener==='function')media.addListener(render);
})();
