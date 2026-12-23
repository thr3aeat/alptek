/* Eski tarayıcı tamamlayıcıları */
(function () {
  const def = (o, k, f) => { if (o && !o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); };
  def(String.prototype, 'padStart', function (l, c) { let s = String(this); c = c || ' '; while (s.length < l) s = c + s; return s; });
  def(Array.prototype, 'includes', function (x) { return this.indexOf(x) >= 0; });
  def(Array.prototype, 'flat', function () { return this.reduce((a, x) => a.concat(x), []); });
  def(Array.prototype, 'flatMap', function (f) { return this.map(f).reduce((a, x) => a.concat(x), []); });
  def(Object, 'values', (o) => Object.keys(o).map((k) => o[k]));
  def(Object, 'entries', (o) => Object.keys(o).map((k) => [k, o[k]]));
  def(Object, 'fromEntries', (it) => { const o = {}; Array.from(it).forEach((p) => (o[p[0]] = p[1])); return o; });
  def(Promise.prototype, 'finally', function (f) { return this.then((v) => { f(); return v; }, (e) => { f(); throw e; }); });
  def(NodeList.prototype, 'forEach', Array.prototype.forEach);
  def(NodeList.prototype, Symbol.iterator, Array.prototype[Symbol.iterator]);
  const E = Element.prototype;
  const nodes = (a) => { const f = document.createDocumentFragment(); Array.from(a).forEach((x) => f.appendChild(typeof x === 'string' ? document.createTextNode(x) : x)); return f; };
  def(E, 'append', function () { this.appendChild(nodes(arguments)); });
  def(E, 'prepend', function () { this.insertBefore(nodes(arguments), this.firstChild); });
  def(E, 'closest', function (s) { let e = this; while (e && e.nodeType === 1) { if ((e.matches || e.webkitMatchesSelector).call(e, s)) return e; e = e.parentNode; } return null; });
  if (!window.AbortController) window.AbortController = function () { this.signal = undefined; this.abort = function () {}; };
  if (Intl.DateTimeFormat && !Intl.DateTimeFormat.prototype.formatToParts) {
    Intl.DateTimeFormat.prototype.formatToParts = function (d) { // yalnız partsIn için gereken alanlar
      const o = this.resolvedOptions(), g = (x) => new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: o.timeZone }, x)).format(d);
      const [mo, da, y] = g({ year: 'numeric', month: '2-digit', day: '2-digit' }).split('/'), [h, mi, s] = g({ hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).split(':');
      return [['year', y], ['month', mo], ['day', da], ['hour', h], ['minute', mi], ['second', s], ['weekday', '']].map((p) => ({ type: p[0], value: p[1] }));
    };
  }
})();
