/*
 * 左の読書レール（.article-toc-rail）の進捗表示。
 * - --article-progress: ページ全体のスクロール量（0〜1）。軌道の赤い線の長さに使う。
 * - .is-passed: 現在の項目より前に読んだ項目。
 * 各画面の目次ビルダーが付ける .is-active を読むだけなので、ビルダーには触れない。
 */
(function () {
  'use strict';

  var ticking = false;

  function update() {
    ticking = false;
    var rails = document.querySelectorAll('.article-toc-rail');
    if (!rails.length) return;

    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

    rails.forEach(function (rail) {
      rail.style.setProperty('--article-progress', progress.toFixed(4));

      var links = Array.prototype.slice.call(rail.querySelectorAll('.article-toc-rail__link'));
      var activeIndex = -1;
      links.forEach(function (link, index) {
        if (link.classList.contains('is-active')) activeIndex = index;
      });
      links.forEach(function (link, index) {
        var passed = activeIndex > -1 && index < activeIndex;
        if (link.classList.contains('is-passed') !== passed) {
          link.classList.toggle('is-passed', passed);
        }
      });
    });
  }

  function request() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('hashchange', request);
  document.addEventListener('DOMContentLoaded', request);

  // 目次は画面遷移のたびに作り直されるため、クラスの変化も監視する。
  var observer = new MutationObserver(request);
  observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

  request();
})();
