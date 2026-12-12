/**
 * Konektor Database Universal (window.AppDB) untuk: Landing Page Agensi Digital UMKM
 * Backend Pilihan: google_sheets
 */
(function (global) {
  const CONFIG = {
    slug: "landing-page-agensi-digital-umkm",
    dbType: "google_sheets",
    sheetsWebAppUrl: "https://script.google.com/macros/s/AKfycbzol6pM_nz5TTJFhBInsWqRZPKFUrgxycy75QmsKMsm33fnBS9g0Kkjm9vxW5lDvwSe_A/exec",
    supabaseUrl: "",
    supabaseAnonKey: "",
  };

  function getSheetsUrl() {
    return (localStorage.getItem('appdb_sheets_url_' + CONFIG.slug) || CONFIG.sheetsWebAppUrl || '').trim();
  }

  async function localRequest(table, method, pathSuffix, body) {
    const url = '/api/projects/' + encodeURIComponent(CONFIG.slug) + '/db/' + encodeURIComponent(table) + (pathSuffix || '');
    const opts = { method: method || 'GET', headers: { 'Content-Type': 'application/json' } };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gagal mengakses database (' + res.status + ')');
    return data;
  }

  const AppDB = {
    config: CONFIG,

    setSheetsUrl(url) {
      localStorage.setItem('appdb_sheets_url_' + CONFIG.slug, String(url || '').trim());
    },

    getSheetsUrl,

    async list(table) {
      const sheetsUrl = getSheetsUrl();
      if (CONFIG.dbType === 'google_sheets' && sheetsUrl) {
        const res = await fetch(sheetsUrl + '?table=' + encodeURIComponent(table));
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || 'Gagal membaca Google Sheets');
        return json.rows || [];
      }
      const data = await localRequest(table, 'GET');
      return data.rows || [];
    },

    async create(table, record) {
      const sheetsUrl = getSheetsUrl();
      if (CONFIG.dbType === 'google_sheets' && sheetsUrl) {
        const res = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'create', table, data: record }),
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || 'Gagal menyimpan ke Google Sheets');
        return json.row;
      }
      const data = await localRequest(table, 'POST', '', record);
      return data.row;
    },

    async update(table, id, patch) {
      const sheetsUrl = getSheetsUrl();
      if (CONFIG.dbType === 'google_sheets' && sheetsUrl) {
        const res = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'update', table, id, data: patch }),
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || 'Gagal memperbarui Google Sheets');
        return json;
      }
      const data = await localRequest(table, 'PUT', '/' + encodeURIComponent(id), patch);
      return data.row;
    },

    async remove(table, id) {
      const sheetsUrl = getSheetsUrl();
      if (CONFIG.dbType === 'google_sheets' && sheetsUrl) {
        const res = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'delete', table, id }),
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || 'Gagal menghapus dari Google Sheets');
        return json;
      }
      return localRequest(table, 'DELETE', '/' + encodeURIComponent(id));
    },
  };

  global.AppDB = AppDB;
})(window);
