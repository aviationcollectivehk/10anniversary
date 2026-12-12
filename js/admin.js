/* Hidden admin dashboard controller (passcode verified server-side) */
(function (global) {
  'use strict';

  var cfg = global.ACHK_PORTAL_CONFIG || {};
  var passcodeCache = '';
  var entries = [];
  var searchQuery = '';
  var statusFilter = 'all';
  var editingId = '';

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

  function getPortalBaseUrl() {
    if (cfg.SITE_DISPLAY_DOMAIN && String(cfg.SITE_DISPLAY_DOMAIN).trim()) {
      var host = String(cfg.SITE_DISPLAY_DOMAIN).trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
      return 'https://' + host + '/';
    }
    var origin = (global.location && global.location.origin && global.location.origin !== 'null')
      ? global.location.origin
      : '';
    var path = (global.location && global.location.pathname) ? global.location.pathname.replace(/\/admin\/?.*$/, '/') : '/';
    return origin + path;
  }

  function renderStats() {
    var grid = document.getElementById('adminStatsGrid');
    if (!grid) return;
    var approved = 0;
    var hidden = 0;
    var deleted = 0;
    var featured = 0;
    var capsules = 0;
    var citySet = {};

    entries.forEach(function (r) {
      var st = String(r.status || 'approved').toLowerCase();
      if (st === 'approved') {
        approved += 1;
        var c = String(r.destination || '').split(',')[0].trim().toLowerCase();
        if (c) citySet[c] = true;
      } else if (st === 'hidden') {
        hidden += 1;
      } else if (st === 'deleted') {
        deleted += 1;
      }
      if (r.featured) featured += 1;
      if (r.hasCapsule) capsules += 1;
    });

    var stats = [
      { label: 'Live stories', val: approved },
      { label: 'Unique cities', val: Object.keys(citySet).length },
      { label: 'Featured picks', val: featured },
      { label: '2031 capsules', val: capsules },
      { label: 'Hidden', val: hidden },
      { label: 'Deleted', val: deleted }
    ];

    grid.innerHTML = stats.map(function (s) {
      return (
        '<div class="admin-stat-card">' +
          '<div class="admin-stat-val">' + s.val + '</div>' +
          '<div class="admin-stat-lbl">' + escapeHtml(s.label) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function getFilteredEntries() {
    var q = searchQuery.trim().toLowerCase();
    return entries.filter(function (row) {
      var st = String(row.status || 'approved').toLowerCase();
      if (statusFilter === 'featured') {
        if (!row.featured) return false;
      } else if (statusFilter !== 'all' && st !== statusFilter) {
        return false;
      }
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
    renderStats();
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
      var isFeatured = Boolean(row.featured);
      var isEditing = editingId === row.submissionId;

      var actions = '';
      if (st !== 'approved') {
        actions += '<button type="button" class="btn-approve" data-mod-action="approved" data-mod-id="' + escapeHtml(row.submissionId) + '">Approve</button>';
      }
      if (st === 'approved') {
        actions += '<button type="button" class="btn-feature' + (isFeatured ? ' is-featured' : '') + '" data-feature-id="' + escapeHtml(row.submissionId) + '" data-feature-next="' + (isFeatured ? '0' : '1') + '">' + (isFeatured ? '★ Featured' : '☆ Feature') + '</button>';
      }
      actions += '<button type="button" class="btn-secondary" data-edit-toggle="' + escapeHtml(row.submissionId) + '">' + (isEditing ? 'Close edit' : 'Edit') + '</button>';
      actions += '<button type="button" class="btn-secondary" data-copy-link="' + escapeHtml(row.submissionId) + '">Copy link</button>';
      if (st !== 'hidden') {
        actions += '<button type="button" class="btn-secondary" data-mod-action="hidden" data-mod-id="' + escapeHtml(row.submissionId) + '">Hide</button>';
      }
      if (st !== 'deleted') {
        actions += '<button type="button" class="btn-danger" data-mod-action="deleted" data-mod-id="' + escapeHtml(row.submissionId) + '">Delete</button>';
      } else {
        actions += '<button type="button" class="btn-purge" data-purge-id="' + escapeHtml(row.submissionId) + '">Purge row permanently</button>';
      }

      var editFormHtml = '';
      if (isEditing) {
        editFormHtml =
          '<form class="admin-edit-panel" data-edit-form="' + escapeHtml(row.submissionId) + '">' +
            '<div class="admin-edit-grid">' +
              '<div><label>Destination</label><input type="text" name="destination" class="form-input" maxlength="120" required value="' + escapeHtml(row.destination) + '"></div>' +
              '<div><label>Origin (optional)</label><input type="text" name="origin" class="form-input" maxlength="80" value="' + escapeHtml(row.origin || '') + '"></div>' +
              '<div><label>Year</label><input type="number" name="year" class="form-input" min="1940" max="2026" required value="' + escapeHtml(row.year) + '"></div>' +
              '<div><label>Display name</label><input type="text" name="displayName" class="form-input" maxlength="40" value="' + escapeHtml(row.displayName || '') + '"></div>' +
            '</div>' +
            '<div><label>What happened (max 280)</label><textarea name="whatHappened" class="form-textarea" rows="3" maxlength="280" required>' + escapeHtml(row.whatHappened) + '</textarea></div>' +
            '<div><label>How it feels now (max 140)</label><textarea name="howItFeelsNow" class="form-textarea" rows="2" maxlength="140">' + escapeHtml(row.howItFeelsNow || '') + '</textarea></div>' +
            '<div class="admin-actions" style="margin-top:4px;">' +
              '<button type="submit" class="btn-primary">Save changes</button>' +
              '<button type="button" class="btn-secondary" data-edit-toggle="' + escapeHtml(row.submissionId) + '">Cancel</button>' +
            '</div>' +
          '</form>';
      }

      return (
        '<article class="dot-entry">' +
          '<div class="dot-meta">' +
            '<span class="admin-status-badge status-' + escapeHtml(st) + '">' + escapeHtml(st) + '</span>' +
            (isFeatured ? '<span class="admin-status-badge status-featured">Featured</span>' : '') +
            '<span class="dot-dest">' + escapeHtml(row.destination) + '</span>' +
            (row.origin ? '<span>From ' + escapeHtml(row.origin) + '</span>' : '') +
            '<span class="dot-year">' + escapeHtml(row.year) + '</span>' +
            '<span>' + escapeHtml(row.reason) + '</span>' +
          '</div>' +
          '<p class="dot-story">' + escapeHtml(row.whatHappened) + '</p>' +
          (row.howItFeelsNow ? '<p class="dot-feeling">' + escapeHtml(row.howItFeelsNow) + '</p>' : '') +
          '<div class="dot-meta" style="margin-top:8px;">' +
            '<span>ID: ' + escapeHtml(row.submissionId) + '</span>' +
            '<span>Time: ' + escapeHtml(row.timestamp) + '</span>' +
            (row.displayName ? '<span>Name: ' + escapeHtml(row.displayName) + '</span>' : '<span>Anonymous</span>') +
            (row.hasCapsule ? '<span>2031 capsule sealed</span>' : '') +
          '</div>' +
          '<div class="admin-actions">' + actions + '</div>' +
          editFormHtml +
        '</article>'
      );
    }).join('');
  }

  function exportFilteredCsv() {
    var rows = getFilteredEntries();
    if (!rows.length) {
      document.getElementById('adminActionStatus').textContent = 'No entries to export.';
      return;
    }
    var headers = ['Submission ID', 'Timestamp', 'Status', 'Featured', 'Destination', 'Origin', 'Year', 'Reason', 'Display name', 'What happened', 'How it feels now', 'Has 2031 capsule'];
    function csvCell(v) {
      var s = String(v == null ? '' : v).replace(/"/g, '""');
      return '"' + s + '"';
    }
    var lines = [headers.map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push([
        r.submissionId,
        r.timestamp,
        r.status,
        r.featured ? 'Yes' : 'No',
        r.destination,
        r.origin || '',
        r.year,
        r.reason,
        r.displayName || 'Anonymous',
        r.whatHappened,
        r.howItFeelsNow || '',
        r.hasCapsule ? 'Yes' : 'No'
      ].map(csvCell).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'achk-stories-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    document.getElementById('adminActionStatus').textContent = 'Exported ' + rows.length + ' entries to CSV.';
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

  var exportBtn = document.getElementById('adminExportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportFilteredCsv);
  }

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

  document.getElementById('adminEntries').addEventListener('submit', function (e) {
    var form = e.target.closest('[data-edit-form]');
    if (!form) return;
    e.preventDefault();
    var subId = form.getAttribute('data-edit-form');
    var statusEl = document.getElementById('adminActionStatus');
    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    statusEl.textContent = 'Saving changes...';

    postAdmin({
      action: 'admin_edit',
      passcode: passcodeCache,
      submissionId: subId,
      destination: form.destination.value.trim(),
      origin: form.origin.value.trim(),
      year: form.year.value.trim(),
      displayName: form.displayName.value.trim(),
      whatHappened: form.whatHappened.value.trim(),
      howItFeelsNow: form.howItFeelsNow.value.trim()
    })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || 'Edit failed');
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].submissionId === subId && res.entry) {
            entries[i].destination = res.entry.destination;
            entries[i].origin = res.entry.origin;
            entries[i].year = res.entry.year;
            entries[i].displayName = res.entry.displayName;
            entries[i].whatHappened = res.entry.whatHappened;
            entries[i].howItFeelsNow = res.entry.howItFeelsNow;
            break;
          }
        }
        editingId = '';
        renderEntries();
        statusEl.textContent = 'Saved edits for ' + subId + '.';
      })
      .catch(function (err) {
        if (submitBtn) submitBtn.disabled = false;
        statusEl.textContent = err.message || 'Save failed.';
      });
  });

  document.getElementById('adminEntries').addEventListener('click', function (e) {
    var statusEl = document.getElementById('adminActionStatus');

    var copyBtn = e.target.closest('[data-copy-link]');
    if (copyBtn) {
      var cId = copyBtn.getAttribute('data-copy-link');
      var link = getPortalBaseUrl() + '#dot-' + cId;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () {
          statusEl.textContent = 'Copied link: ' + link;
        });
      } else {
        statusEl.textContent = link;
      }
      return;
    }

    var editToggle = e.target.closest('[data-edit-toggle]');
    if (editToggle) {
      var eId = editToggle.getAttribute('data-edit-toggle');
      editingId = (editingId === eId) ? '' : eId;
      renderEntries();
      return;
    }

    var featBtn = e.target.closest('[data-feature-id]');
    if (featBtn) {
      var fId = featBtn.getAttribute('data-feature-id');
      var nextFeat = featBtn.getAttribute('data-feature-next') === '1';
      featBtn.disabled = true;
      statusEl.textContent = nextFeat ? 'Featuring story...' : 'Removing featured status...';
      postAdmin({
        action: 'admin_feature',
        passcode: passcodeCache,
        submissionId: fId,
        featured: nextFeat
      })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Feature update failed');
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].submissionId === fId) {
              entries[i].featured = nextFeat;
              break;
            }
          }
          renderEntries();
          statusEl.textContent = (nextFeat ? 'Featured ' : 'Unfeatured ') + fId + '.';
        })
        .catch(function (err) {
          featBtn.disabled = false;
          statusEl.textContent = err.message || 'Feature update failed.';
        });
      return;
    }

    var purgeBtn = e.target.closest('[data-purge-id]');
    if (purgeBtn) {
      var pId = purgeBtn.getAttribute('data-purge-id');
      if (!global.confirm('Permanently erase this row from the Google Sheet? This cannot be undone.')) return;
      purgeBtn.disabled = true;
      statusEl.textContent = 'Purging row...';
      postAdmin({
        action: 'admin_purge',
        passcode: passcodeCache,
        submissionId: pId
      })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Purge failed');
          entries = entries.filter(function (row) { return row.submissionId !== pId; });
          renderEntries();
          statusEl.textContent = 'Permanently purged row ' + pId + '.';
        })
        .catch(function (err) {
          purgeBtn.disabled = false;
          statusEl.textContent = err.message || 'Purge failed.';
        });
      return;
    }

    var btn = e.target.closest('[data-mod-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-mod-action');
    var subId = btn.getAttribute('data-mod-id');
    var confirmMsg = action === 'approved'
      ? 'Approve this story so it appears publicly on the map?'
      : action === 'hidden'
        ? 'Hide this story? It will disappear from the map until approved again.'
        : 'Mark this story as deleted? It will be removed from public view (you can purge the row permanently afterwards).';
    if (!global.confirm(confirmMsg)) return;

    btn.disabled = true;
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
