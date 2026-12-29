// Кадры одной анимации лежат в одном файле .webp (обычный анимированный WebP, без пересжатия).
// Pack.add(файл, имена) связывает кадры по порядку с именами; Pack.src(имя) отдаёт адрес кадра, как только он докачался.
window.Pack = (() => {
  const where = new Map(), files = new Map(), tag = (b, p) => String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
  const u32 = (b, p) => (b[p] | b[p + 1] << 8 | b[p + 2] << 16 | b[p + 3] << 24) >>> 0;
  function still(f) {                                  // ANMF -> самостоятельная картинка
    const d = f.subarray(16), alpha = tag(d, 0) === 'ALPH', h = new Uint8Array(alpha ? 30 : 12), put = (p, s) => { for (let i = 0; i < 4; i++) h[p + i] = s.charCodeAt(i); }, n = h.length - 8 + d.length;
    put(0, 'RIFF'); [0, 8, 16, 24].forEach((s, i) => h[4 + i] = n >>> s & 255); put(8, 'WEBP');
    if (alpha) { put(12, 'VP8X'); h[16] = 10; h[20] = 16; h.set(f.subarray(6, 12), 24); }
    return new Blob([h, d], { type: 'image/webp' });
  }
  function open(url) {
    if (files.has(url)) return files.get(url);
    const got = [], wait = [], F = { at: i => got[i] ? Promise.resolve(got[i]) : F.end ? Promise.reject(Error(url)) : new Promise((ok, no) => (wait[i] ||= []).push([ok, no])) };
    files.set(url, F);
    (async () => {
      const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
      const rd = r.body.getReader(); let buf = new Uint8Array(1 << 18), len = 0, pos = 12;
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        if (len + value.length > buf.length) { const cut = Math.min(pos, len), rest = buf.subarray(cut, len), nb = new Uint8Array(Math.max(buf.length, (rest.length + value.length) * 2)); nb.set(rest); buf = nb; len = rest.length; pos -= cut; }
        buf.set(value, len); len += value.length;
        while (len - pos >= 8) {
          const n = u32(buf, pos + 4), end = pos + 8 + n + (n & 1); if (end > len) break;
          if (tag(buf, pos) === 'ANMF') { const i = got.push(still(buf.subarray(pos + 8, pos + 8 + n))) - 1; wait[i]?.forEach(w => w[0](got[i])); wait[i] = null; }
          pos = end;
        }
      }
    })().catch(() => {}).then(() => { F.end = true; wait.forEach(l => l?.forEach(w => w[1](Error(url)))); });
    return F;
  }
  const blob = k => { const w = where.get(k); return w ? open(w[0]).at(w[1]) : Promise.reject(Error(k)); };
  return {
    add(url, names) { names.forEach((k, i) => where.set(k, [url, i])); }, has: k => where.has(k), blob,
    into(img, k) { blob(k).then(b => { const u = URL.createObjectURL(b), free = () => URL.revokeObjectURL(u); img.addEventListener('load', free, { once: true }); img.src = u; }, () => img.dispatchEvent(new Event('error'))); }
  };
})();
