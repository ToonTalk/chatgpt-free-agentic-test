// Test stand-in for the Gemini API, injected by hand into the page under test.
// It never contacts Google: every request to generativelanguage.googleapis.com
// is answered locally and recorded in window.__reqs so the tests can see what
// the app actually sent (system prompt, how much history, tools, model).
(function () {
  if (window.__mockInstalled) return;
  window.__mockInstalled = true;
  window.__reqs = [];
  window.__alerts = [];
  window.__critCount = 0;
  const realFetch = window.fetch.bind(window);
  window.alert = m => { window.__alerts.push(String(m)); };
  window.confirm = () => true;
  window.prompt = (m, d) => d || 'test';
  const oc = URL.createObjectURL.bind(URL);
  window.__blobs = [];
  URL.createObjectURL = b => { window.__blobs.push(b); return oc(b); };
  HTMLAnchorElement.prototype.click = function () { window.__dl = { download: this.download, href: this.href }; };
  window.fetch = async (url, opts = {}) => {
    const u = String(url && url.url ? url.url : url);
    if (!/generativelanguage\.googleapis\.com/.test(u)) return realFetch(url, opts);
    let body = {};
    try { body = JSON.parse(opts.body); } catch (e) {}
    const si = body.systemInstruction || body.system_instruction || {};
    const sys = (si.parts || []).map(p => p.text).join(' ');
    const contents = body.contents || [];
    const lastParts = (contents[contents.length - 1] || {}).parts || [];
    const last = lastParts.map(p => p.text || (p.inlineData || p.inline_data ? '[image]' : '')).join(' ');
    const tools = JSON.stringify(body.tools || []);
    const model = (u.match(/models\/([^:?]+)/) || [])[1];
    const images = JSON.stringify(body).match(/inline_?[dD]ata/g);
    window.__reqs.push({ model, method: (u.match(/:(\w+)/g) || []).pop(), sys, n: contents.length, roles: contents.map(c => c.role).join(','), last, tools, images: images ? images.length : 0, gen: JSON.stringify(body.generationConfig || {}) });
    await new Promise(r => setTimeout(r, 250));
    let text;
    if (/APPROVED or REDO/i.test(sys)) text = (++window.__critCount) < 2 ? 'REDO: add an example.' : 'APPROVED';
    else text = '## Reply from ' + (sys.slice(0, 30) || 'no system prompt') + '\n\n- **echo**: ' + last.slice(0, 100) + '\n- turns seen: ' + contents.length + '\n\n`code` and *italics*';
    const parts = [{ text }];
    if (/image/i.test(model || '') || /IMAGE/.test(JSON.stringify(body.generationConfig || {}))) {
      // 1x1 red PNG, so image-generating agents have something to show
      parts.push({ inlineData: { mimeType: 'image/png', data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==' } });
    }
    const cand = { content: { role: 'model', parts }, finishReason: 'STOP' };
    if (/google_?search/i.test(tools)) cand.groundingMetadata = { groundingChunks: [{ web: { uri: 'https://example.com/source-a', title: 'Example Source A' } }, { web: { uri: 'https://example.org/source-b', title: 'Example Source B' } }] };
    return new Response(JSON.stringify({ candidates: [cand] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
})();
