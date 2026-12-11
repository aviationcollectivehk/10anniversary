/* Hidden admin moderation controller (passcode verified server-side) */
(function (global) {
  'use strict';

  var cfg = global.ACHK_PORTAL_CONFIG || {};
  var passcodeCache = '';
  var entries = [];
  var searchQuery = '';
  var statusFilter = 'all';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function postAdmin(payload) {
    if (!cfg.WEB_APP_URL) {
      return Promise.reject(new Error('Portal backend URL is not configured.'));
    }
    return fetch(cfg.WEB_APP_URL + '?', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function getFilteredEntries() {
    var q = searchQuery.trim().toLowerCase();
    return entries.filter(function (row) {
      var st = String(row.status || 'approved').toLowerCase();
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      var blob = [
        row.destination,
        row.origin,
        row.year,
        row.displayName,
        row.reason,
        row.whatHappened,
        row.howItFeelsNow,
        row.submissionId,
        st
      ].join(' ').toLowerCase();
      return blob.indexOf(q) !== -1;
    });
  }

  function renderEntries() {
    var listEl = document.getElementById('adminEntries');
    var filtered = getFilteredEntries();
    var countEl = document.getElementById('adminCount');
    if (searchQuery.trim() || statusFilter !== 'all') {
      countEl.textContent = filtered.length + ' of ' + entries.length + (entries.length === 1 ? ' entry' : ' entries');
    } else {
      countEl.textContent = entries.length + (entries.length === 1 ? ' entry' : ' entries');
    }

    if (!filtered.length) {
      listEl.innerHTML = '<p class="form-hint">No matching entries found.</p>';
      return;
    }

    listEl.innerHTML = filtered.map(function (row) {
      var st = String(row.status || 'approved').toLowerCase();
      var actions = '';
      if (st !== 'approved') {
        actions += '<button type="button" class="btn-approve" data-mod-action="approved" data-mod-id="' + escapeHtml(row.submissionId) + '">Approve</button>';
      }
      if (st !== 'hidden') {
        actions += '<button type="button" class="btn-secondary" data-mod-action="hidden" data-mod-id="' + escapeHtml(row.submissionId) + '">Hide</button>';
      }
      if (st !== 'deleted') {
        actions += '<button type="button" class="btn-danger" data-mod-action="deleted" data-mod-id="' + escapeHtml(row.submissionId) + '">Delete</button>';
      }
      return (
        '<article class="dot-entry">' +
          '<div class="dot-meta">' +
            '<span class="admin-status-badge status-' + escapeHtml(st) + '">' + escapeHtml(st) + '</span>' +
            '<span class="dot-dest">' + escapeHtml(row.destination) + '</span>' +
            '<span class="dot-year">' + escapeHtml(row.year) + '</span>' +
            '<span>' + escapeHtml(row.reason) + '</span>' +
          '</div>' +
          '<p class="dot-story">' + escapeHtml(row.whatHappened) + '</p>' +
          (row.howItFeelsNow ? '<p class="dot-feeling">' + escapeHtml(row.howItFeelsNow) + '</p>' : '') +
          '<div class="dot-meta" style="margin-top:8px;">' +
            '<span>ID: ' + escapeHtml(row.submissionId) + '</span>' +
            '<span>Time: ' + escapeHtml(row.timestamp) + '</span>' +
            (row.displayName ? '<span>Name: ' + escapeHtml(row.displayName) + '</span>' : '<span>Anonymous</span>') +
          '</div>' +
          '<div class="admin-actions">' + actions + '</div>' +
        '</article>'
      );
    }).join('');
  }

  function loadList() {
    var statusEl = document.getElementById('adminActionStatus');
    statusEl.textContent = 'Loading...';
    return postAdmin({ action: 'admin_list', passcode: passcodeCache })
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Unauthorized');
        }
        entries = data.entries || [];
        document.getElementById('authCard').classList.add('is-hidden');
        document.getElementById('adminListCard').classList.remove('is-hidden');
        statusEl.textContent = '';
        renderEntries();
      });
  }

  document.getElementById('adminLoginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var errBox = document.getElementById('adminAuthError');
    errBox.classList.add('is-hidden');
    passcodeCache = document.getElementById('adminPasscode').value.trim();
    if (!passcodeCache) return;

    var btn = document.getElementById('adminLoginBtn');
    btn.disabled = true;
    loadList()
      .catch(function (err) {
        passcodeCache = '';
        errBox.textContent = err.message || 'Invalid passcode or service unavailable.';
        errBox.classList.remove('is-hidden');
      })
      .finally(function () {
        btn.disabled = false;
      });
  });

  document.getElementById('adminRefreshBtn').addEventListener('click', function () {
    loadList().catch(function (err) {
      document.getElementById('adminActionStatus').textContent = err.message;
    });
  });

  var searchInput = document.getElementById('adminSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = searchInput.value;
      renderEntries();
    });
  }

  var filterTabs = document.getElementById('adminFilterTabs');
  if (filterTabs) {
    filterTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-status-filter]');
      if (!btn) return;
      statusFilter = btn.getAttribute('data-status-filter') || 'all';
      filterTabs.querySelectorAll('.admin-filter-btn').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      renderEntries();
    });
  }

  document.getElementById('adminEntries').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-mod-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-mod-action');
    var subId = btn.getAttribute('data-mod-id');
    var confirmMsg = action === 'approved'
      ? 'Approve this story so it appears publicly on the map?'
      : action === 'hidden'
        ? 'Hide this story? It will disappear from the map.'
        : 'Delete this story? It will be permanently removed from public view.';
    if (!global.confirm(confirmMsg)) return;

    btn.disabled = true;
    var statusEl = document.getElementById('adminActionStatus');
    statusEl.textContent = 'Updating...';

    postAdmin({
      action: 'admin_moderate',
      passcode: passcodeCache,
      submissionId: subId,
      newStatus: action
    })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || 'Update failed');
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].submissionId === subId) {
            entries[i].status = action;
            break;
          }
        }
        renderEntries();
        statusEl.textContent = 'Updated ' + subId + ' to ' + action + '.';
      })
      .catch(function (err) {
        btn.disabled = false;
        statusEl.textContent = err.message || 'Update failed.';
      });
  });
})(window);
