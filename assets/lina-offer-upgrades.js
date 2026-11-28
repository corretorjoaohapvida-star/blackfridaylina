"use strict";
(() => {
 const config = window.OFERTA_CONFIG || {};
 const values = {checkoutKit:17.9, checkoutColetivaEspecial:27.9, checkoutColetiva:37.9, checkoutUpgrade:47.9};
 function destination(key) {
  const raw = typeof config[key] === 'string' ? config[key].trim() : '';
  if (!raw) return null;
  try {const u = new URL(raw); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null;} catch {return null;}
 }
 const announce = (name, plan) => window.dispatchEvent(new CustomEvent('lina:offer-action', {detail:{name,plan,value:values[plan],currency:'BRL'}}));
 const dialogs = new Map();
 document.querySelectorAll('#coletiva-special-dialog, #colecao-upgrade-dialog').forEach(dialog => {
  let opener = null, previousOverflow = '', backdropPress = false;
  const close = () => {if (dialog.open) dialog.close();};
  dialogs.set(dialog.id, {
   open(trigger) {
    if (typeof dialog.showModal !== 'function') return false;
    if (dialog.open) return true;
    opener = trigger; previousOverflow = document.body.style.overflow;
    const notice = dialog.querySelector('[data-offer-notice]');
    notice.textContent = ''; notice.hidden = true;
    dialog.showModal(); document.body.style.overflow = 'hidden';
    dialog.querySelector('[data-special-close]').focus({preventScroll:true});
    dialog.querySelector('.special-offer-scroll').scrollTop = 0;
    return true;
   }, close
  });
  dialog.querySelector('[data-special-close]').addEventListener('click', close);
  dialog.addEventListener('close', () => {
   document.body.style.overflow = previousOverflow;
   if (opener && opener.isConnected) opener.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown', e => {
   if (e.key !== 'Tab') return;
   const items = [...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter(el => el.getAttribute('aria-disabled') !== 'true' && el.getClientRects().length);
   const first = items[0], last = items[items.length - 1];
   if (!first) {e.preventDefault(); return;}
   if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {e.preventDefault(); last.focus();}
   else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {e.preventDefault(); first.focus();}
  });
  const outside = e => {const r = dialog.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;};
  dialog.addEventListener('pointerdown', e => {backdropPress = e.target === dialog && outside(e);});
  dialog.addEventListener('click', e => {if (backdropPress && e.target === dialog && outside(e)) close(); backdropPress = false;});
 });
 document.querySelectorAll('[data-destino]').forEach(a => {
  const url = destination(a.dataset.destino);
  if (url) {a.href = url; a.removeAttribute('aria-disabled'); a.removeAttribute('title');}
  a.addEventListener('click', e => {
   const entry = a.hasAttribute('data-upgrade-trigger');
   const complete = a.hasAttribute('data-complete-upgrade-trigger');
   if (entry || complete) {
    const controller = dialogs.get(entry ? 'coletiva-special-dialog' : 'colecao-upgrade-dialog');
    if (controller && controller.open(a)) {
     e.preventDefault();
     announce(entry ? 'EntryOfferSelected' : 'CompleteOfferSelected', a.dataset.destino);
     announce(entry ? 'UpgradeOfferViewed' : 'CompleteUpgradeViewed', entry ? 'checkoutColetivaEspecial' : 'checkoutUpgrade');
     return;
    }
   }
   const resolved = destination(a.dataset.destino);
   const parent = a.closest('dialog');
   if (!resolved) {
    e.preventDefault();
    const notice = parent && parent.querySelector('[data-offer-notice]');
    if (notice) {
     notice.textContent = a.dataset.destino === 'checkoutUpgrade'
      ? 'O pagamento do upgrade ainda não está disponível. Você pode continuar com sua coleção por R$37,90 no botão abaixo.'
      : 'Este pagamento ainda não está disponível. Feche esta janela para voltar às opções.';
     notice.hidden = false;
    }
    return;
   }
   announce('CheckoutSelected', a.dataset.destino);
   if (parent) dialogs.get(parent.id)?.close();
  });
 });
})();
