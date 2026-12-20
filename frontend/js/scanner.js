(function () {
  const MAX = 10 * 1024 * 1024, TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const $ = (id) => document.getElementById(id);
  const drop = $('drop'), input = $('file'), btn = $('analyse'), status = $('status'), preview = $('preview'), out = $('results');
  let file = null, url = null;

  const setStatus = (msg, err) => { status.textContent = msg; status.className = 'status' + (err ? ' err' : ''); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const size = (n) => n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB';

  function choose(f) {
    out.classList.add('hidden');
    if (!f) return;
    if (!TYPES.includes(f.type)) return setStatus('Unsupported file type. Choose a JPG, PNG or WebP image.', true);
    if (f.size > MAX) return setStatus('File is too large (' + size(f.size) + '). Maximum size is 10 MB.', true);
    file = f;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f);
    preview.innerHTML = '<img alt="Selected image preview">';
    preview.firstChild.src = url;
    btn.disabled = false;
    setStatus(f.name + ' (' + size(f.size) + ') is ready to analyse.');
  }

  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); choose(e.dataTransfer.files[0]); });
  input.addEventListener('change', () => choose(input.files[0]));

  btn.addEventListener('click', async () => {
    if (!file) return;
    btn.disabled = true; preview.classList.add('busy'); setStatus('Analysing image…');
    const fd = new FormData(); fd.append('image', file);
    try {
      const token = sessionStorage.getItem('veritas_token');
      const res = await fetch('/api/analyze/image', { method: 'POST', body: fd, headers: token ? { Authorization: 'Bearer ' + token } : {} });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');
      render(data); setStatus('Analysis complete.');
    } catch (e) { setStatus(e.message, true); }
    finally { preview.classList.remove('busy'); btn.disabled = false; }
  });

  function render(d) {
    const f = d.forensics, p = d.prediction;
    const pred = p.available
      ? `<p><strong>${esc(p.label)}</strong> with ${(p.confidence * 100).toFixed(1)}% model confidence.</p>`
      : `<p><span class="pill">AI detection model unavailable</span></p><p>No prediction or confidence score was produced.</p>`;
    out.innerHTML = `
      <div class="grid">
        <section class="card accent"><h3>Image classification</h3>${pred}</section>
        <section class="card"><h3>Manipulation indicators</h3>${d.indicators.length ? '<ul class="plain">' + d.indicators.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>' : '<p>No indicators reported. This is not confirmation the image is unaltered.</p>'}</section>
      </div>
      <section class="card" style="margin-top:1rem"><h3>Technical metadata</h3><dl>
        <dt>Format</dt><dd>${esc(f.format)}</dd><dt>Dimensions</dt><dd>${f.width} × ${f.height}px</dd>
        <dt>File size</dt><dd>${size(f.sizeBytes)}</dd><dt>Colour space</dt><dd>${esc(f.colorSpace)}, ${f.channels} channels</dd>
        <dt>EXIF present</dt><dd>${f.hasExif ? 'Yes' : 'No'}</dd><dt>Analysed</dt><dd>${esc(new Date(d.analyzedAt).toLocaleString())}</dd>
        <dt>SHA-256</dt><dd class="hash">${esc(f.sha256)}</dd></dl>
        ${f.notes.length ? '<ul class="plain" style="margin-top:1rem">' + f.notes.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul>' : ''}</section>
      <section class="card" style="margin-top:1rem"><h3>Limitations</h3><ul class="plain">${d.limitations.map((l) => '<li>' + esc(l) + '</li>').join('')}</ul></section>`;
    out.classList.remove('hidden');
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
