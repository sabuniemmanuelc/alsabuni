(function(){
  var nav = document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  var menuBtn = document.getElementById('menuBtn');
  var panel = document.getElementById('mobilePanel');
  function closeMenu(){ panel.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); }
  menuBtn.addEventListener('click', function(){
    var open = panel.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  panel.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && panel.classList.contains('open')){ closeMenu(); menuBtn.focus(); } });
  window.toggleTl = function(btn){
    var item = btn.closest('.tl-item');
    var expanded = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(expanded));
    var detail = item.querySelector('.tl-details');
    if(detail) detail.setAttribute('aria-hidden', String(!expanded));
  };
  document.querySelectorAll('.tl-toggle').forEach(function(btn){
    btn.setAttribute('aria-expanded','false');
    var detail = btn.closest('.tl-item').querySelector('.tl-details');
    if(detail) detail.setAttribute('aria-hidden','true');
  });
  var filters = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.project-card[data-category]');
  filters.forEach(function(btn){
    btn.addEventListener('click', function(){
      var selected = btn.dataset.filter;
      filters.forEach(function(item){
        item.classList.toggle('active', item === btn);
        item.setAttribute('aria-pressed', String(item === btn));
      });
      cards.forEach(function(card){ card.hidden = selected !== 'all' && card.dataset.category !== selected; });
    });
  });
})();
