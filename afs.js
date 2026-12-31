/*!
 * AFS 2.0.0: Always Finnish Summertime (UTC+3, the clocks never change).
 * Usage: <script src="https://jiidu.github.io/afs/afs.js"></script>
 * Provides the global AFS object and the <afs-time> element.
 */
(function (root) {
  "use strict";

  var OFFSET_HOURS = 3;
  var OFFSET_MS = OFFSET_HOURS * 3600000;
  var LOCALES = {
    fi: {
      weekdays: ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"],
      months: ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta",
        "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"]
    },
    en: {
      weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      months: ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"]
    }
  };
  function locale(name) { return LOCALES[String(name || "fi").slice(0, 2).toLowerCase()] || LOCALES.fi; }

  function pad(n, len) { n = String(n); while (n.length < (len || 2)) n = "0" + n; return n; }

  function toMs(d) {
    if (d == null) return Date.now();
    if (d instanceof Date) return d.getTime();
    if (typeof d === "number") return d;
    var t = new Date(d).getTime();
    if (isNaN(t)) throw new TypeError("AFS: unknown time: " + d);
    return t;
  }

  // EU rule: summer time starts on the last Sunday of March at 01:00 UTC
  // and ends on the last Sunday of October at 01:00 UTC.
  function lastSundayUTC(year, month) {
    var d = new Date(Date.UTC(year, month + 1, 0, 1, 0, 0));
    d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    return d.getTime();
  }

  function finlandOffsetHours(d) {
    var ms = toMs(d);
    var y = new Date(ms).getUTCFullYear();
    return (ms >= lastSundayUTC(y, 2) && ms < lastSundayUTC(y, 9)) ? 3 : 2;
  }

  function parts(d, lang) {
    var j = new Date(toMs(d) + OFFSET_MS);
    var L = locale(lang);
    return {
      year: j.getUTCFullYear(),
      month: j.getUTCMonth() + 1,
      day: j.getUTCDate(),
      hours: j.getUTCHours(),
      minutes: j.getUTCMinutes(),
      seconds: j.getUTCSeconds(),
      milliseconds: j.getUTCMilliseconds(),
      weekday: j.getUTCDay(),
      weekdayName: L.weekdays[j.getUTCDay()],
      monthName: L.months[j.getUTCMonth()]
    };
  }

  /**
   * Formats a time in AFS.
   * Tokens: YYYY MMMM MM M DD D dddd HH H mm ss zz Z, and [text] as is.
   * lang: "fi" (default) or "en" for the names of weekdays and months.
   */
  function format(d, pattern, lang) {
    var p = parts(d, lang);
    return String(pattern || "HH:mm:ss").replace(
      /\[([^\]]*)\]|YYYY|MMMM|MM|M|DD|D|dddd|HH|H|mm|ss|zz|Z/g,
      function (tok, literal) {
        if (literal !== undefined) return literal;
        switch (tok) {
          case "YYYY": return String(p.year);
          case "MMMM": return p.monthName;
          case "MM": return pad(p.month);
          case "M": return String(p.month);
          case "DD": return pad(p.day);
          case "D": return String(p.day);
          case "dddd": return p.weekdayName;
          case "HH": return pad(p.hours);
          case "H": return String(p.hours);
          case "mm": return pad(p.minutes);
          case "ss": return pad(p.seconds);
          case "zz": return "AFS";
          case "Z": return "+03:00";
        }
        return tok;
      });
  }

  function toISOString(d) {
    var p = parts(d);
    return format(d, "YYYY-MM-DD[T]HH:mm:ss") + "." + pad(p.milliseconds, 3) + "+03:00";
  }

  function nextFinnishClockChange(d) {
    var ms = toMs(d);
    var y = new Date(ms).getUTCFullYear();
    var c = [lastSundayUTC(y, 2), lastSundayUTC(y, 9), lastSundayUTC(y + 1, 2)];
    for (var i = 0; i < c.length; i++) if (c[i] > ms) return new Date(c[i]);
    return null;
  }

  function now(d) {
    var ms = toMs(d);
    var fo = finlandOffsetHours(ms);
    return {
      iso: toISOString(ms),
      time: format(ms, "HH:mm:ss"),
      date: format(ms, "D.M.YYYY"),
      timestamp: ms,
      offset: "+03:00",
      abbreviation: "AFS",
      parts: parts(ms),
      finland: {
        offset: "+0" + fo + ":00",
        abbreviation: fo === 3 ? "EEST" : "EET",
        isSummerTime: fo === 3
      },
      aheadOfFinlandHours: OFFSET_HOURS - fo,
      nextFinnishClockChange: nextFinnishClockChange(ms).toISOString()
    };
  }

  /** Calls the callback at the start of every second. Returns a function that stops the calls. */
  function watch(callback) {
    var timer = null, stopped = false;
    function loop() {
      if (stopped) return;
      callback(now());
      timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
    }
    loop();
    return function stop() { stopped = true; clearTimeout(timer); };
  }

  var AFS = {
    version: "2.0.0",
    locales: LOCALES,
    offsetHours: OFFSET_HOURS,
    offset: "+03:00",
    abbreviation: "AFS",
    now: now,
    parts: parts,
    format: format,
    toISOString: toISOString,
    finlandOffsetHours: finlandOffsetHours,
    nextFinnishClockChange: nextFinnishClockChange,
    watch: watch
  };

  // <afs-time format="HH:mm"></afs-time>
  if (typeof root.customElements !== "undefined" && typeof root.HTMLElement !== "undefined"
      && !root.customElements.get("afs-time")) {
    var elements = new Set();
    var stopShared = null;
    var render = function (el) {
      var lang = el.getAttribute("locale");
      if (!lang && el.closest) { var host = el.closest("[lang]"); lang = host ? host.getAttribute("lang") : null; }
      el.textContent = format(Date.now(), el.getAttribute("format") || "HH:mm:ss", lang);
    };
    var AfsTimeElement = function () { return Reflect.construct(root.HTMLElement, [], AfsTimeElement); };
    AfsTimeElement.prototype = Object.create(root.HTMLElement.prototype);
    AfsTimeElement.prototype.constructor = AfsTimeElement;
    Object.setPrototypeOf(AfsTimeElement, root.HTMLElement);
    Object.defineProperty(AfsTimeElement, "observedAttributes", { get: function () { return ["format", "locale"]; } });
    AfsTimeElement.prototype.connectedCallback = function () {
      if (!this.hasAttribute("role")) this.setAttribute("role", "timer");
      elements.add(this);
      render(this);
      if (!stopShared) stopShared = watch(function () { elements.forEach(render); });
    };
    AfsTimeElement.prototype.disconnectedCallback = function () {
      elements.delete(this);
      if (elements.size === 0 && stopShared) { stopShared(); stopShared = null; }
    };
    AfsTimeElement.prototype.attributeChangedCallback = function () { if (this.isConnected) render(this); };
    root.customElements.define("afs-time", AfsTimeElement);
  }

  if (typeof module === "object" && module.exports) module.exports = AFS;
  else root.AFS = AFS;
})(typeof window !== "undefined" ? window : globalThis);
