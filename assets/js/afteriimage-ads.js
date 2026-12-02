(() => {
  'use strict';
  // Enable after the site is Ready and its certified consent messages are published in AdSense.
  const adsEnabled = false;
  const path = location.pathname;
  const editorial = /^\/(afteriimage|stories|anatomy)(\/|$)/.test(path);
  const adFree = /^\/afteriimage\/(about|submissions|quizzes\/attraction-and-identity)(\/|$)/.test(path);
  const slot = document.querySelector('[data-editorial-ad]');
  if (!adsEnabled || !editorial || adFree || !slot) return;

  const publisher = 'ca-pub-1429790773820527';
  const request = document.createElement('script');
  request.async = true;
  request.crossOrigin = 'anonymous';
  request.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisher;
  request.addEventListener('load', () => {
    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle';
    ad.dataset.adClient = publisher;
    ad.dataset.adSlot = '1146268467';
    ad.dataset.adFormat = 'auto';
    ad.dataset.fullWidthResponsive = 'true';
    slot.append(ad);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, { once: true });
  document.head.append(request);
})();
