/* Tenmei Mori icon compatibility layer.
 * Lucide 1.96.0 SVG symbols are self-hosted in assets/icons/lucide-sprite.svg.
 * Bootstrap Icons remain available for brand marks, filled variants and unmapped legacy icons.
 */
(function () {
  'use strict';

  var SPRITE = '/assets/icons/lucide-sprite.svg#tm-icon-';
  var ICON_MAP = Object.freeze({
    'bi-house-door': 'house',
    'bi-box-seam': 'package',
    'bi-stars': 'sparkles',
    'bi-moon-stars': 'moon-star',
    'bi-shield-check': 'shield-check',
    'bi-bell': 'bell',
    'bi-journal-text': 'book-open',
    'bi-clock-history': 'clock',
    'bi-bar-chart-line': 'chart-no-axes-column',
    'bi-map': 'map',
    'bi-hourglass-split': 'hourglass',
    'bi-person': 'user-round',
    'bi-person-circle': 'user-round',
    'bi-sliders': 'sliders-horizontal',
    'bi-sliders2': 'sliders-horizontal',
    'bi-translate': 'languages',
    'bi-activity': 'activity',
    'bi-code-slash': 'code',
    'bi-info-circle': 'info',
    'bi-shield-lock': 'shield',
    'bi-question-circle': 'circle-question-mark',
    'bi-search': 'search',
    'bi-x-lg': 'x',
    'bi-chevron-left': 'chevron-left',
    'bi-chevron-right': 'chevron-right',
    'bi-arrow-right': 'arrow-right',
    'bi-flower1': 'flower-2',
    'bi-sun': 'sun',
    'bi-tree': 'tree-pine',
    'bi-cloud': 'cloud',
    'bi-droplet': 'droplet',
    'bi-lightning': 'zap',
    'bi-snow': 'snowflake',
    'bi-heart': 'heart',
    'bi-star': 'star',
    'bi-gem': 'gem',
    'bi-award': 'award',
    'bi-rocket-takeoff': 'rocket',
    'bi-compass': 'compass',
    'bi-calendar': 'calendar-days',
    'bi-newspaper': 'newspaper',
    'bi-image': 'image',
    'bi-controller': 'gamepad-2',
    'bi-flask': 'flask-conical',
    'bi-database': 'database',
    'bi-server': 'server',
    'bi-download': 'download',
    'bi-upload': 'upload',
    'bi-trash3': 'trash',
    'bi-pencil': 'pencil',
    'bi-clipboard-check': 'clipboard-check',
    'bi-check-circle': 'circle-check',
    'bi-x-circle': 'circle-x',
    'bi-three-dots': 'ellipsis',
    'bi-list': 'menu',
    'bi-globe2': 'globe',
    'bi-share': 'share-2',
    'bi-box-arrow-up-right': 'external-link',
    'bi-lock': 'lock',
    'bi-eye': 'eye',
    'bi-eye-slash': 'eye-off',
    'bi-bookmark-check': 'bookmark-check',
    'bi-file-earmark-text': 'file-text',
    'bi-send': 'send',
    'bi-check': 'check',
    'bi-plus-lg': 'plus',
    'bi-dash-lg': 'minus',
    'bi-arrow-clockwise': 'refresh-cw',
    'bi-gear': 'settings'
  });

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var XLINK_NS = 'http://www.w3.org/1999/xlink';
  var SVG_ONLY_ATTRS = new Set([
    'xmlns', 'viewBox', 'width', 'height', 'fill', 'stroke',
    'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'focusable'
  ]);

  function iconClass(element) {
    if (!element || !element.classList) return '';
    for (var i = 0; i < element.classList.length; i += 1) {
      var name = element.classList[i];
      if (name.indexOf('bi-') === 0) return name;
    }
    return '';
  }

  function iconName(element) {
    var legacyName = iconClass(element);
    if (!legacyName) return '';
    if (legacyName === 'bi-flower1' && element.closest('.stick-icon')) return '';
    return ICON_MAP[legacyName] || '';
  }

  function copyAttributes(source, target, skip) {
    Array.prototype.forEach.call(source.attributes, function (attribute) {
      if (!skip.has(attribute.name)) target.setAttribute(attribute.name, attribute.value);
    });
  }

  function createSvg(element, name) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    copyAttributes(element, svg, new Set(['class']));
    svg.setAttribute('class', element.className + ' tm-icon-svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '1em');
    svg.setAttribute('height', '1em');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('data-tm-icon', 'lucide');
    svg.setAttribute('data-tm-icon-name', name);
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', SPRITE + name);
    use.setAttributeNS(XLINK_NS, 'xlink:href', SPRITE + name);
    svg.appendChild(use);
    element.replaceWith(svg);
  }

  function updateSvg(svg, name) {
    if (svg.getAttribute('data-tm-icon-name') === name) return;
    var use = svg.querySelector('use');
    if (!use) {
      use = document.createElementNS(SVG_NS, 'use');
      svg.appendChild(use);
    }
    use.setAttribute('href', SPRITE + name);
    use.setAttributeNS(XLINK_NS, 'xlink:href', SPRITE + name);
    svg.setAttribute('data-tm-icon-name', name);
  }

  function restoreLegacy(svg) {
    var icon = document.createElement('i');
    copyAttributes(svg, icon, SVG_ONLY_ATTRS);
    icon.className = Array.prototype.filter.call(svg.classList, function (name) {
      return name !== 'tm-icon-svg';
    }).join(' ');
    icon.removeAttribute('data-tm-icon');
    icon.removeAttribute('data-tm-icon-name');
    svg.replaceWith(icon);
  }

  function renderOne(element) {
    if (!element || element.nodeType !== 1) return;
    if (element.tagName.toLowerCase() === 'i' && element.classList.contains('bi')) {
      var name = iconName(element);
      if (name) createSvg(element, name);
      return;
    }
    if (element.tagName.toLowerCase() === 'svg' && element.classList.contains('tm-icon-svg')) {
      var updatedName = iconName(element);
      if (updatedName) updateSvg(element, updatedName);
      else restoreLegacy(element);
    }
  }

  function refresh(root) {
    if (!root) return;
    if (root.nodeType === 1) renderOne(root);
    if (typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('i.bi, svg.tm-icon-svg').forEach(renderOne);
  }

  function onMutations(records) {
    records.forEach(function (record) {
      if (record.type === 'attributes') {
        renderOne(record.target);
        return;
      }
      record.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) refresh(node);
      });
    });
  }

  function start() {
    refresh(document);
    if (window.MutationObserver) {
      var observer = new MutationObserver(onMutations);
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class']
      });
    }
    window.addEventListener('viewchange', function () { refresh(document); });
    window.TenmeiIconSystem = Object.freeze({
      refresh: refresh,
      version: 'lucide-1.96.0',
      mappedIcons: Object.keys(ICON_MAP).length
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
