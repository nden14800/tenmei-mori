/* Tenmei Mori icon compatibility layer.
 * Lucide 1.96.0 SVG symbols are self-hosted in assets/icons/lucide-sprite.svg.
 * Bootstrap Icons retain legacy third-party brand glyphs; these are not substitutes for official brand asset packs.
 */
(function () {
  'use strict';

  // Resolve against the actual page URL so a <base> element or separately hosted script
  // cannot redirect the sprite to another origin.
  var SPRITE_URL = new URL('assets/icons/lucide-sprite.svg', new URL('.', document.URL)).href;
  var SPRITE = '#tm-icon-';
  var spriteReady = false;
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
    'bi-loader-circle': 'loader-circle',
    'bi-person': 'user-round',
    'bi-person-circle': 'user-round',
    'bi-sliders': 'sliders-horizontal',
    'bi-sliders2': 'sliders-horizontal',
    'bi-translate': 'languages',
    'bi-activity': 'activity',
    'bi-code-slash': 'code',
    'bi-info-circle': 'info',
    'bi-shield-lock': 'shield-lock',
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
    'bi-lamp': 'lamp',
    'bi-suit-spade': 'spade',
    'bi-fullscreen-exit': 'minimize',
    'bi-fullscreen': 'maximize',
    'bi-clipboard': 'clipboard',
    'bi-eye-slash-fill': 'eye-off',
    'bi-bookmark-check': 'bookmark-check',
    'bi-file-earmark-text': 'file-text',
    'bi-send': 'send',
    'bi-check': 'check',
    'bi-plus-lg': 'plus',
    'bi-dash-lg': 'minus',
    'bi-arrow-clockwise': 'refresh-cw',
    'bi-gear': 'settings',
    'bi-arrow-repeat': 'repeat',
    'bi-archive': 'archive',
    'bi-calendar-heart': 'calendar-heart',
    'bi-car-front-fill': 'car-front',
    'bi-bandaid-fill': 'bandage',
    'bi-layers-fill': 'layers',
    'bi-megaphone-fill': 'megaphone',
    'bi-person-check-fill': 'user-check',
    'bi-shield-shaded': 'shield',
    'bi-code-square': 'code',
    'bi-arrow-counterclockwise': 'rotate-ccw',
    'bi-arrow-down': 'arrow-down',
    'bi-arrow-left': 'arrow-left',
    'bi-arrow-up': 'arrow-up',
    'bi-arrow-up-right': 'arrow-up-right',
    'bi-arrows-angle-expand': 'expand',
    'bi-arrows-fullscreen': 'maximize',
    'bi-book': 'book-open',
    'bi-book-half': 'book-open',
    'bi-bookmark-heart': 'book-heart',
    'bi-bookmark-star': 'bookmark',
    'bi-bookmarks': 'bookmark',
    'bi-bookshelf': 'library',
    'bi-box-arrow-in-right': 'log-in',
    'bi-box-arrow-right': 'log-out',
    'bi-boxes': 'boxes',
    'bi-broadcast': 'radio-tower',
    'bi-brush-fill': 'paintbrush',
    'bi-bug': 'bug',
    'bi-calendar-event': 'calendar-days',
    'bi-calendar2-check': 'calendar-check',
    'bi-calendar3': 'calendar-days',
    'bi-card-image': 'image',
    'bi-chat-dots': 'message-circle',
    'bi-chat-heart-fill': 'message-circle-heart',
    'bi-chat-left-quote-fill': 'message-square',
    'bi-chat-quote': 'message-circle',
    'bi-chat-square-heart': 'message-square',
    'bi-chat-square-text': 'message-square',
    'bi-check-lg': 'check',
    'bi-check2': 'check',
    'bi-check2-circle': 'circle-check',
    'bi-chevron-double-left': 'chevrons-left',
    'bi-chevron-double-right': 'chevrons-right',
    'bi-chevron-down': 'chevron-down',
    'bi-chevron-up': 'chevron-up',
    'bi-circle': 'circle',
    'bi-circle-half': 'sun-moon',
    'bi-clipboard-data': 'clipboard-list',
    'bi-cloud-arrow-up': 'cloud-upload',
    'bi-cloud-check': 'cloud-check',
    'bi-cloud-haze2-fill': 'cloud-fog',
    'bi-collection': 'layers',
    'bi-cone-striped': 'traffic-cone',
    'bi-currency-yen': 'japanese-yen',
    'bi-dash-circle': 'circle-minus',
    'bi-database-fill-gear': 'database-cog',
    'bi-database-fill-up': 'database-arrow-up',
    'bi-device-ssd': 'hard-drive',
    'bi-device-ssd-fill': 'hard-drive',
    'bi-dot': 'circle-dot',
    'bi-droplet-half': 'droplet',
    'bi-egg-fried': 'egg-fried',
    'bi-envelope-check': 'mail-check',
    'bi-file-check': 'file-check',
    'bi-file-earmark-pdf': 'file-text',
    'bi-file-earmark-richtext': 'file-text',
    'bi-fire': 'flame',
    'bi-fonts': 'type',
    'bi-funnel-fill': 'funnel',
    'bi-geo-alt': 'map-pin',
    'bi-gift': 'gift',
    'bi-git': 'git-branch',
    'bi-graph-up': 'trending-up',
    'bi-graph-up-arrow': 'trending-up',
    'bi-grid-1x2': 'panels-top-left',
    'bi-grid-3x3-gap': 'grid-3x3',
    'bi-hand-index-thumb': 'pointer',
    'bi-hand-thumbs-down': 'thumbs-down',
    'bi-hand-thumbs-up': 'thumbs-up',
    'bi-hash': 'hash',
    'bi-hdd-network': 'network',
    'bi-heart-pulse': 'heart-pulse',
    'bi-hourglass': 'hourglass',
    'bi-images': 'images',
    'bi-input-cursor-text': 'text-cursor-input',
    'bi-journal-bookmark': 'book-marked',
    'bi-journal-check': 'notebook-pen',
    'bi-journal-richtext': 'notebook-text',
    'bi-journal-x': 'notebook-text',
    'bi-key': 'key',
    'bi-key-fill': 'key',
    'bi-keyboard': 'keyboard',
    'bi-laptop': 'laptop',
    'bi-layers': 'layers',
    'bi-layout-sidebar': 'panel-left',
    'bi-layout-sidebar-inset': 'panel-left',
    'bi-layout-text-window': 'panel-top',
    'bi-layout-text-window-reverse': 'panel-bottom',
    'bi-layout-wtf': 'layout-dashboard',
    'bi-lightning-charge': 'zap',
    'bi-lightning-charge-fill': 'zap',
    'bi-link-45deg': 'link',
    'bi-list-check': 'list-checks',
    'bi-list-nested': 'list-tree',
    'bi-list-ol': 'list-ordered',
    'bi-list-ul': 'menu',
    'bi-magic': 'wand-sparkles',
    'bi-megaphone': 'megaphone',
    'bi-palette': 'palette',
    'bi-pen-fill': 'pen',
    'bi-pencil-square': 'square-pen',
    'bi-people-fill': 'users',
    'bi-person-badge': 'id-card',
    'bi-person-check': 'user-check',
    'bi-person-gear': 'user-cog',
    'bi-person-lock': 'user-lock',
    'bi-person-vcard': 'contact',
    'bi-person-workspace': 'user-round-pen',
    'bi-phone-fill': 'phone',
    'bi-play-circle': 'circle-play',
    'bi-play-fill': 'play',
    'bi-plus-circle': 'circle-plus',
    'bi-qr-code': 'qr-code',
    'bi-quote': 'quote',
    'bi-save2': 'save',
    'bi-shield-exclamation': 'shield-alert',
    'bi-signpost-split': 'signpost',
    'bi-slash-circle-fill': 'circle-slash',
    'bi-sort-down': 'arrow-down-wide-narrow',
    'bi-speedometer2': 'gauge',
    'bi-tags': 'tags',
    'bi-text-paragraph': 'pilcrow',
    'bi-textarea-t': 'text-cursor',
    'bi-ticket-perforated': 'ticket',
    'bi-tools': 'wrench',
    'bi-wind': 'wind',
    'bi-window-stack': 'panels-top-left',
    'bi-x-circle-fill': 'circle-x',
    'bi-circle-fill': 'circle',
    'bi-house-door-fill': 'house',
    'bi-box-seam-fill': 'package',
    'bi-moon-stars-fill': 'moon-star',
    'bi-shield-fill-check': 'shield-check',
    'bi-bell-fill': 'bell',
    'bi-bar-chart-line-fill': 'chart-no-axes-column',
    'bi-map-fill': 'map',
    'bi-patch-check-fill': 'badge-check',
    'bi-send-fill': 'send',
    'bi-flask-fill': 'flask-conical',
    'bi-exclamation-triangle': 'triangle-alert',
    'bi-lock-fill': 'lock',
    'bi-person-vcard-fill': 'contact',
    'bi-signpost-split-fill': 'signpost',
    'bi-trophy-fill': 'trophy',
    'bi-heart-fill': 'heart',
    'bi-shield-lock-fill': 'shield-lock',
    'bi-journal-bookmark-fill': 'book-marked',
    'bi-person-plus-fill': 'user-round-plus',
    'bi-check-circle-fill': 'circle-check',
    'bi-person-fill': 'user-round',
    'bi-pencil-fill': 'pencil',
    'bi-sun-fill': 'sun-dim',
    'bi-universal-access': 'accessibility',
    'bi-caret-right-fill': 'chevron-right',
    'bi-exclamation-triangle-fill': 'triangle-alert',
    'bi-journal-code': 'code',
    'bi-exclamation-circle-fill': 'circle-alert',
    'bi-cloud-check-fill': 'cloud-check',
    'bi-eye-fill': 'eye',
    'bi-star-fill': 'star',
    'bi-question-circle-fill': 'circle-question-mark',
    'bi-book-fill': 'book-open',
    'bi-calendar-heart-fill': 'calendar-heart',
    'bi-award-fill': 'medal',
    'bi-clipboard-check-fill': 'clipboard-check',
    'bi-caret-up-fill': 'chevron-up',
    'bi-caret-down-fill': 'chevron-down',
    'bi-house-fill': 'house',
    'bi-palette-fill': 'palette',
    'bi-file-earmark-text-fill': 'file-text',
    'bi-info-circle-fill': 'info',
    'bi-person-badge-fill': 'contact',
    'bi-wrench-adjustable-circle-fill': 'wrench',
    'bi-clock-fill': 'clock',
    'bi-grid-fill': 'grid-3x3',
    'bi-bank': 'landmark',
    'bi-cloud-sun': 'cloud-sun',
    'bi-question-diamond-fill': 'circle-question-mark',
    'bi-snow2': 'snowflake',
    'bi-house-heart': 'house',
    'bi-flag-fill': 'flag',
    'bi-cloud-rain-fill': 'cloud-rain',
    'bi-coin': 'coins',
    'bi-shield-fill': 'shield',
    'bi-signpost-2-fill': 'signpost',
    'bi-person-walking': 'footprints',
    'bi-cloud-drizzle-fill': 'cloud-drizzle',
    'bi-fan': 'fan',
    'bi-flower3': 'flower-2',
    'bi-calendar-check': 'calendar-check',
    'bi-building': 'building',
    'bi-patch-question-fill': 'circle-question-mark',
    'bi-mortarboard-fill': 'graduation-cap',
    'bi-record-circle': 'circle-dot',
    'bi-dice-5-fill': 'dice-5',
    'bi-heart-handshake': 'heart-handshake',
    'bi-armchair': 'armchair',
    'bi-badge-plus': 'badge-plus',
    'bi-a-large-small': 'a-large-small',
    'bi-align-justify': 'align-justify',
    'bi-pause': 'pause',
    'bi-briefcase': 'briefcase',
    'bi-search-x': 'search-x',
    'bi-history': 'history',
  });

  var NAV_ICON_STATES = Object.freeze({
    'nav-home': { inactive: 'bi-house-door', active: 'bi-house-door-fill' },
    'nav-omikuji': { inactive: 'bi-box-seam', active: 'bi-box-seam-fill' },
    'nav-zodiac': { inactive: 'bi-star', active: 'bi-star' },
    'nav-dream': { inactive: 'bi-moon-stars', active: 'bi-moon-stars-fill' },
    'nav-omamori': { inactive: 'bi-shield-check', active: 'bi-shield-fill-check' },
    'nav-news': { inactive: 'bi-newspaper', active: 'bi-newspaper' },
    'nav-column': { inactive: 'bi-journal-text', active: 'bi-journal-text' },
    'nav-history': { inactive: 'bi-history', active: 'bi-history' },
    'nav-stats': { inactive: 'bi-bar-chart-line', active: 'bi-bar-chart-line-fill' },
    'nav-prefecture': { inactive: 'bi-map', active: 'bi-map-fill' },
    'nav-site-history': { inactive: 'bi-hourglass-split', active: 'bi-hourglass-split' },
    'nav-login-btn': { inactive: 'bi-person', active: 'bi-person-fill' },
    'nav-settings': { inactive: 'bi-sliders2', active: 'bi-sliders2' },
    'nav-language': { inactive: 'bi-translate', active: 'bi-translate' },
    'nav-status': { inactive: 'bi-activity', active: 'bi-activity' },
    'nav-developer': { inactive: 'bi-code-slash', active: 'bi-code-slash' },
    'nav-about': { inactive: 'bi-info-circle', active: 'bi-info-circle-fill' },
    'nav-privacy': { inactive: 'bi-shield-lock', active: 'bi-shield-lock-fill' },
    'nav-howto': { inactive: 'bi-question-circle', active: 'bi-question-circle-fill' },
    'mtab-home': { inactive: 'bi-house-door-fill', active: 'bi-house-door-fill' },
    'mtab-fortune': { inactive: 'bi-box-seam-fill', active: 'bi-box-seam-fill' },
    'mtab-read': { inactive: 'bi-journal-text', active: 'bi-journal-text' },
    'mtab-record': { inactive: 'bi-history', active: 'bi-history' },
    'mtab-other': { inactive: 'bi-list', active: 'bi-list' }
  });

  var NAV_GROUP_ICONS = Object.freeze({
    'ホーム': 'bi-house-door-fill',
    '占う': 'bi-box-seam-fill',
    '読む': 'bi-journal-text',
    '記録': 'bi-history',
    'その他': 'bi-list'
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
    // Filled Bootstrap state classes must resolve to the same outline Lucide icon
    // as their regular counterpart, regardless of navigation or picker selection.
    var mappedName = ICON_MAP[legacyName];
    if (!mappedName && legacyName.endsWith('-fill')) {
      mappedName = ICON_MAP[legacyName.slice(0, -5)];
    }
    return mappedName || '';
  }

  function copyAttributes(source, target, skip) {
    Array.prototype.forEach.call(source.attributes, function (attribute) {
      if (!skip.has(attribute.name)) target.setAttribute(attribute.name, attribute.value);
    });
  }

  function createSvg(element, name) {
    if (!spriteReady) return;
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
    if (!spriteReady) return;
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
    if (element.tagName.toLowerCase() === 'svg' && element.getAttribute('data-tm-icon') === 'lucide') {
      var updatedName = iconName(element);
      if (updatedName) updateSvg(element, updatedName);
      else restoreLegacy(element);
    }
  }

  function refresh(root) {
    if (!root) return;
    if (root.nodeType === 1) renderOne(root);
    if (typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('i.bi, svg[data-tm-icon="lucide"]').forEach(renderOne);
  }

  function syncNavigationGroupTitle(title) {
    if (!title || !title.matches || !title.matches('#sidebar-navigation-list .nav-group-title')) return;
    var legacyClass = NAV_GROUP_ICONS[title.textContent.trim()];
    if (!legacyClass) return;
    var icon = title.querySelector('.tm-nav-group-icon');
    if (!icon) {
      icon = document.createElement('i');
      icon.className = 'bi tm-nav-group-icon';
      icon.setAttribute('aria-hidden', 'true');
      title.insertBefore(icon, title.firstChild);
    }
    if (icon.tagName.toLowerCase() === 'svg') {
      icon.setAttribute('class', 'bi ' + legacyClass + ' tm-nav-group-icon');
    } else {
      icon.className = 'bi ' + legacyClass + ' tm-nav-group-icon';
    }
    renderOne(icon);
  }

  function syncNavigationGroupTitles(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    if (root.nodeType === 1) syncNavigationGroupTitle(root);
    root.querySelectorAll('#sidebar-navigation-list .nav-group-title').forEach(syncNavigationGroupTitle);
  }

  function syncNavigationButton(button) {
    var state = NAV_ICON_STATES[button.id];
    if (!state) return;
    var icon = button.querySelector('.nav-icon-box > i.bi, .nav-icon-box > svg[data-tm-icon="lucide"], i.bi, svg[data-tm-icon="lucide"]');
    if (!icon) return;
    var desired = button.classList.contains('active') ? state.active : state.inactive;
    if (iconClass(icon) === desired) return;
    if (icon.tagName.toLowerCase() === 'svg') icon.setAttribute('class', 'bi ' + desired + ' tm-icon-svg');
    else icon.className = 'bi ' + desired;
    renderOne(icon);
  }

  function syncNavigationState(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('.nav-btn[id], .mobile-tab-btn[id]').forEach(syncNavigationButton);
  }

  function onMutations(records) {
    records.forEach(function (record) {
      if (record.type === 'attributes') {
        if (record.target.matches && record.target.matches('.nav-btn[id], .mobile-tab-btn[id]')) {
          syncNavigationButton(record.target);
        } else {
          refresh(record.target);
        }
        return;
      }
      if (record.type === 'characterData') {
        var title = record.target.parentElement && record.target.parentElement.closest('#sidebar-navigation-list .nav-group-title');
        if (title) syncNavigationGroupTitle(title);
        return;
      }
      if (record.type === 'childList') {
        var changedTitle = record.target.nodeType === 1
          ? (record.target.matches && record.target.matches('#sidebar-navigation-list .nav-group-title')
            ? record.target
            : record.target.closest('#sidebar-navigation-list .nav-group-title'))
          : (record.target.parentElement && record.target.parentElement.closest('#sidebar-navigation-list .nav-group-title'));
        if (changedTitle) syncNavigationGroupTitle(changedTitle);
      }
      record.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) {
          syncNavigationGroupTitles(node);
          syncNavigationState(node);
          refresh(node);
        }
      });
    });
  }

  function loadSprite() {
    return fetch(SPRITE_URL, { credentials: 'same-origin' }).then(function (response) {
      if (!response.ok) throw new Error('Lucide sprite request failed: ' + response.status);
      return response.text();
    }).then(function (markup) {
      var parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
      if (parsed.querySelector('parsererror')) throw new Error('Lucide sprite is not valid SVG');
      var sourceSymbols = parsed.querySelectorAll('symbol[id^="tm-icon-"]');
      if (!sourceSymbols.length) throw new Error('Lucide sprite contains no icon symbols');

      var inlineSprite = document.createElementNS(SVG_NS, 'svg');
      inlineSprite.setAttribute('aria-hidden', 'true');
      inlineSprite.setAttribute('focusable', 'false');
      inlineSprite.setAttribute('width', '0');
      inlineSprite.setAttribute('height', '0');
      inlineSprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
      Array.prototype.forEach.call(sourceSymbols, function (symbol) {
        inlineSprite.appendChild(document.importNode(symbol, true));
      });
      document.body.insertBefore(inlineSprite, document.body.firstChild);
      spriteReady = true;
    });
  }

  function start() {
    syncNavigationGroupTitles(document);
    syncNavigationState(document);
    if (window.MutationObserver) {
      var observer = new MutationObserver(onMutations);
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['class']
      });
    }
    loadSprite().then(function () {
      refresh(document);
      // Reveal icons only after every initial legacy glyph has been converted.
      document.documentElement.classList.remove('tm-icons-pending');
    }).catch(function (error) {
      console.error('[TenmeiIconSystem] Unable to load the same-origin Lucide sprite.', error);
      // Sprite failure must not blank the UI: hide empty icon placeholders and
      // keep the adjacent text labels / aria-labels as the fallback.
      document.documentElement.classList.add('tm-icons-failed');
      document.documentElement.classList.remove('tm-icons-pending');
    });
    window.addEventListener('viewchange', function () { refresh(document); });
    window.TenmeiIconSystem = Object.freeze({
      refresh: refresh,
      syncNavigationGroupTitles: syncNavigationGroupTitles,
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
