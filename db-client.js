/**
 * Konektor Database Universal (window.AppDB) untuk: Landing Page Agensi Digital UMKM
 * Backend Pilihan: google_sheets
 *
 * Fitur:
 * - Di Studio Preview lokal, otomatis menggunakan API live /api/projects/landing-page-agensi-digital-umkm/db/<table>
 * - Jika Google Sheets Web App URL / Supabase dikonfigurasi, otomatis tersambung ke cloud!
 */
(function (global) {
  const CONFIG = {
    slug: "landing-page-agensi-digital-umkm",
    dbType: "google_sheets",
    sheetsWebAppUrl: "",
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
      if (CONFIG.dbType === 'supabase' && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey) {
        const res = await fetch(CONFIG.supabaseUrl + '/rest/v1/' + encodeURIComponent(table) + '?select=*&order=created_at.desc', {
          headers: { apikey: CONFIG.supabaseAnonKey, Authorization: 'Bearer ' + CONFIG.supabaseAnonKey },
        });
        if (!res.ok) throw new Error('Gagal membaca Supabase');
        return await res.json();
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
      if (CONFIG.dbType === 'supabase' && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey) {
        const res = await fetch(CONFIG.supabaseUrl + '/rest/v1/' + encodeURIComponent(table), {
          method: 'POST',
          headers: {
            apikey: CONFIG.supabaseAnonKey,
            Authorization: 'Bearer ' + CONFIG.supabaseAnonKey,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify(record),
        });
        if (!res.ok) throw new Error('Gagal menyimpan ke Supabase');
        const rows = await res.json();
        return rows[0] || record;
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
