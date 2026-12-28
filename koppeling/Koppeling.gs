/**
 * Praat-dieet -> deze spreadsheet -> LIFE OS
 * Ontvangt alleen dagboekdagen en zet ze in de eerste tab. Geeft nooit gegevens terug.
 * De regel hieronder beperkt het script tot deze ene spreadsheet.
 * @OnlyCurrentDoc
 */
function doGet() { return uit_({ ok: true, app: 'praat-dieet-koppeling' }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return uit_({ ok: false, fout: 'geen geldige gegevens' }); }
  if (!b || b.app !== 'praat-dieet') return uit_({ ok: false, fout: 'geen dagboek' });
  if (b.test) return uit_({ ok: true, app: 'praat-dieet-koppeling' });
  const dagen = Object.keys(b.days || {}).filter(function (d) { return /^20\d\d-\d\d-\d\d$/.test(d) && Array.isArray(b.days[d]); }).slice(0, 80);
  const slot = LockService.getScriptLock();
  if (!slot.tryLock(15000)) return uit_({ ok: false, fout: 'bezig' });
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0], n = sh.getLastRow();
    const rij = {};
    if (n > 1) sh.getRange(2, 1, n - 1, 1).getDisplayValues().forEach(function (r, i) { rij[r[0]] = i + 2; });
    const nu = Utilities.formatDate(new Date(), 'Europe/Amsterdam', "yyyy-MM-dd'T'HH:mm");
    let gedaan = 0;
    dagen.forEach(function (d) {
      const t = JSON.stringify(b.days[d]);
      if (t.length > 45000) return;
      if (!rij[d]) rij[d] = sh.getLastRow() + 1;
      const r = sh.getRange(rij[d], 1, 1, 3);
      r.setNumberFormat('@');
      r.setValues([[d, nu, t]]);
      gedaan++;
    });
    return uit_({ ok: true, n: gedaan });
  } catch (x) { return uit_({ ok: false, fout: String(x.message || x) }); } finally { slot.releaseLock(); }
}

function uit_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
