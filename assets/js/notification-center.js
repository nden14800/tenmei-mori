(function () {
  'use strict';

  var STORAGE_KEY = 'tenmei_notification_history_v1';
  var HISTORY_LIMIT = 100;
  var state = { items: [], dialog: null, list: null, badge: null, trigger: null, mobileTrigger: null };

  function readHistory() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && typeof item.id === 'string' &&
          typeof item.title === 'string' && typeof item.message === 'string' &&
          ['info', 'success', 'warning', 'error'].includes(item.type) &&
          typeof item.createdAt === 'number';
      }).slice(0, HISTORY_LIMIT);
    } catch (_) {
      return [];
    }
  }

  function writeHistory(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
      state.items = items.slice(0, HISTORY_LIMIT);
      updateBadge();
      return true;
    } catch (_) {
      return false;
    }
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function addNotification(message, type, title, options) {
    if (options && options.history === false) return;
    if (type !== 'warning' && type !== 'error' && !(options && options.history === true)) return;
    var item = {
      id: makeId(),
      title: String(title || ''),
      message: String(message == null ? '' : message),
      type: type,
      createdAt: Date.now(),
      isRead: false
    };
    var items = [item].concat(state.items).slice(0, HISTORY_LIMIT);
    writeHistory(items);
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text != null) element.textContent = text;
    return element;
  }

  function formatDate(timestamp) {
    try {
      return new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(timestamp));
    } catch (_) {
      return new Date(timestamp).toLocaleString();
    }
  }

  function updateBadge() {
    var unread = state.items.filter(function (item) { return !item.isRead; }).length;
    [state.trigger, state.mobileTrigger].forEach(function (button) {
      if (!button) return;
      var badge = button.querySelector('[data-notification-count]');
      if (!badge) {
        badge = createElement('span', 'tm-notification-count');
        badge.setAttribute('data-notification-count', '');
        badge.setAttribute('aria-hidden', 'true');
        button.appendChild(badge);
      }
      badge.textContent = unread > 99 ? '99+' : String(unread);
      badge.hidden = unread === 0;
    });
    if (state.dialog) {
      var headingCount = state.dialog.querySelector('[data-notification-unread]');
      if (headingCount) headingCount.textContent = unread ? '未読 ' + unread + ' 件' : '未読はありません';
    }
  }

  function setRead(id, isRead) {
    var items = state.items.map(function (item) {
      return item.id === id ? Object.assign({}, item, { isRead: isRead }) : item;
    });
    writeHistory(items);
    renderList();
  }

  function removeItem(id) {
    writeHistory(state.items.filter(function (item) { return item.id !== id; }));
    renderList();
  }

  function markAllRead() {
    writeHistory(state.items.map(function (item) { return Object.assign({}, item, { isRead: true }); }));
    renderList();
  }

  function clearAll() {
    if (!state.items.length) return;
    writeHistory([]);
    renderList();
  }

  function renderList() {
    if (!state.list) return;
    state.list.replaceChildren();
    if (!state.items.length) {
      state.list.appendChild(createElement('p', 'tm-notification-empty',
        '通知はまだありません。重要なお知らせや警告がここに保存されます。'));
      updateBadge();
      return;
    }

    state.items.forEach(function (item) {
      var article = createElement('article', 'tm-notification-item' + (item.isRead ? ' is-read' : ' is-unread'));
      article.dataset.notificationId = item.id;
      var top = createElement('div', 'tm-notification-item-top');
      var title = createElement('h3', 'tm-notification-item-title', item.title);
      var type = createElement('span', 'tm-notification-type tm-notification-type-' + item.type,
        ({ info: 'お知らせ', success: '完了', warning: '注意', error: 'エラー' })[item.type]);
      top.append(title, type);
      var message = createElement('p', 'tm-notification-item-message', item.message);
      var date = createElement('time', 'tm-notification-item-date', formatDate(item.createdAt));
      date.dateTime = new Date(item.createdAt).toISOString();
      var actions = createElement('div', 'tm-notification-item-actions');
      var readButton = createElement('button', 'tm-notification-action',
        item.isRead ? '未読に戻す' : '既読にする');
      readButton.type = 'button';
      readButton.addEventListener('click', function () { setRead(item.id, !item.isRead); });
      var deleteButton = createElement('button', 'tm-notification-action is-delete', '削除');
      deleteButton.type = 'button';
      deleteButton.addEventListener('click', function () { removeItem(item.id); });
      actions.append(readButton, deleteButton);
      article.append(top, message, date, actions);
      state.list.appendChild(article);
    });
    updateBadge();
  }

  function closeDialog(returnFocus) {
    if (!state.dialog || !state.dialog.open) return;
    try { state.dialog.close(); } catch (_) {
      state.dialog.removeAttribute('open');
      state.dialog.classList.remove('is-fallback-open');
    }
    state.dialog.classList.remove('is-fallback-open');
    if (returnFocus && state.trigger) state.trigger.focus();
  }

  function openDialog() {
    if (!state.dialog) return;
    state.items = readHistory();
    renderList();
    if (!state.dialog.open) {
      try {
        state.dialog.showModal();
      } catch (_) {
        // Older or constrained WebViews may not implement showModal().
        state.dialog.classList.add('is-fallback-open');
        state.dialog.setAttribute('open', '');
      }
    }
  }

  function buildDialog() {
    var dialog = createElement('dialog', 'tm-notification-dialog');
    dialog.setAttribute('aria-labelledby', 'tm-notification-title');
    var header = createElement('header', 'tm-notification-header');
    var headingWrap = createElement('div', 'tm-notification-heading-wrap');
    var heading = createElement('h2', 'tm-notification-heading', '通知履歴');
    heading.id = 'tm-notification-title';
    var unread = createElement('p', 'tm-notification-unread', '未読はありません');
    unread.dataset.notificationUnread = '';
    headingWrap.append(heading, unread);
    var close = createElement('button', 'tm-notification-close', '閉じる');
    close.type = 'button';
    close.setAttribute('aria-label', '通知履歴を閉じる');
    close.addEventListener('click', function () { closeDialog(true); });
    header.append(headingWrap, close);

    var toolbar = createElement('div', 'tm-notification-toolbar');
    var markAll = createElement('button', 'tm-notification-action', 'すべて既読');
    markAll.type = 'button';
    markAll.addEventListener('click', markAllRead);
    var clear = createElement('button', 'tm-notification-action is-delete', '履歴をすべて削除');
    clear.type = 'button';
    clear.addEventListener('click', clearAll);
    toolbar.append(markAll, clear);

    var list = createElement('div', 'tm-notification-list');
    list.setAttribute('aria-live', 'polite');
    dialog.append(header, toolbar, list);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(false);
    });
    dialog.addEventListener('close', function () {
      if (state.trigger) state.trigger.setAttribute('aria-expanded', 'false');
      if (state.mobileTrigger) state.mobileTrigger.setAttribute('aria-expanded', 'false');
    });
    document.body.appendChild(dialog);
    state.dialog = dialog;
    state.list = list;
  }

  function createTrigger(className, label, iconClass) {
    var button = createElement('button', className);
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    // Use a self-contained SVG so this dynamically-created control never depends on
    // Bootstrap's icon font or the asynchronous legacy-icon migration observer.
    var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'tm-notification-bell-icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('width', '20');
    icon.setAttribute('height', '20');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '1.8');
    icon.setAttribute('stroke-linecap', 'round');
    icon.setAttribute('stroke-linejoin', 'round');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    var bellPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    bellPath.setAttribute('d', 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9');
    var clapperPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    clapperPath.setAttribute('d', 'M10 21h4');
    icon.append(bellPath, clapperPath);
    var text = createElement('span', className.indexOf('nav-btn') !== -1 ? 'nav-text' : 'tm-notification-trigger-label', label);
    button.append(icon, text);
    button.addEventListener('click', function () {
      if (state.trigger) state.trigger.setAttribute('aria-expanded', 'true');
      if (state.mobileTrigger) state.mobileTrigger.setAttribute('aria-expanded', 'true');
      openDialog();
    });
    return button;
  }

  function mountTriggers() {
    var sidebar = document.getElementById('sidebar-navigation-list');
    if (sidebar && !document.getElementById('nav-notification-center')) {
      var group = createElement('div', 'nav-group');
      group.appendChild(createElement('div', 'nav-group-title', '通知'));
      var button = createTrigger('nav-btn tm-notification-sidebar-trigger', '通知履歴', 'bi bi-bell');
      button.id = 'nav-notification-center';
      button.insertBefore(createElement('span', 'nav-icon-box'), button.firstChild);
      button.querySelector('.nav-icon-box').appendChild(button.querySelector('svg.tm-notification-bell-icon'));
      group.appendChild(button);
      sidebar.appendChild(group);
    }
    state.trigger = document.getElementById('nav-notification-center');

    var mobileSheet = document.getElementById('mobile-sheet-record');
    if (mobileSheet && !document.getElementById('mnav-notification-center')) {
      var mobileButton = createTrigger('tm-sheet-btn tm-notification-mobile-trigger', '通知履歴', 'bi bi-bell');
      mobileButton.id = 'mnav-notification-center';
      mobileSheet.appendChild(mobileButton);
    }
    state.mobileTrigger = document.getElementById('mnav-notification-center');
    updateBadge();
  }

  function loadStyles() {
    if (document.querySelector('link[data-tm-notification-center]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'assets/css/notification-center.css';
    link.dataset.tmNotificationCenter = 'true';
    document.head.appendChild(link);
  }

  function init() {
    state.items = readHistory();
    loadStyles();
    buildDialog();
    mountTriggers();

    if (typeof window.showToast === 'function' && !window.showToast.__tmHistoryWrapped) {
      var originalShowToast = window.showToast;
      var wrappedShowToast = function (message, type, title, options) {
        var result = originalShowToast.apply(this, arguments);
        var safeType = ['info', 'success', 'warning', 'error'].includes(type) ? type : 'info';
        var resolvedTitle = title || ({ success: '完了', warning: '注意', error: '問題が発生しました', info: 'お知らせ' })[safeType];
        addNotification(message, safeType, resolvedTitle, options);
        return result;
      };
      wrappedShowToast.__tmHistoryWrapped = true;
      window.showToast = wrappedShowToast;
    }

    window.addEventListener('storage', function (event) {
      if (event.key !== STORAGE_KEY) return;
      state.items = readHistory();
      renderList();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();

  window.TenmeiNotificationCenter = {
    open: openDialog,
    close: function () { closeDialog(false); },
    markAllRead: markAllRead,
    clearAll: clearAll,
    refresh: function () { state.items = readHistory(); renderList(); }
  };
}());
