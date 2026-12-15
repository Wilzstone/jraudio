/** JR Audio Stage Preview contact gate v2.2.
 * Opens the preview after a non-empty name and a WhatsApp number matching the server rule.
 */
(function(){
 function init(){
  const form=document.querySelector('[data-stage-contact-form]');
  if(!form)return;
  const name=form.querySelector('[name="nama_pelanggan"]');
  const phone=form.querySelector('[name="no_hp"]');
  const stage=form.querySelector('#jr-stage-preview');
  const hint=form.querySelector('[data-stage-gate-hint]');
  if(!name || !phone || !stage)return;
  const phonePattern=/^(?:\+?62|0)[0-9]{8,13}$/;
  let opened=!stage.hidden;
  function check(){
   const nameReady=name.value.trim().length>0;
   const phoneReady=phonePattern.test(phone.value.trim());
   if(nameReady && phoneReady && !opened){
    opened=true;
    stage.hidden=false;
    stage.setAttribute('aria-hidden','false');
    if(hint)hint.hidden=true;
    stage.dispatchEvent(new CustomEvent('jr:stage-preview-visible',{bubbles:true}));
   }
  }
  name.addEventListener('input',check);
  phone.addEventListener('input',check);
  name.addEventListener('change',check);
  phone.addEventListener('change',check);
  check();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();
