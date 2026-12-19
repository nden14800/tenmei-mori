/*
 * 左の読書レール（.article-toc-rail）の表示を担当する。
 * - 軌道と進捗の線（--article-progress で伸びる）
 * - 今読んでいる項目に移動するつまみ（.article-toc-rail__thumb）
 * - 項目名の表示（.article-toc-rail__caption）。ホバー中の項目はその名前をプレビューする
 * 各画面の目次ビルダーが付ける .is-active / data-label を読むだけで、ビルダーには触れない。
 */
(function () {
  'use strict';

  var ticking = false;
  var parts = new WeakMap();

  function make(tag, className) {
    var node = document.createElement(tag);
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function ensureParts(rail) {
    var known = parts.get(rail);
    if (known && rail.contains(known.thumb)) return known;

    var track = make('span', 'article-toc-rail__track');
    var progress = make('span', 'article-toc-rail__progress');
    var thumb = make('span', 'article-toc-rail__thumb');
    var caption = make('span', 'article-toc-rail__caption');

    rail.insertBefore(track, rail.firstChild);
    rail.insertBefore(progress, track.nextSibling);
    rail.appendChild(thumb);
    rail.appendChild(caption);

    var state = { track: track, progress: progress, thumb: thumb, caption: caption, activeLabel: '', activeY: null };
    parts.set(rail, state);

    // ホバー中の項目名をプレビューする（離れたら現在地の項目名に戻す）
    rail.addEventListener('pointerover', function (event) {
      var link = event.target.closest ? event.target.closest('.article-toc-rail__link') : null;
      if (link) preview(rail, link);
    });
    rail.addEventListener('pointerleave', function () {
      preview(rail, null);
    });

    return state;
  }

  function setCaption(state, text, animate) {
    if (state.caption.textContent === text) return;
    state.caption.textContent = text;
    if (animate) {
      state.caption.classList.remove('is-swap');
      void state.caption.offsetWidth; // アニメーションを再始動させる
      state.caption.classList.add('is-swap');
    }
  }

  // キャプション全体が画面内に収まるよう、項目中心を基準に上下端で止める。
  // 長い見出しは複数行になるため、実測した高さで判定する（表示されていない時は単行として扱う）。
  function captionY(rail, state, centerY) {
    var railRect = rail.getBoundingClientRect();
    var height = state.caption.offsetHeight || 40;
    var desiredTop = railRect.top + centerY - height / 2;
    var maxTop = Math.max(16, window.innerHeight - 16 - height);
    var top = Math.min(Math.max(16, desiredTop), maxTop);
    return Math.round((top - railRect.top) * 10) / 10;
  }

  // 項目数が多い画面でもレール全体が画面内に収まるよう、間隔と項目高さを縮める。
  function fitRail(rail, count) {
    var available = Math.max(96, window.innerHeight - 32);
    var itemHeight = count > 0 ? Math.min(24, (available - Math.max(0, count - 1) * 2) / count) : 24;
    var gap = count > 1 ? Math.min(16, Math.max(2, (available - count * itemHeight) / (count - 1))) : 16;
    rail.style.setProperty('--toc-rail-item-h', itemHeight + 'px');
    rail.style.setProperty('--toc-rail-gap', gap + 'px');
  }

  // ホバー中の項目名は、その項目の高さに表示する。離れたら現在地の項目名へ戻す。
  function preview(rail, link) {
    var state = parts.get(rail);
    if (!state) return;
    if (link) {
      var railRect = rail.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      rail.classList.add('is-previewing');
      setCaption(state, link.getAttribute('data-label') || link.getAttribute('aria-label') || '', true);
      var y = captionY(rail, state, linkRect.top - railRect.top + linkRect.height / 2);
      state.caption.style.transform = 'translate3d(0,' + y + 'px,0)';
      state.caption.style.opacity = '1';
    } else {
      rail.classList.remove('is-previewing');
      if (state.activeY !== null) state.caption.style.transform = 'translate3d(0,' + state.activeY + 'px,0)';
      setCaption(state, state.activeLabel, true);
    }
  }

  function updateRail(rail, progress) {
    var state = ensureParts(rail);
    rail.style.setProperty('--article-progress', progress.toFixed(4));

    var links = Array.prototype.slice.call(rail.querySelectorAll('.article-toc-rail__link'));
    fitRail(rail, links.length);
    var activeIndex = -1;
    links.forEach(function (link, index) {
      if (link.classList.contains('is-active')) activeIndex = index;
    });
    links.forEach(function (link, index) {
      var passed = activeIndex > -1 && index < activeIndex;
      if (link.classList.contains('is-passed') !== passed) link.classList.toggle('is-passed', passed);
    });

    var active = links[activeIndex];
    if (!active) {
      state.thumb.style.opacity = '0';
      state.caption.style.opacity = '0';
      state.activeLabel = '';
      state.activeY = null;
      return;
    }

    // レールの座標系で、現在の項目の中心へつまみと項目名を移動する
    var railRect = rail.getBoundingClientRect();
    var linkRect = active.getBoundingClientRect();
    var centerY = linkRect.top - railRect.top + linkRect.height / 2;
    var thumbY = Math.round((centerY - 12) * 10) / 10;
    state.thumb.style.transform = 'translate3d(0,' + thumbY + 'px,0)';
    state.thumb.style.opacity = '1';

    var label = active.getAttribute('data-label') || active.getAttribute('aria-label') || '';
    if (label !== state.activeLabel) {
      state.activeLabel = label;
      if (!rail.classList.contains('is-previewing')) setCaption(state, label, true);
    }
    var y = captionY(rail, state, centerY);
    state.activeY = y;
    if (!rail.classList.contains('is-previewing')) state.caption.style.transform = 'translate3d(0,' + y + 'px,0)';
    if (!rail.classList.contains('is-previewing')) state.caption.style.opacity = '1';
  }

  function update() {
    ticking = false;
    var rails = document.querySelectorAll('.article-toc-rail');
    if (!rails.length) return;

    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    rails.forEach(function (rail) { updateRail(rail, progress); });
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
