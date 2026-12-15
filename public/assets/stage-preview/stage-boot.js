/** JR Audio Stage Preview boot v2.3.0 — loads the saved-submission preview on the confirmation page.
 * Purely visual: never calls a database endpoint or changes the rental submission.
 */
(function(){
 function start(root){
  if(!root || root.dataset.stageBooted==='1')return;
  if(root.hidden){
   if(root.dataset.stageWaiting==='1')return;
   root.dataset.stageWaiting='1';
   const observer=new MutationObserver(()=>{
    if(!root.hidden){
     observer.disconnect();
     delete root.dataset.stageWaiting;
     start(root);
    }
   });
   observer.observe(root,{attributes:true,attributeFilter:['hidden']});
   return;
  }
  root.dataset.stageBooted='1';
  const get=(sel)=>root.querySelector(sel);
  let didFail=false;
  function fail(reason){
   if(root.dataset.stageReady==='1')return;
   didFail=true;
   root.dataset.stageReady='0';
   const preview=get('[data-stage-fallback]');if(preview)preview.hidden=false;
   const canvasHost=get('[data-stage-canvas]');if(canvasHost)canvasHost.classList.add('stage-preview-error');
   const note=get('[data-stage-fallback-note]');
   if(note)note.textContent='Mode ilustrasi 2D — susunan panggung tetap dapat dilihat.';
   const status=get('[data-stage-status]');
   if(status)status.textContent='Mode ilustrasi 2D aktif. Jika ingin 3D, periksa koneksi file JavaScript dan dukungan WebGL.';
   const bar=get('.jr-stage-preview__bar');if(bar)bar.hidden=true;
   const pill=get('.jr-stage-preview__pill');if(pill)pill.textContent='ILUSTRASI 2D';
   if(reason)console.warn('[JR Stage Preview] Beralih ke ilustrasi 2D:',reason);
  }
  window.JRStageFallback=fail;
  const url=root.getAttribute('data-stage-module');
  if(!url){fail('Alamat modul 3D tidak ditemukan.');return;}
  import(url).catch(fail);
  // The saved-submission page displays the preview immediately after the request is stored.
  window.setTimeout(()=>{if(!didFail && root.dataset.stageReady!=='1')fail('Tampilan 3D tidak siap dalam waktu wajar.');},12000);
 }
 function boot(){start(document.getElementById('jr-stage-preview'));}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
 else boot();
})();
