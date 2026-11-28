/* Existing owner pixel only; no purchase event or personal data. */
(() => {
 const emit = (name, data) => {
  window.dispatchEvent(new CustomEvent('lina:offer-event', {detail:{name,...data}}));
  if (typeof window.fbq === 'function') window.fbq('trackCustom', name, {...data,revision:'single-pack-upgrade-v1'});
 };
 window.addEventListener('lina:offer-action', e => {
  const {name,...data} = e.detail;
  emit(name,data);
 });
 const offer = document.getElementById('oferta');
 if (offer && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
   if (entries.some(e => e.isIntersecting)) {emit('OfferSectionViewed',{}); observer.disconnect();}
  }, {threshold:0.15});
  observer.observe(offer);
 }
})();
