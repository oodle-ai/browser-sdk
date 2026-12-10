const ia = [
  "hidden",
  "mask",
  "mask-user-input",
  "allow"
], ai = {
  hidden: "rr-block",
  mask: "rr-mask"
};
function sa(e) {
  const t = ["oodle", "dd"].flatMap((r) => [
    `[data-${r}-privacy="${e}"]`,
    `.${r}-privacy-${e}`
  ]), n = ai[e];
  return [...t, "." + n];
}
const aa = sa("hidden").join(",");
function ci(e, t) {
  if (e === "INPUT") {
    const i = (t("type") ?? "").toLowerCase(), s = t("autocomplete") ?? "";
    if (i === "password" || i === "email" || i === "tel" || i === "hidden" || s.startsWith("cc-") || s.endsWith("-password") || // A password field that now shows its text.
    t("data-rr-is-password") != null)
      return "mask";
  }
  const n = (t("class") ?? "").split(/\s+/), r = t("data-oodle-privacy"), o = t("data-dd-privacy");
  return ia.find(
    (i) => r === i || o === i || n.includes("oodle-privacy-" + i) || n.includes("dd-privacy-" + i) || n.includes(ai[i] ?? " ")
  );
}
function ui(e) {
  var t;
  return e.parentNode ? e.parentNode : e.host ? e.host : ((t = e.defaultView) == null ? void 0 : t.frameElement) ?? null;
}
function li(e) {
  let t;
  for (let n = e; n; n = ui(n)) {
    if (n.nodeType !== 1) continue;
    const r = ci(n.tagName.toUpperCase(), (o) => n.getAttribute(o));
    if (r === "hidden") return r;
    t ?? (t = r);
  }
  return t;
}
function fi(e, t) {
  const n = (t("class") ?? "").split(/\s+/), r = (o) => t("data-dd-privacy") === o || n.includes("dd-privacy-" + o);
  return e === "mask" || r("mask") ? "mask" : r("mask-user-input") ? "mask-user-input" : e;
}
function ca(e) {
  let t = "allow";
  for (let n = e; n; n = ui(n))
    n.nodeType === 1 && (t = fi(t, (r) => n.getAttribute(r)));
  return t;
}
const di = "__oodleOriginal";
function Lr(e) {
  try {
    const t = console.warn;
    (t[di] ?? t).call(
      console,
      "[@oodle-ai/rum] " + e
    );
  } catch {
  }
}
const on = [
  "error",
  "warn"
];
function ua() {
  return {
    patterns: [],
    maskFn: null,
    referrer: "path",
    consoleLevels: on,
    messages: "full",
    strict: !1,
    actionText: "full",
    userAgent: "full",
    queryStrings: "events",
    userInfo: "full",
    keepParams: []
  };
}
let A = ua();
const jn = "/:redacted", la = 256, St = /* @__PURE__ */ new Map();
let or = !1;
const Oe = Lr;
function qe(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (Oe(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function fa(e) {
  if (typeof e != "string" || !e.startsWith("/")) return null;
  const t = e.split("/").slice(1);
  t.length > 0 && t[t.length - 1] === "" && t.pop();
  let n = !1;
  t.length > 0 && t[t.length - 1] === "*" && (n = !0, t.pop());
  for (const r of t)
    if (r === "" || r === ":" || r.includes("*"))
      return null;
  return { segs: t, rest: n };
}
function da(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return Oe(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = fa(n);
    r ? t.push(r) : Oe(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function pa(e) {
  if (e === void 0) return on;
  if (!Array.isArray(e))
    return Oe(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = on.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !on.includes(n)
  ) && Oe(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function ma(e) {
  St.clear(), or = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && Oe("maskUrlPath must be a function. It is ignored."), A = {
    patterns: da(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: qe(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: pa(
      e.consoleLevels
    ),
    messages: qe(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    strict: e.privacyLevel === "mask-strict",
    // Text the replay masks must not reappear in click events.
    actionText: qe(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" || e.privacyLevel === "mask-strict" ? "mask" : "full",
      "mask"
    ),
    userAgent: qe(
      "userAgent",
      e.userAgent,
      ["full", "none"],
      "full",
      "none"
    ),
    queryStrings: qe(
      "stripQueryStrings",
      e.stripQueryStrings,
      ["events", "all"],
      "events",
      "all"
    ),
    userInfo: qe(
      "userInfo",
      e.userInfo,
      ["full", "id", "none"],
      "full",
      "none"
    ),
    keepParams: Array.isArray(e.viewUrlQueryParams) ? e.viewUrlQueryParams : []
  };
}
function Mr() {
  return A.patterns.length > 0 || A.maskFn !== null;
}
function ha(e) {
  const t = e.split("/").slice(1), n = t.length > 0 && t[t.length - 1] === "";
  n && t.pop();
  for (const r of A.patterns) {
    if (r.rest) {
      if (t.length < r.segs.length) continue;
    } else if (t.length !== r.segs.length)
      continue;
    let o = !0;
    for (let s = 0; s < r.segs.length; s++) {
      const a = r.segs[s];
      if (a[0] === ":") {
        if (t[s] === "") {
          o = !1;
          break;
        }
      } else if (a !== t[s]) {
        o = !1;
        break;
      }
    }
    if (!o) continue;
    let i = "/" + r.segs.join("/");
    return r.rest && t.length > r.segs.length && (i += (r.segs.length > 0 ? "/" : "") + "*"), n && !i.endsWith("/") && (i += "/"), i;
  }
  return e;
}
function ya(e) {
  let t = A.patterns.length > 0 ? ha(e) : e;
  if (A.maskFn)
    try {
      const n = A.maskFn(t);
      t = typeof n == "string" ? n : jn;
    } catch (n) {
      or || (or = !0, Oe(
        `maskUrlPath threw. Paths are sent as '${jn}' until it is fixed: ${String(n)}`
      )), t = jn;
    }
  return t;
}
function ge(e) {
  if (!Mr()) return e;
  const t = St.get(e);
  if (t !== void 0) return t;
  const n = ya(e);
  return St.size >= la && St.clear(), St.set(e, n), n;
}
function ga(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function jt(e, t) {
  if (ga(e)) {
    let n;
    try {
      n = new URL(e);
    } catch {
      return e;
    }
    return n.protocol !== "http:" && n.protocol !== "https:" ? n.protocol === "data:" ? "data:" : n.origin + n.pathname : n.origin + ge(n.pathname);
  }
  try {
    const n = t ?? (typeof location < "u" ? location.href : "http://localhost/"), r = new URL(e, n);
    return r.origin === new URL(n).origin ? ge(r.pathname) : r.origin + ge(r.pathname);
  } catch {
    const n = e.search(/[?#]/);
    return n >= 0 ? e.slice(0, n) : e;
  }
}
function pi(e) {
  return !Mr() || typeof e != "string" ? e : Rr(e, (t) => t.search + t.hash);
}
function Jf() {
  return Mr() || A.queryStrings === "all";
}
function _a(e) {
  return A.queryStrings !== "all" ? pi(e) : typeof e != "string" ? e : Rr(e, (t) => {
    const n = A.keepParams;
    if (n.length === 0 || !t.search) return "";
    const r = new URLSearchParams();
    t.searchParams.forEach((i, s) => {
      n.includes(s) && r.append(s, i);
    });
    const o = r.toString();
    return o ? "?" + o : "";
  });
}
function Qf(e) {
  return A.queryStrings !== "all" ? pi(e) : typeof e != "string" ? e : Rr(e, () => "");
}
function Rr(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + ge(n.pathname) + t(n);
}
let co = null, uo = "", lo = null;
function va(e) {
  if (e === co && lo === A)
    return uo;
  let t = "";
  if (e && A.referrer !== "none")
    try {
      const n = new URL(e);
      t = A.referrer === "origin" ? n.origin : n.origin + ge(n.pathname);
    } catch {
      t = A.referrer === "origin" ? "" : e;
    }
  return co = e, uo = t, lo = A, t;
}
function wa() {
  return A.consoleLevels;
}
function Sa() {
  return A.userAgent === "full";
}
function Ea(e, t, n) {
  switch (A.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const Ta = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], ba = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, Aa = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, Ia = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, ka = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, Ca = /\d{4,}/g, fo = 8192;
function La(e) {
  if (!e) return e;
  let t = e.length > fo ? e.slice(0, fo) + "… [truncated]" : e;
  t = t.replace(ba, (n) => jt(n)), t.includes("@") && (t = t.replace(Aa, "<email>"));
  for (const [n, r] of Ta)
    t = t.replace(n, r);
  return t = t.replace(Ia, "<id>"), t = t.replace(ka, "<id>"), t = t.replace(Ca, "<n>"), t;
}
const Ma = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function zt(e) {
  switch (A.messages) {
    case "full":
      return e;
    case "scrub":
      return La(e);
    default:
      return "";
  }
}
function Or(e, t) {
  if (A.messages === "full" || !e || !t) return e;
  const n = Ma.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = zt(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const mi = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden,[data-dd-privacy="hidden"],.dd-privacy-hidden', hi = '[data-oodle-privacy="mask"],.oodle-privacy-mask,[data-dd-privacy="mask"],.dd-privacy-mask', yi = mi + "," + hi + ",.rr-block,.rr-mask";
function yn(e) {
  try {
    return A.strict && li(e) === "allow" ? !1 : A.actionText === "mask" ? !0 : typeof e.closest == "function" && e.closest(yi) !== null;
  } catch {
    return !0;
  }
}
let ir = null;
function Ra(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function Oa(e) {
  if (!Ra(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = xa(
    e.viewUrlQueryParams
  );
  return ma({ ...e, viewUrlQueryParams: t }), ir = { ...e, viewUrlQueryParams: t }, !0;
}
function xa(e) {
  if (e === void 0) return;
  if (!Array.isArray(e)) {
    console.warn(
      "[@oodle-ai/rum] viewUrlQueryParams must be an array of parameter names. It is ignored."
    );
    return;
  }
  const t = e.filter(
    (n) => typeof n == "string" && n !== ""
  );
  return t.length !== e.length && console.warn(
    "[@oodle-ai/rum] viewUrlQueryParams holds values that are not parameter names. They are ignored."
  ), t;
}
function x() {
  if (!ir)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return ir;
}
const xr = "__oodle_session_v2", Pr = "__oodle_tab", po = "__oodle_session", gi = 900 * 1e3, Dr = 14400 * 1e3, Nr = 1e3;
function Ne() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (e) => {
      const t = Math.random() * 16 | 0;
      return (e === "x" ? t : t & 3 | 8).toString(16);
    }
  );
}
let Tt = null, $ = null;
function Ur(e, t) {
  try {
    const n = e == null ? void 0 : e.getItem(t);
    return n ? JSON.parse(n) : null;
  } catch {
    return null;
  }
}
function Hr(e, t, n) {
  try {
    e == null || e.setItem(t, JSON.stringify(n));
  } catch {
  }
}
function _i() {
  try {
    return typeof localStorage < "u" ? localStorage : void 0;
  } catch {
    return;
  }
}
function Xt() {
  try {
    return typeof sessionStorage < "u" ? sessionStorage : void 0;
  } catch {
    return;
  }
}
const Pa = 1e3;
let we = 0;
function Z() {
  const e = Date.now();
  if (Tt && e - we < Pa) return Tt;
  we = e;
  const t = Ur(_i(), xr);
  return t && typeof t.id == "string" && t.id ? Da({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : Tt;
}
const $e = /* @__PURE__ */ new Map();
function vi(e) {
  const t = $e.get(e.id);
  if ($e.set(e.id, {
    lastActivity: Math.max((t == null ? void 0 : t.lastActivity) ?? 0, e.lastActivity),
    createdAt: e.createdAt
  }), $e.size > 20) {
    const n = $e.keys().next().value;
    n !== void 0 && $e.delete(n);
  }
}
function Da(e) {
  return e && (Tt = e, vi(e)), e;
}
function tn(e) {
  Tt = e, vi(e), we = Date.now(), Hr(_i(), xr, e);
}
function Pn() {
  if ($) return $;
  const e = Ur(Xt(), Pr);
  if (e && typeof e.tabId == "string") {
    const t = {
      tabId: e.tabId,
      sessionId: e.sessionId ?? "",
      viewCount: e.viewCount ?? 0,
      errorCount: e.errorCount ?? 0,
      actionCount: e.actionCount ?? 0,
      replaySegmentSeq: e.replaySegmentSeq ?? 0,
      legacyReplay: e.legacyReplay ?? !1,
      lastViewPath: e.lastViewPath ?? "",
      lastViewSession: e.lastViewSession ?? ""
    };
    return $ = t, t;
  }
  return $;
}
function Na(e) {
  $ = e, Hr(Xt(), Pr, e);
}
let ze = null;
function Ua(e) {
  $ = e, !ze && (ze = setTimeout(() => {
    ze = null, $ && Hr(Xt(), Pr, $);
  }, 1e3));
}
function Ue(e) {
  ze && (clearTimeout(ze), ze = null), Na(e);
}
let wi = 100, Si = 100;
function Ha(e, t) {
  wi = Math.max(0, Math.min(100, e)), Si = Math.max(0, Math.min(100, t));
}
function mo(e) {
  return Math.random() * 100 < e;
}
function ct(e, t) {
  return !!e && t - e.lastActivity <= gi && t - e.createdAt <= Dr;
}
function Fa(e) {
  var r;
  const t = Ur(Xt(), po);
  if (!t || typeof t.id != "string") return !1;
  const n = {
    id: t.id,
    createdAt: t.createdAt ?? e,
    lastActivity: t.lastActivity ?? e,
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: !0
  };
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > Dr)
    return !1;
  tn(n), Ue({
    tabId: Ne(),
    sessionId: n.id,
    viewCount: t.viewCount ?? 0,
    errorCount: t.errorCount ?? 0,
    actionCount: t.actionCount ?? 0,
    replaySegmentSeq: t.replaySegmentSeq ?? 0,
    legacyReplay: !0,
    lastViewPath: "",
    lastViewSession: ""
  });
  try {
    (r = Xt()) == null || r.removeItem(po);
  } catch {
  }
  return !0;
}
function Ba(e) {
  const t = mo(wi), n = {
    id: Ne(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && mo(Si),
    started: !1
  };
  return tn(n), n;
}
const sr = /* @__PURE__ */ new Set();
function qa(e) {
  return sr.add(e), () => sr.delete(e);
}
function Se() {
  let e = Pn();
  return e || (e = {
    tabId: Ne(),
    sessionId: "",
    viewCount: 0,
    errorCount: 0,
    actionCount: 0,
    replaySegmentSeq: 0,
    legacyReplay: !1,
    lastViewPath: "",
    lastViewSession: ""
  }, Ue(e)), e;
}
function Dn(e) {
  const t = Se();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, Ue(t), n)
    for (const r of sr)
      try {
        r(n, e);
      } catch {
      }
}
let bt = 0;
function ho() {
  const e = Date.now();
  we = 0;
  const t = Z();
  ct(t, e) && (e - bt >= Nr && (t.lastActivity = Math.max(t.lastActivity, e), tn(t), bt = e), Dn(t.id));
}
const Va = 6e4;
function Ei() {
  const e = Date.now();
  let t = Z();
  ct(t, e) || (we = 0, t = Z()), ct(t, e) ? e - bt >= Nr && (t.lastActivity = Math.max(t.lastActivity, e), tn(t), bt = e) : (Fa(e) ? t = Z() : (t = Ba(e), za(t)), bt = e), t && Dn(t.id);
}
const $a = 100, ja = 2e3;
function za(e) {
  setTimeout(() => {
    var n;
    we = 0;
    const t = Z();
    t && t.id !== e.id && ct(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= ja && ((n = Pn()) == null ? void 0 : n.sessionId) === e.id && Dn(t.id);
  }, $a);
}
function ee() {
  var r;
  const e = Date.now(), t = Z();
  if (!ct(t, e)) return "";
  const n = (r = Pn()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (Dn(t.id), t.id);
}
function Ti(e) {
  we = 0;
  const t = Z(), n = t && t.id === e ? t : $e.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + gi,
    n.createdAt + Dr
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function bi() {
  return Se().tabId;
}
function Xa() {
  return Se().legacyReplay;
}
function Wa() {
  const e = Date.now(), t = Z();
  return !ct(t, e) || t.started ? !1 : (t.started = !0, tn(t), !0);
}
function Ya() {
  if (!ee()) return 0;
  const e = Se(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, Ue(e), t;
}
function Ai() {
  const e = Z();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function Ii() {
  const e = Z();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let At = null, It = null, sn = null, kt = null;
const ki = ["click", "keydown", "touchstart", "scroll"];
let G = null;
function Ka() {
  if (typeof BroadcastChannel > "u") return;
  try {
    G = new BroadcastChannel("oodle_rum_tabs");
  } catch {
    G = null;
    return;
  }
  const e = Se().tabId, t = Date.now();
  G.onmessage = (n) => {
    const r = n.data, o = Se();
    !r || r.tabId !== o.tabId || (r.type === "hello" ? G == null || G.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = Ne(), o.replaySegmentSeq = 0, Ue(o)));
  }, G.postMessage({ type: "hello", tabId: e });
}
function Ga() {
  if (typeof document > "u") return;
  Ci(), Ka();
  let e = 0;
  At = () => {
    const t = Date.now();
    t - e < Nr || (e = t, Ei());
  };
  for (const t of ki)
    document.addEventListener(t, At, {
      capture: !0,
      passive: !0
    });
  kt = (t) => {
    t.key === xr && (we = 0);
  }, window.addEventListener("storage", kt), It = () => {
    document.visibilityState === "visible" ? ho() : $ && Ue($);
  }, document.addEventListener("visibilitychange", It), sn = setInterval(() => {
    document.visibilityState === "visible" && ho();
  }, Va);
}
function Ci() {
  if (!(typeof document > "u")) {
    if (At) {
      for (const e of ki)
        document.removeEventListener(e, At, {
          capture: !0
        });
      At = null;
    }
    It && (document.removeEventListener("visibilitychange", It), It = null), sn && (clearInterval(sn), sn = null), G && (G.close(), G = null), kt && (window.removeEventListener("storage", kt), kt = null);
  }
}
function Li(e) {
  if (!ee()) return;
  const t = Se();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, Ua(t);
}
function Ja(e) {
  const t = ee();
  if (!t) return "";
  const n = Se(), r = n.lastViewSession === t ? n.lastViewPath : "";
  return n.lastViewPath = e, n.lastViewSession = t, Ue(n), r;
}
function Qa() {
  const e = $ ?? Pn();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let j = null;
function Za(e) {
  j = e;
}
function Mi() {
  return (j == null ? void 0 : j.id) ?? "";
}
function ec() {
  return (j == null ? void 0 : j.name) ?? "";
}
function tc() {
  return (j == null ? void 0 : j.email) ?? "";
}
function nc() {
  return j ? "identified" : "anonymous";
}
const rc = 5e5;
function gn(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > rc) return n;
    const i = o.pop();
    if (i == null) {
      n += 4;
      continue;
    }
    switch (typeof i) {
      case "string":
        n += i.length + 2;
        break;
      case "number":
        n += 8;
        break;
      case "boolean":
        n += 5;
        break;
      case "object": {
        if (Array.isArray(i)) {
          n += 2 + i.length;
          for (let s = 0; s < i.length; s++)
            o.push(i[s]);
        } else {
          n += 2;
          for (const s in i)
            Object.prototype.hasOwnProperty.call(
              i,
              s
            ) && (n += s.length + 4, o.push(
              i[s]
            ));
        }
        break;
      }
    }
  }
  return n;
}
let Wt = {};
function oc(e) {
  e && (Wt = { ...e, ...Wt });
}
function ic(e) {
  Wt = { ...Wt, ...e };
}
function sc() {
  return Wt;
}
const ac = 6e4, cc = "sdk_telemetry", Q = {
  events_rate_limited: 0,
  events_should_send_dropped: 0,
  send_failures: 0,
  compression_failures: 0,
  retry_drops: 0,
  transport_drops: 0,
  exit_send_failures: 0,
  replay_events_dropped: 0,
  replay_rebases: 0,
  replay_overload_pauses: 0,
  replay_expensive_snapshots: 0,
  replay_attributes_throttled: 0,
  replay_emit_errors: 0,
  replay_full_snapshots: 0,
  replay_snapshot_ms_total: 0,
  replay_snapshot_ms_max: 0
};
function P(e, t = 1) {
  Q[e] += t;
}
function Ri(e) {
  const t = Math.round(e);
  Q.replay_full_snapshots += 1, Q.replay_snapshot_ms_total += t, t > Q.replay_snapshot_ms_max && (Q.replay_snapshot_ms_max = t);
}
function uc() {
  for (const e in Q)
    if (Q[e] > 0)
      return !0;
  return !1;
}
function ar() {
  if (!uc()) return;
  const e = { ...Q };
  for (const t in Q)
    Q[t] = 0;
  jr(cc, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Ct = null, Lt = null;
function lc() {
  Ct || (Ct = setInterval(
    ar,
    ac
  ), typeof document < "u" && (Lt = () => {
    document.visibilityState === "hidden" && ar();
  }, document.addEventListener(
    "visibilitychange",
    Lt
  )));
}
function fc() {
  Ct && (clearInterval(Ct), Ct = null), Lt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Lt
  ), Lt = null), ar();
}
var U = Uint8Array, D = Uint16Array, Fr = Int32Array, Br = new U([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), qr = new U([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), yo = new U([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Oi = function(e, t) {
  for (var n = new D(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new Fr(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, xi = Oi(Br, 2), dc = xi.b, cr = xi.r;
dc[28] = 258, cr[258] = 28;
var pc = Oi(qr, 0), go = pc.r, ur = new D(32768);
for (var S = 0; S < 32768; ++S) {
  var pe = (S & 43690) >> 1 | (S & 21845) << 1;
  pe = (pe & 52428) >> 2 | (pe & 13107) << 2, pe = (pe & 61680) >> 4 | (pe & 3855) << 4, ur[S] = ((pe & 65280) >> 8 | (pe & 255) << 8) >> 1;
}
var Mt = (function(e, t, n) {
  for (var r = e.length, o = 0, i = new D(t); o < r; ++o)
    e[o] && ++i[e[o] - 1];
  var s = new D(t);
  for (o = 1; o < t; ++o)
    s[o] = s[o - 1] + i[o - 1] << 1;
  var a;
  if (n) {
    a = new D(1 << t);
    var c = 15 - t;
    for (o = 0; o < r; ++o)
      if (e[o])
        for (var l = o << 4 | e[o], u = t - e[o], f = s[e[o] - 1]++ << u, d = f | (1 << u) - 1; f <= d; ++f)
          a[ur[f] >> c] = l;
  } else
    for (a = new D(r), o = 0; o < r; ++o)
      e[o] && (a[o] = ur[s[e[o] - 1]++] >> 15 - e[o]);
  return a;
}), xe = new U(288);
for (var S = 0; S < 144; ++S)
  xe[S] = 8;
for (var S = 144; S < 256; ++S)
  xe[S] = 9;
for (var S = 256; S < 280; ++S)
  xe[S] = 7;
for (var S = 280; S < 288; ++S)
  xe[S] = 8;
var _n = new U(32);
for (var S = 0; S < 32; ++S)
  _n[S] = 5;
var mc = /* @__PURE__ */ Mt(xe, 9, 0), hc = /* @__PURE__ */ Mt(_n, 5, 0), Pi = function(e) {
  return (e + 7) / 8 | 0;
}, Di = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new U(e.subarray(t, n));
}, ne = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, yt = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, zn = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: Ui, l: 0 };
  if (o == 1) {
    var s = new U(n[0].s + 1);
    return s[n[0].s] = 1, { t: s, l: 1 };
  }
  n.sort(function(L, _) {
    return L.f - _.f;
  }), n.push({ s: -1, f: 25001 });
  var a = n[0], c = n[1], l = 0, u = 1, f = 2;
  for (n[0] = { s: -1, f: a.f + c.f, l: a, r: c }; u != o - 1; )
    a = n[n[l].f < n[f].f ? l++ : f++], c = n[l != u && n[l].f < n[f].f ? l++ : f++], n[u++] = { s: -1, f: a.f + c.f, l: a, r: c };
  for (var d = i[0].s, r = 1; r < o; ++r)
    i[r].s > d && (d = i[r].s);
  var y = new D(d + 1), m = lr(n[u - 1], y, 0);
  if (m > t) {
    var r = 0, v = 0, k = m - t, C = 1 << k;
    for (i.sort(function(_, w) {
      return y[w.s] - y[_.s] || _.f - w.f;
    }); r < o; ++r) {
      var I = i[r].s;
      if (y[I] > t)
        v += C - (1 << m - y[I]), y[I] = t;
      else
        break;
    }
    for (v >>= k; v > 0; ) {
      var b = i[r].s;
      y[b] < t ? v -= 1 << t - y[b]++ - 1 : ++r;
    }
    for (; r >= 0 && v; --r) {
      var E = i[r].s;
      y[E] == t && (--y[E], ++v);
    }
    m = t;
  }
  return { t: new U(y), l: m };
}, lr = function(e, t, n) {
  return e.s == -1 ? Math.max(lr(e.l, t, n + 1), lr(e.r, t, n + 1)) : t[e.s] = n;
}, _o = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new D(++t), r = 0, o = e[0], i = 1, s = function(c) {
    n[r++] = c;
  }, a = 1; a <= t; ++a)
    if (e[a] == o && a != t)
      ++i;
    else {
      if (!o && i > 2) {
        for (; i > 138; i -= 138)
          s(32754);
        i > 2 && (s(i > 10 ? i - 11 << 5 | 28690 : i - 3 << 5 | 12305), i = 0);
      } else if (i > 3) {
        for (s(o), --i; i > 6; i -= 6)
          s(8304);
        i > 2 && (s(i - 3 << 5 | 8208), i = 0);
      }
      for (; i--; )
        s(o);
      i = 1, o = e[a];
    }
  return { c: n.subarray(0, r), n: t };
}, gt = function(e, t) {
  for (var n = 0, r = 0; r < t.length; ++r)
    n += e[r] * t[r];
  return n;
}, Ni = function(e, t, n) {
  var r = n.length, o = Pi(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, vo = function(e, t, n, r, o, i, s, a, c, l, u) {
  ne(t, u++, n), ++o[256];
  for (var f = zn(o, 15), d = f.t, y = f.l, m = zn(i, 15), v = m.t, k = m.l, C = _o(d), I = C.c, b = C.n, E = _o(v), L = E.c, _ = E.n, w = new D(19), h = 0; h < I.length; ++h)
    ++w[I[h] & 31];
  for (var h = 0; h < L.length; ++h)
    ++w[L[h] & 31];
  for (var p = zn(w, 7), T = p.t, te = p.l, R = 19; R > 4 && !T[yo[R - 1]]; --R)
    ;
  var He = l + 5 << 3, F = gt(o, xe) + gt(i, _n) + s, B = gt(o, d) + gt(i, v) + s + 14 + 3 * R + gt(w, T) + 2 * w[16] + 3 * w[17] + 7 * w[18];
  if (c >= 0 && He <= F && He <= B)
    return Ni(t, u, e.subarray(c, c + l));
  var X, M, q, de;
  if (ne(t, u, 1 + (B < F)), u += 2, B < F) {
    X = Mt(d, y, 0), M = d, q = Mt(v, k, 0), de = v;
    var Bn = Mt(T, te, 0);
    ne(t, u, b - 257), ne(t, u + 5, _ - 1), ne(t, u + 10, R - 4), u += 14;
    for (var h = 0; h < R; ++h)
      ne(t, u + 3 * h, T[yo[h]]);
    u += 3 * R;
    for (var W = [I, L], ht = 0; ht < 2; ++ht)
      for (var Fe = W[ht], h = 0; h < Fe.length; ++h) {
        var Y = Fe[h] & 31;
        ne(t, u, Bn[Y]), u += T[Y], Y > 15 && (ne(t, u, Fe[h] >> 5 & 127), u += Fe[h] >> 12);
      }
  } else
    X = mc, M = xe, q = hc, de = _n;
  for (var h = 0; h < a; ++h) {
    var O = r[h];
    if (O > 255) {
      var Y = O >> 18 & 31;
      yt(t, u, X[Y + 257]), u += M[Y + 257], Y > 7 && (ne(t, u, O >> 23 & 31), u += Br[Y]);
      var Be = O & 31;
      yt(t, u, q[Be]), u += de[Be], Be > 3 && (yt(t, u, O >> 5 & 8191), u += qr[Be]);
    } else
      yt(t, u, X[O]), u += M[O];
  }
  return yt(t, u, X[256]), u + M[256];
}, yc = /* @__PURE__ */ new Fr([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Ui = /* @__PURE__ */ new U(0), gc = function(e, t, n, r, o, i) {
  var s = i.z || e.length, a = new U(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), c = a.subarray(r, a.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var f = yc[t - 1], d = f >> 13, y = f & 8191, m = (1 << n) - 1, v = i.p || new D(32768), k = i.h || new D(m + 1), C = Math.ceil(n / 3), I = 2 * C, b = function($n) {
      return (e[$n] ^ e[$n + 1] << C ^ e[$n + 2] << I) & m;
    }, E = new Fr(25e3), L = new D(288), _ = new D(32), w = 0, h = 0, p = i.i || 0, T = 0, te = i.w || 0, R = 0; p + 2 < s; ++p) {
      var He = b(p), F = p & 32767, B = k[He];
      if (v[F] = B, k[He] = F, te <= p) {
        var X = s - p;
        if ((w > 7e3 || T > 24576) && (X > 423 || !l)) {
          u = vo(e, c, 0, E, L, _, h, T, R, p - R, u), T = w = h = 0, R = p;
          for (var M = 0; M < 286; ++M)
            L[M] = 0;
          for (var M = 0; M < 30; ++M)
            _[M] = 0;
        }
        var q = 2, de = 0, Bn = y, W = F - B & 32767;
        if (X > 2 && He == b(p - W))
          for (var ht = Math.min(d, X) - 1, Fe = Math.min(32767, p), Y = Math.min(258, X); W <= Fe && --Bn && F != B; ) {
            if (e[p + q] == e[p + q - W]) {
              for (var O = 0; O < Y && e[p + O] == e[p + O - W]; ++O)
                ;
              if (O > q) {
                if (q = O, de = W, O > ht)
                  break;
                for (var Be = Math.min(W, O - 2), oo = 0, M = 0; M < Be; ++M) {
                  var qn = p - W + M & 32767, oa = v[qn], io = qn - oa & 32767;
                  io > oo && (oo = io, B = qn);
                }
              }
            }
            F = B, B = v[F], W += F - B & 32767;
          }
        if (de) {
          E[T++] = 268435456 | cr[q] << 18 | go[de];
          var so = cr[q] & 31, ao = go[de] & 31;
          h += Br[so] + qr[ao], ++L[257 + so], ++_[ao], te = p + q, ++w;
        } else
          E[T++] = e[p], ++L[e[p]];
      }
    }
    for (p = Math.max(p, te); p < s; ++p)
      E[T++] = e[p], ++L[e[p]];
    u = vo(e, c, l, E, L, _, h, T, R, p - R, u), l || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = v, i.i = p, i.w = te);
  } else {
    for (var p = i.w || 0; p < s + l; p += 65535) {
      var Vn = p + 65535;
      Vn >= s && (c[u / 8 | 0] = l, Vn = s), u = Ni(c, u + 1, e.subarray(p, Vn));
    }
    i.i = s;
  }
  return Di(a, 0, r + Pi(u) + o);
}, _c = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), vc = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = _c[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, wc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new U(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return gc(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, fr = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Sc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && fr(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, Ec = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function Tc(e, t) {
  t || (t = {});
  var n = vc(), r = e.length;
  n.p(e);
  var o = wc(e, t, Ec(t), 8), i = o.length;
  return Sc(o, t), fr(o, i - 8, n.d()), fr(o, i - 4, r), o;
}
var wo = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), bc = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Ac = 0;
try {
  bc.decode(Ui, { stream: !0 }), Ac = 1;
} catch {
}
function Ic(e, t) {
  var n;
  if (wo)
    return wo.encode(e);
  for (var r = e.length, o = new U(e.length + (e.length >> 1)), i = 0, s = function(l) {
    o[i++] = l;
  }, n = 0; n < r; ++n) {
    if (i + 5 > o.length) {
      var a = new U(i + 8 + (r - n << 1));
      a.set(o), o = a;
    }
    var c = e.charCodeAt(n);
    c < 128 || t ? s(c) : c < 2048 ? (s(192 | c >> 6), s(128 | c & 63)) : c > 55295 && c < 57344 ? (c = 65536 + (c & 1047552) | e.charCodeAt(++n) & 1023, s(240 | c >> 18), s(128 | c >> 12 & 63), s(128 | c >> 6 & 63), s(128 | c & 63)) : (s(224 | c >> 12), s(128 | c >> 6 & 63), s(128 | c & 63));
  }
  return Di(o, 0, i);
}
function an(e) {
  try {
    return Tc(Ic(e));
  } catch {
    return null;
  }
}
const kc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function Cc(e) {
  if (!kc)
    return an(e);
  try {
    const t = new Response(e).body;
    if (!t) return an(e);
    const n = t.pipeThrough(
      new CompressionStream("gzip")
    ), r = await new Response(
      n
    ).arrayBuffer();
    return new Uint8Array(r);
  } catch {
    return an(e);
  }
}
const Lc = "0.10.0", So = 5e3, Hi = 50, Fi = 5e5, Eo = 256e3, ie = "replay", Bi = 8e4, qi = 32, Mc = 2e7, Rc = 5, Oc = 1e3, xc = 6e4, Pc = 500, Vi = 63e3;
let Yt = 0;
function $i() {
  return Vi - Yt;
}
function Vr(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
function Rt(e) {
  return `${e}${e.includes("?") ? "&" : "?"}sent_at=${Date.now()}`;
}
async function ji(e, t, n, r) {
  const o = r < $i();
  o && (Yt += r);
  try {
    return await fetch(Rt(e), {
      method: "POST",
      headers: t,
      body: n,
      keepalive: o,
      credentials: "omit"
    });
  } finally {
    o && (Yt -= r);
  }
}
let Xe = 0, We = 0, me = [], Ot = 0, Xn = null;
const vn = /* @__PURE__ */ new Map();
let Ye = null, Ke = null, dr = null;
const pr = /* @__PURE__ */ new Set();
function Dc(e) {
  return pr.add(e), () => pr.delete(e);
}
let xt = !1;
function Nc() {
  try {
    return x().flushIntervalMs ?? So;
  } catch {
    return So;
  }
}
function zi(e) {
  let t = vn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, vn.set(e, t)), t;
}
function Xi(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (P("compression_failures"), { body: t, encoding: "" });
}
async function Wi(e) {
  return Xi(await Cc(e), e);
}
function Uc(e) {
  return Xi(an(e), e);
}
const Hc = 64e3;
function mr(e, t, n) {
  if (e === ie)
    return {
      bytes: n ?? gn(
        t,
        Hc
      ),
      oversized: !1
    };
  const r = gn(
    t,
    Eo + 1
  );
  return {
    bytes: r,
    oversized: r > Eo
  };
}
let hr = null;
function Fc(e) {
  hr = e;
}
function Nn(e) {
  P("transport_drops"), e === ie && hr && hr();
}
const Bc = "/v1/rum/ingest";
function cn(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: Lc
    })
  );
  for (const i of e)
    n.push(
      JSON.stringify({
        type: i.type,
        count: i.items.length
      })
    ), n.push(JSON.stringify(i.items));
  return n.join(`
`);
}
function qc(e, t, n) {
  const r = [
    ...n.filter(
      (i) => i.type !== ie
    ),
    ...n.filter(
      (i) => i.type === ie
    )
  ], o = { room: $i() };
  for (const i of r)
    yr(e, t, i, o);
}
function yr(e, t, n, r) {
  const o = cn([n]);
  if (o.length < r.room && Vc(e, o)) {
    r.room -= o.length;
    return;
  }
  const { body: i, encoding: s } = Uc(o), a = { ...t };
  s ? a["Content-Encoding"] = s : delete a["Content-Encoding"];
  const c = Vr(i, o);
  if (c < r.room) {
    r.room -= c, Yt += c, fetch(Rt(e), {
      method: "POST",
      headers: a,
      body: i,
      keepalive: !0,
      credentials: "omit"
    }).catch(
      () => (
        // Refused because something outside this
        // module's count (an earlier beacon) still
        // holds quota. Still worth a plain try.
        fetch(Rt(e), {
          method: "POST",
          headers: a,
          body: i,
          credentials: "omit"
        })
      )
    ).catch(() => {
      P("exit_send_failures");
    }).finally(() => {
      Yt -= c;
    });
    return;
  }
  if (n.items.length > 1) {
    const l = Math.ceil(
      n.items.length / 2
    );
    yr(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, l)
      },
      r
    ), yr(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(l)
      },
      r
    );
    return;
  }
  fetch(Rt(e), {
    method: "POST",
    headers: a,
    body: i,
    credentials: "omit"
  }).catch(() => {
    P("exit_send_failures");
  });
}
function Vc(e, t) {
  if (typeof navigator > "u" || !navigator.sendBeacon)
    return !1;
  const n = Rt(
    e + `?api_key=${encodeURIComponent(
      x().apiKey
    )}`
  );
  try {
    return navigator.sendBeacon(
      n,
      new Blob([t], {
        type: "application/json"
      })
    );
  } catch {
    return !1;
  }
}
function Wn(e, t, n, r) {
  const o = n.length;
  if (Ot + o > Mc) {
    P("retry_drops"), r && Nn(r);
    return;
  }
  const i = { ...t };
  delete i["Content-Encoding"], me.push({
    url: e,
    headers: i,
    body: n,
    bytes: o,
    attempts: 0,
    batchKey: r
  }), Ot += o, Yi();
}
function Yi() {
  if (Xn || me.length === 0)
    return;
  const e = me[0], t = Math.min(
    Oc * Math.pow(2, e.attempts),
    xc
  );
  Xn = setTimeout(() => {
    Xn = null, Ki();
  }, t);
}
async function Ki() {
  for (; me.length > 0 && Xe < Bi && We < qi; ) {
    const e = me.shift();
    if (Ot -= e.bytes, e.attempts++, e.attempts > Rc) {
      P("retry_drops"), e.batchKey && Nn(e.batchKey);
      continue;
    }
    const t = e.bytes;
    Xe += t, We++;
    try {
      const { body: n, encoding: r } = await Wi(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await ji(
        e.url,
        o,
        n,
        Vr(n, e.body)
      );
      if (Ji(i), i.status === 429 || i.status >= 500) {
        me.unshift(e), Ot += e.bytes;
        break;
      }
    } catch {
      me.unshift(e), Ot += e.bytes;
      break;
    } finally {
      Xe -= t, We--;
    }
  }
  me.length > 0 && Yi();
}
function $c() {
  Ye && (clearTimeout(Ye), Ye = null), Ke && (clearTimeout(Ke), Ke = null);
}
function $r() {
  const e = Nc();
  Ye && clearTimeout(Ye), Ye = setTimeout(
    () => le(),
    e
  ), Ke || (Ke = setTimeout(
    () => {
      Ke = null, le();
    },
    e + Pc
  ));
}
function jr(e, t, n) {
  const { bytes: r, oversized: o } = mr(
    e,
    t,
    n
  );
  if (o) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${r} bytes)`
    ), Nn(e);
    return;
  }
  const i = zi(e);
  if (i.items.push(t), i.bytesEstimate += r, !xt && (i.items.length >= Hi || i.bytesEstimate >= Fi)) {
    le();
    return;
  }
  $r();
}
function jc(e, t, n, r) {
  const { bytes: o, oversized: i } = mr(
    e,
    n
  );
  if (i) {
    Nn(e);
    return;
  }
  const s = zi(e), a = s.upsertMap.get(t);
  if (a !== void 0) {
    const c = mr(
      e,
      s.items[a]
    ).bytes;
    s.items[a] = r ? r(s.items[a], n) : n, s.bytesEstimate += o - c;
  } else {
    const c = s.items.length;
    s.items.push(n), s.upsertMap.set(t, c), s.bytesEstimate += o;
  }
  if (!xt && (s.items.length >= Hi || s.bytesEstimate >= Fi)) {
    le();
    return;
  }
  $r();
}
function Gi(e) {
  dr = e;
}
const To = ["events", "replay"];
function le(e = !1) {
  const t = x();
  if (e && dr && !xt) {
    xt = !0;
    try {
      dr();
    } catch {
    } finally {
      xt = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    $r();
    return;
  }
  $c();
  const n = sc(), r = [], o = Array.from(
    vn.keys()
  ).sort((u, f) => {
    const d = To.indexOf(u), y = To.indexOf(f), m = d >= 0 ? d : 999, v = y >= 0 ? y : 999;
    return m - v;
  });
  let i = 0;
  for (const u of o) {
    const f = vn.get(u);
    if (!f || f.items.length === 0) continue;
    u === ie && (i = f.bytesEstimate);
    const d = f.items.splice(0);
    f.upsertMap.clear(), f.bytesEstimate = 0;
    const y = d.map((m) => ({
      ...m,
      tags: n
    }));
    r.push({
      type: f.batchKey,
      items: y
    });
  }
  if (r.length === 0) return;
  const s = `${t.endpoint}${Bc}`, a = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    qc(s, a, r);
    return;
  }
  const c = r.filter(
    (u) => u.type === ie
  ), l = r.filter(
    (u) => u.type !== ie
  );
  if (c.length > 0 && l.length > 0 && i >= Vi) {
    Yn(s, a, cn(l)), Yn(
      s,
      a,
      cn(c),
      ie
    );
    return;
  }
  Yn(
    s,
    a,
    cn(r),
    c.length > 0 ? ie : void 0
  );
}
async function Yn(e, t, n, r) {
  const o = n.length;
  if (Xe >= Bi || We >= qi) {
    Wn(e, t, n, r);
    return;
  }
  Xe += o, We++;
  try {
    const { body: i, encoding: s } = await Wi(n), a = { ...t };
    s && (a["Content-Encoding"] = s);
    const c = await ji(
      e,
      a,
      i,
      Vr(i, n)
    );
    Ji(c), (c.status === 429 || c.status >= 500) && Wn(e, t, n, r);
  } catch {
    P("send_failures"), Wn(e, t, n, r);
  } finally {
    Xe -= o, We--, Ki();
  }
}
const gr = /* @__PURE__ */ new Map();
function Ji(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && gr.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function Un(e) {
  const t = gr.get(e);
  return t ? Date.now() >= t ? (gr.delete(e), !1) : !0 : !1;
}
let Pt = null, Dt = null, Nt = null, _r = null;
function zc(e) {
  _r = e;
}
const Qi = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function bo() {
  typeof document > "u" || (Pt = () => {
    document.visibilityState === "hidden" && le(!0);
  }, Dt = () => {
    for (const e of pr)
      try {
        e();
      } catch {
      }
    le(!0);
  }, Nt = (e) => {
    e.persisted && _r && _r();
  }, document.addEventListener(
    "visibilitychange",
    Pt
  ), window.addEventListener(
    Qi,
    Dt
  ), window.addEventListener(
    "pageshow",
    Nt
  ));
}
function Xc() {
  Pt && (document.removeEventListener(
    "visibilitychange",
    Pt
  ), Pt = null), Dt && (window.removeEventListener(
    Qi,
    Dt
  ), Dt = null), Nt && (window.removeEventListener(
    "pageshow",
    Nt
  ), Nt = null);
}
const wn = /* @__PURE__ */ new Map();
function Wc(e, t) {
  wn.set(e, t);
}
function Yc() {
  return wn.size === 0 ? {} : Object.fromEntries(wn);
}
function Kc() {
  wn.clear();
}
const Gc = 100, Jc = 1e4, Me = /* @__PURE__ */ new Set();
let Zi = 0, Ge = null;
function zr(e) {
  for (const t of Me)
    try {
      t(e);
    } catch {
    }
}
const Qc = { kind: "dom" }, Zc = () => zr(Qc);
function es() {
  Ge || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Ge = new MutationObserver(Zc), Ge.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function vr() {
  Me.size > 0 || !Ge || (Ge.disconnect(), Ge = null);
}
function ts() {
  const e = Zi++;
  return zr({ kind: "start", index: e }), e;
}
function ns(e) {
  zr({ kind: "end", index: e });
}
function eu(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Me.add(t), es(), () => {
    Me.delete(t), vr();
  };
}
function rs(e, t, n = Jc) {
  let r = null;
  const o = Zi;
  let i = 0, s = null, a = null, c = !1;
  const l = (d) => {
    c || (c = !0, s && clearTimeout(s), a && clearTimeout(a), Me.delete(f), vr(), t(d));
  }, u = () => {
    s && clearTimeout(s), s = setTimeout(() => {
      if (i > 0) {
        u();
        return;
      }
      l({
        endMs: r,
        hadActivity: r !== null,
        timedOut: !1
      });
    }, Gc);
  };
  function f(d) {
    if (d.kind !== "dom") {
      if (d.index < o) return;
      i = Math.max(0, i + (d.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Me.add(f), es(), u(), Number.isFinite(n) && (a = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    c = !0, s && clearTimeout(s), a && clearTimeout(a), Me.delete(f), vr();
  };
}
var he, Ut, os, Sn, is = -1, nn = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (is = t.timeStamp, e(t));
  }), !0);
}, Xr = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, Hn = function() {
  var e = Xr();
  return e && e.activationStart || 0;
}, Ee = function(e, t) {
  var n = Xr(), r = "navigate";
  return is >= 0 ? r = "back-forward-cache" : n && (document.prerendering || Hn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, Wr = function(e, t, n) {
  try {
    if (PerformanceObserver.supportedEntryTypes.includes(e)) {
      var r = new PerformanceObserver((function(o) {
        Promise.resolve().then((function() {
          t(o.getEntries());
        }));
      }));
      return r.observe(Object.assign({ type: e, buffered: !0 }, n || {})), r;
    }
  } catch {
  }
}, Te = function(e, t, n, r) {
  var o, i;
  return function(s) {
    t.value >= 0 && (s || r) && ((i = t.value - (o || 0)) || o === void 0) && (o = t.value, t.delta = i, t.rating = (function(a, c) {
      return a > c[1] ? "poor" : a > c[0] ? "needs-improvement" : "good";
    })(t.value, n), e(t));
  };
}, ss = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, Yr = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, Kr = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, je = -1, Ao = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, En = function(e) {
  document.visibilityState === "hidden" && je > -1 && (je = e.type === "visibilitychange" ? e.timeStamp : 0, tu());
}, Io = function() {
  addEventListener("visibilitychange", En, !0), addEventListener("prerenderingchange", En, !0);
}, tu = function() {
  removeEventListener("visibilitychange", En, !0), removeEventListener("prerenderingchange", En, !0);
}, Gr = function() {
  return je < 0 && (je = Ao(), Io(), nn((function() {
    setTimeout((function() {
      je = Ao(), Io();
    }), 0);
  }))), { get firstHiddenTime() {
    return je;
  } };
}, Fn = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, ko = [1800, 3e3], nu = function(e, t) {
  t = t || {}, Fn((function() {
    var n, r = Gr(), o = Ee("FCP"), i = Wr("paint", (function(s) {
      s.forEach((function(a) {
        a.name === "first-contentful-paint" && (i.disconnect(), a.startTime < r.firstHiddenTime && (o.value = Math.max(a.startTime - Hn(), 0), o.entries.push(a), n(!0)));
      }));
    }));
    i && (n = Te(e, o, ko, t.reportAllChanges), nn((function(s) {
      o = Ee("FCP"), n = Te(e, o, ko, t.reportAllChanges), ss((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, ru = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = Kr(e), document.visibilityState === "hidden" ? e() : (n = t(e), Yr(e)), n;
}, Co = [2500, 4e3], Kn = {}, ou = function(e, t) {
  t = t || {}, Fn((function() {
    var n, r = Gr(), o = Ee("LCP"), i = function(c) {
      t.reportAllChanges || (c = c.slice(-1)), c.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - Hn(), 0), o.entries = [l], n());
      }));
    }, s = Wr("largest-contentful-paint", i);
    if (s) {
      n = Te(e, o, Co, t.reportAllChanges);
      var a = Kr((function() {
        Kn[o.id] || (i(s.takeRecords()), s.disconnect(), Kn[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(c) {
        addEventListener(c, (function() {
          return ru(a);
        }), { once: !0, capture: !0 });
      })), Yr(a), nn((function(c) {
        o = Ee("LCP"), n = Te(e, o, Co, t.reportAllChanges), ss((function() {
          o.value = performance.now() - c.timeStamp, Kn[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, Lo = [800, 1800], iu = function e(t) {
  document.prerendering ? Fn((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, su = function(e, t) {
  t = t || {};
  var n = Ee("TTFB"), r = Te(e, n, Lo, t.reportAllChanges);
  iu((function() {
    var o = Xr();
    o && (n.value = Math.max(o.responseStart - Hn(), 0), n.entries = [o], r(!0), nn((function() {
      n = Ee("TTFB", 0), (r = Te(e, n, Lo, t.reportAllChanges))(!0);
    })));
  }));
}, Et = { passive: !0, capture: !0 }, au = /* @__PURE__ */ new Date(), Mo = function(e, t) {
  he || (he = t, Ut = e, os = /* @__PURE__ */ new Date(), cs(removeEventListener), as());
}, as = function() {
  if (Ut >= 0 && Ut < os - au) {
    var e = { entryType: "first-input", name: he.type, target: he.target, cancelable: he.cancelable, startTime: he.timeStamp, processingStart: he.timeStamp + Ut };
    Sn.forEach((function(t) {
      t(e);
    })), Sn = [];
  }
}, cu = function(e) {
  if (e.cancelable) {
    var t = (e.timeStamp > 1e12 ? /* @__PURE__ */ new Date() : performance.now()) - e.timeStamp;
    e.type == "pointerdown" ? (function(n, r) {
      var o = function() {
        Mo(n, r), s();
      }, i = function() {
        s();
      }, s = function() {
        removeEventListener("pointerup", o, Et), removeEventListener("pointercancel", i, Et);
      };
      addEventListener("pointerup", o, Et), addEventListener("pointercancel", i, Et);
    })(t, e) : Mo(t, e);
  }
}, cs = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, cu, Et);
  }));
}, Ro = [100, 300], uu = function(e, t) {
  t = t || {}, Fn((function() {
    var n, r = Gr(), o = Ee("FID"), i = function(c) {
      c.startTime < r.firstHiddenTime && (o.value = c.processingStart - c.startTime, o.entries.push(c), n(!0));
    }, s = function(c) {
      c.forEach(i);
    }, a = Wr("first-input", s);
    n = Te(e, o, Ro, t.reportAllChanges), a && (Yr(Kr((function() {
      s(a.takeRecords()), a.disconnect();
    }))), nn((function() {
      var c;
      o = Ee("FID"), n = Te(e, o, Ro, t.reportAllChanges), Sn = [], Ut = -1, he = null, cs(addEventListener), c = i, Sn.push(c), as();
    })));
  }));
};
const lu = 3e3;
let Kt = null, us = (e) => e.href, g = null, ae = null, Tn = [];
function bn() {
  return typeof performance < "u" ? performance.now() : 0;
}
function fu() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Ht(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function ls(e, t, n) {
  const r = ee(), o = ge(window.location.pathname);
  return {
    id: Ne(),
    sessionId: r,
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: us(window.location),
    urlPath: o,
    // Every view of the tab starts here, the first of a page load too.
    previousPath: r ? Ja(o) : "",
    seq: 0,
    active: !0,
    actionCount: 0,
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    frustrationCount: 0,
    loadingTimeMs: 0,
    vitals: {},
    cls: { value: 0, windowValue: 0, windowStart: 0, last: 0 },
    interactions: /* @__PURE__ */ new Map(),
    cancelIdle: null,
    // A view can start in a hidden tab, as a page opened in the background.
    hiddenSince: typeof document < "u" && document.visibilityState === "hidden" ? t : void 0
  };
}
function du(e) {
  const t = Array.from(e.interactions.values()).sort((r, o) => o - r);
  if (t.length === 0) return 0;
  const n = Math.min(t.length - 1, Math.floor(t.length / 50));
  return t[n];
}
function pu(e) {
  const t = e.endEpoch ?? Date.now(), n = e.vitals;
  return {
    // `page_load` keeps backends that predate view ids
    // counting the page load as before.
    event_type: e.loadingType === "initial_load" && e.loadingTimeMs > 0 ? "page_load" : "view",
    timestamp: new Date(t).toISOString(),
    view_id: e.id,
    view_loading_type: e.loadingType,
    view_update_seq: e.seq,
    view_is_active: e.active ? 1 : 0,
    view_start: new Date(e.startEpoch).toISOString(),
    view_time_spent_ms: Math.max(0, Math.round(t - e.startEpoch)),
    view_loading_time_ms: Math.round(e.loadingTimeMs),
    view_action_count: e.actionCount,
    view_error_count: e.errorCount,
    view_resource_count: e.resourceCount,
    view_long_task_count: e.longTaskCount,
    view_frustration_count: e.frustrationCount,
    view_url: e.url,
    view_url_path: e.urlPath,
    // The page this view was reached from, so that the moves between
    // pages can be counted from each view alone.
    view_previous_path: e.previousPath,
    page_load_ms: Math.round(e.loadingTimeMs),
    lcp_ms: n.lcp ?? 0,
    fcp_ms: n.fcp ?? 0,
    ttfb_ms: n.ttfb ?? 0,
    fid_ms: n.fid ?? 0,
    inp_ms: du(e),
    cls: Math.round(e.cls.value * 1e4) / 1e4,
    dns_ms: n.dns_ms ?? 0,
    connect_ms: n.connect_ms ?? 0,
    tls_ms: n.tls_ms ?? 0,
    download_ms: n.download_ms ?? 0,
    dom_interactive_ms: n.dom_interactive_ms ?? 0,
    dom_complete_ms: n.dom_complete_ms ?? 0
  };
}
function mu(e, t) {
  const n = e.hiddenSince, r = n !== void 0 && n < t ? n : t;
  return Math.max(e.startEpoch, r);
}
function mt(e) {
  if (!Kt || !e.sessionId || e.closed) return;
  const t = Ti(e.sessionId);
  t !== null && (e.endEpoch = Math.min(e.endEpoch ?? 1 / 0, mu(e, t)), e.active = !1, e.closed = !0, e.cancelIdle && (e.cancelIdle(), e.cancelIdle = null), g === e && (g = null)), e.seq++, Kt(pu(e), e.sessionId);
}
function wr() {
  ae && (clearTimeout(ae), ae = null), g && mt(g);
}
function Gt() {
  ae || !g || (ae = setTimeout(() => {
    ae = null, g && mt(g);
  }, lu));
}
const hu = 5 * 6e4, Ft = /* @__PURE__ */ new Map();
function yu(e) {
  const t = Date.now();
  for (const [n, r] of Ft) r.until <= t && Ft.delete(n);
  Ft.set(e.id, { v: e, until: t + hu });
}
function An() {
  const e = g;
  e && (yu(e), e.cancelIdle && e.cancelIdle(), ae && (clearTimeout(ae), ae = null), e.active = !1, e.endEpoch = Date.now(), mt(e), g = null);
}
function fs(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = rs(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, g !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), wr());
    },
    1 / 0
  );
}
function In(e, t, n) {
  An();
  const r = ls(e, t, n);
  r.sessionId && (g = r, mt(r), fs(r));
}
function ds() {
  return (g == null ? void 0 : g.id) ?? "";
}
function gu() {
  return (g == null ? void 0 : g.url) ?? "";
}
function _u() {
  return (g == null ? void 0 : g.urlPath) ?? "";
}
function vu(e) {
  const t = typeof e.view_id == "string" ? e.view_id : "";
  let n = g, r = !1;
  if (t && (n == null ? void 0 : n.id) !== t) {
    const o = Ft.get(t);
    if (!o || o.until <= Date.now()) return;
    n = o.v, r = !0;
  }
  if (n) {
    switch (e.event_type) {
      case "action":
        n.actionCount++, e.is_frustration === 1 && n.frustrationCount++;
        break;
      case "error":
        n.errorCount++;
        break;
      case "console":
        e.console_level === "error" && n.errorCount++;
        break;
      case "resource":
        n.resourceCount++;
        break;
      case "long_task":
        n.longTaskCount++;
        break;
      default:
        return;
    }
    r ? mt(n) : Gt();
  }
}
function wu(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function Gn(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), Tn.push(() => r.disconnect());
    } catch {
    }
}
function Su(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function Eu() {
  Gn("layout-shift", (t) => {
    const n = g;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (Su(n, o.value, o.startTime), r = !0);
    r && Gt();
  });
  const e = (t) => {
    const n = g;
    if (!n) return;
    let r = !1;
    for (const o of t) {
      if (!o.interactionId || o.startTime < n.startPerf) continue;
      const i = n.interactions.get(o.interactionId) ?? 0;
      o.duration > i && (n.interactions.set(o.interactionId, o.duration), r = !0);
    }
    r && Gt();
  };
  Gn("event", e, { durationThreshold: 40 }), Gn("first-input", e);
}
function Tu(e) {
  const t = (o, i) => {
    g !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, g === e && Gt());
  };
  try {
    ou((o) => t("lcp", o.value)), nu((o) => t("fcp", o.value)), su((o) => t("ttfb", o.value)), uu((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    wu(e) ? g === e && Gt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Je = "", un = !1;
function Ve() {
  const e = Ht(window.location);
  e !== Je && (Je = e, In("route_change", Date.now(), bn()));
}
function bu(e, t) {
  if (typeof window > "u") return;
  ps(), un = !1, Kt = e, us = t, Je = Ht(window.location);
  const n = fu(), r = ls("initial_load", n, 0);
  r.sessionId && (g = r, mt(r), fs(r), Tu(r)), Eu();
  const o = history.pushState, i = history.replaceState;
  history.pushState = function(...u) {
    o.apply(this, u), Ve();
  }, history.replaceState = function(...u) {
    i.apply(this, u), Ve();
  }, window.addEventListener("popstate", Ve), window.addEventListener("hashchange", Ve);
  const s = () => {
    const u = g;
    if (document.visibilityState === "hidden") {
      if (u) {
        const f = Date.now();
        u.hiddenAt === void 0 && (u.hiddenAt = f), u.hiddenSince === void 0 && (u.hiddenSince = f);
      }
      wr();
      return;
    }
    !u || u.hiddenSince === void 0 || (Ti(u.sessionId) !== null && wr(), u.hiddenSince = void 0);
  };
  document.addEventListener("visibilitychange", s);
  const a = () => {
    An(), un = !0;
  };
  window.addEventListener("pagehide", a);
  const c = (u) => {
    u.persisted && (un = !1, Je = Ht(window.location), In("bf_cache", Date.now(), bn()));
  };
  window.addEventListener("pageshow", c);
  const l = qa((u) => {
    g && g.sessionId === u && An(), Je = Ht(window.location), In("route_change", Date.now(), bn());
  });
  Tn.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", Ve), window.removeEventListener("hashchange", Ve), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", a), window.removeEventListener("pageshow", c), l();
  });
}
function Au() {
  g || un || !Kt || typeof window > "u" || (Je = Ht(window.location), In("route_change", Date.now(), bn()));
}
function ps() {
  An(), Ft.clear();
  for (const e of Tn) e();
  Tn = [], Kt = null, g = null;
}
const Iu = 3, ku = 1e3;
let kn = null, J = null;
const ce = [], Jr = [];
let ln = null;
function Cu() {
  for (let e = ce.length - 1; e >= 0; e--)
    if (!ce[e].done) return ce[e].id;
  return "";
}
function Lu(e) {
  for (const t of ce)
    if (!t.done)
      switch (e.event_type) {
        case "error":
          t.errorCount++;
          break;
        case "console":
          e.console_level === "error" && t.errorCount++;
          break;
        case "resource":
          t.resourceCount++;
          break;
        case "long_task":
          t.longTaskCount++;
          break;
      }
}
function ms(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function Mu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : ms(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Oo(e, t, n = 1, r = !1) {
  if (!kn) return;
  const o = Mu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
    event_type: "action",
    timestamp: new Date(e.startMs).toISOString(),
    action_id: e.id,
    action_type: i,
    action_target: e.target,
    action_selector: e.selector,
    action_text: e.text,
    action_name: e.target,
    action_frustration_types: o.join(","),
    is_frustration: o.length > 0 ? 1 : 0,
    action_loading_time_ms: Math.round(e.loadingTimeMs),
    action_error_count: e.errorCount,
    action_resource_count: e.resourceCount,
    action_long_task_count: e.longTaskCount,
    action_click_count: n,
    view_id: e.viewId,
    // A click is sent after the page it opens. Both URL fields must
    // name the page of the click.
    ...e.viewUrl && { view_url: e.viewUrl },
    view_url_path: e.viewPath,
    click_x: e.x,
    click_y: e.y,
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight
  };
  kn(s);
}
function Cn() {
  const e = J;
  if (J = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= Iu && !o) {
      const i = e.clicks[0], s = e.clicks.some(ms);
      for (const a of e.clicks.slice(1))
        i.errorCount += a.errorCount, i.resourceCount += a.resourceCount, i.longTaskCount += a.longTaskCount, i.hadActivity = i.hadActivity || a.hadActivity;
      Oo(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Oo(i, !1);
    for (const i of e.clicks) {
      const s = ce.indexOf(i);
      s >= 0 && ce.splice(s, 1);
    }
  };
  if (t()) {
    n();
    return;
  }
  const r = { flush: n, poll: null };
  Bt.add(r), r.poll = setInterval(() => {
    t() && (clearInterval(r.poll), Bt.delete(r), n());
  }, 50), Jr.push(() => {
    clearInterval(r.poll), Bt.delete(r);
  });
}
const Bt = /* @__PURE__ */ new Set();
function Ru() {
  const e = Date.now();
  for (const t of ce)
    t.done || (t.hadActivity = !0, t.userInput = Qr >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  J && Cn();
  for (const t of [...Bt])
    t.poll && clearInterval(t.poll), Bt.delete(t), t.flush();
}
function Ou(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function xu() {
  var e;
  try {
    const t = (e = window.getSelection) == null ? void 0 : e.call(window);
    return !!t && !t.isCollapsed && t.toString().length > 0;
  } catch {
    return !1;
  }
}
const Pu = (
  // Text fields take the caret without changing the page; checkboxes,
  // radios and buttons must change something, so they stay candidates.
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]),textarea,select,[contenteditable],[contenteditable] *,canvas,a[href],a[href] *'
), Du = 10;
function Ie(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function _t(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function Nu(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!yn(i)) return Ie(qt(i));
  }
  if (e.tagName === "INPUT") {
    const i = _t(e, "type");
    if (i === "button" || i === "submit" || i === "reset")
      return Ie(e.value ?? "");
  }
  const n = _t(e, "role");
  if (["BUTTON", "LABEL", "A"].includes(e.tagName) || n === "button" || n === "link") {
    const i = Ie(qt(e));
    if (i) return i;
  }
  const r = _t(e, "aria-label");
  if (r) return Ie(r);
  const o = _t(e, "aria-labelledby");
  if (o) {
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !yn(s)).map((s) => qt(s)).join(" ");
    if (i.trim()) return Ie(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = _t(e, i);
    if (s) return Ie(s);
  }
  return "";
}
function Uu(e) {
  for (const t of [Nu, (n) => Ie(qt(n))]) {
    let n = e;
    for (let r = 0; n && r <= Du && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = yn(n) ? "" : t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const Hu = yi + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", Fu = /* @__PURE__ */ new Set([
  "ADDRESS",
  "ARTICLE",
  "ASIDE",
  "BLOCKQUOTE",
  "BR",
  "DD",
  "DETAILS",
  "DIV",
  "DL",
  "DT",
  "FIELDSET",
  "FIGCAPTION",
  "FIGURE",
  "FOOTER",
  "FORM",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HEADER",
  "HR",
  "LI",
  "MAIN",
  "NAV",
  "OL",
  "P",
  "PRE",
  "SECTION",
  "SUMMARY",
  "TABLE",
  "TBODY",
  "TD",
  "TFOOT",
  "TH",
  "THEAD",
  "TR",
  "UL"
]);
function qt(e, t = 200) {
  let n = "", r = "";
  const o = () => {
    const s = r.replace(/\s+/g, " ").trim();
    s && (n += (n ? `
` : "") + s), r = "";
  }, i = (s) => {
    for (let a = s.firstChild; a; a = a.nextSibling) {
      if (n.length + r.length >= t) return !1;
      if (a.nodeType === 3)
        r += a.nodeValue ?? "";
      else if (a.nodeType === 1) {
        let c = !0;
        try {
          c = a.matches(Hu);
        } catch {
          c = !0;
        }
        if (c) {
          o();
          continue;
        }
        const l = Fu.has(a.tagName);
        if (l && o(), !i(a)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let Qr = 0, Ln = !1, fn = null, dn = null;
function Mn() {
  fn && fn(), fn = null, dn && clearTimeout(dn), dn = null;
}
function xo() {
  Mn(), Ln = !1, fn = eu(() => {
    Ln = !0;
  }), dn = setTimeout(Mn, 1e3);
}
let vt = null;
function Bu(e) {
  const t = e.target;
  if (!t || typeof t.tagName != "string") return;
  if (vt && t === vt) {
    vt = null;
    return;
  }
  const n = typeof t.closest == "function" ? t.closest("label") : null;
  if (n) {
    const m = n.control ?? (n.htmlFor ? document.getElementById(n.htmlFor) : null);
    m && m !== t && (vt = m, setTimeout(() => {
      vt = null;
    }, 0));
  }
  const r = Ln;
  Ln = !1, Mn();
  const o = zu(t), i = Vu(t), s = i === null && yn(t), a = i === null && !s ? Uu(t) : null, c = (a == null ? void 0 : a.el) ?? t, l = c.tagName.toLowerCase(), u = i ?? (a ? qt(c).slice(0, 200) : ""), f = i !== null ? `${l}[${i}]` : a ? `${l}[${a.name}]` : ju(t, l), d = {
    id: Ne(),
    startMs: Date.now(),
    viewId: ds(),
    viewUrl: gu(),
    viewPath: _u(),
    target: f,
    selector: o,
    text: u,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !$u(Ou(t), Pu),
    selected: xu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  ce.push(d), Jr.push(
    rs(d.startMs, (m) => {
      d.hadActivity = m.hadActivity || r, d.userInput = Qr >= d.startMs, d.loadingTimeMs = m.endMs !== null && !m.timedOut ? Math.max(0, m.endMs - d.startMs) : 0, d.done = !0;
    })
  ), J && J.selector === o ? J.clicks.push(d) : (Cn(), J = { selector: o, clicks: [d], timer: null });
  const y = J;
  y.timer && clearTimeout(y.timer), y.timer = setTimeout(() => {
    J === y && Cn();
  }, ku);
}
function qu(e) {
  if (typeof document > "u") return;
  hs(), kn = e;
  const t = (o) => Bu(o), n = () => {
    Qr = Date.now();
  }, r = Dc(Ru);
  document.addEventListener("pointerdown", xo, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), ln = () => {
    r(), Mn(), document.removeEventListener("pointerdown", xo, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function hs() {
  J && Cn();
  for (const e of Jr.splice(0)) e();
  ce.splice(0), ln && ln(), ln = null, kn = null;
}
const Po = ["data-oodle-action-name", "data-dd-action-name"];
function Vu(e) {
  try {
    const t = Po.map((o) => `[${o}]`).join(","), n = typeof e.closest == "function" ? e.closest(t) : null, r = Po.map((o) => {
      var i;
      return (i = n == null ? void 0 : n.getAttribute(o)) == null ? void 0 : i.trim();
    }).find(
      Boolean
    );
    return r ? r.slice(0, 200) : null;
  } catch {
    return null;
  }
}
function $u(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function ju(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function zu(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const Qe = "[REDACTED]", Xu = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, Wu = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function ys(e, t, n) {
  const r = /* @__PURE__ */ new Set(), o = [];
  if (Array.isArray(n))
    for (const i of n)
      typeof i == "string" ? r.add(t(i)) : i instanceof RegExp && o.push(i);
  return (i) => {
    const s = t(i);
    if (e.test(s) || r.has(s)) return !0;
    for (const a of o)
      if (a.lastIndex = 0, a.test(i)) return !0;
    return !1;
  };
}
function gs(e) {
  return ys(
    Xu,
    (t) => t.toLowerCase(),
    e
  );
}
function _s(e) {
  return ys(
    Wu,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function Yu(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const Ku = /\b\d(?:[ -]?\d){12,18}\b/g;
function Gu(e) {
  return e.replace(Ku, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && Yu(n) ? Qe : t;
  });
}
function Sr(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const a = Sr(s, t, n + 1);
      return a === void 0 ? s : (r = !0, a);
    });
    return r ? i : void 0;
  }
  const o = /* @__PURE__ */ Object.create(null);
  for (const [i, s] of Object.entries(e)) {
    if (t(i) && s !== null && s !== "") {
      o[i] = Qe, r = !0;
      continue;
    }
    const a = Sr(s, t, n + 1);
    a === void 0 ? o[i] = s : (o[i] = a, r = !0);
  }
  return r ? o : void 0;
}
const Jn = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, Ju = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function Qu(e, t) {
  let n = "", r = 0;
  Jn.lastIndex = 0;
  let o;
  for (; (o = Jn.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${Qe}"`;
    const a = Ju.exec(s);
    if (!a)
      return s[0] === '"' ? n + e.slice(r, i) + `"${Qe}"` : n + e.slice(r);
    a[1] === '""' || a[1] === "null" || (n += e.slice(r, i) + `"${Qe}"`, r = i + a[1].length, Jn.lastIndex = r);
  }
  return n + e.slice(r);
}
function Zu(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function el(e, t) {
  if (!e) return e;
  const n = e.trimStart();
  let r = e;
  if (n[0] === "{" || n[0] === "[") {
    let o, i = !0;
    try {
      o = JSON.parse(e);
    } catch {
      i = !1;
    }
    if (i) {
      const s = Sr(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = Qu(e, t);
  } else if (Zu(n))
    try {
      const o = new URLSearchParams(e);
      let i = !1;
      if (o.forEach((s, a) => {
        t(a) && s && (i = !0);
      }), i) {
        const s = new URLSearchParams();
        o.forEach((a, c) => {
          s.append(c, t(c) && a ? Qe : a);
        }), r = s.toString();
      }
    } catch {
    }
  return Gu(r);
}
const tl = 50, Do = 200, No = /* @__PURE__ */ new Map();
function nl(e) {
  let t = No.get(e);
  return t || (t = {
    tokens: Do,
    lastRefill: Date.now(),
    rate: tl,
    burst: Do
  }, No.set(e, t)), t;
}
function rl(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function ol(e) {
  const t = nl(e);
  return rl(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let Er = null, Tr = null;
function Zf(e, t) {
  Er = e, Tr = t;
}
const il = "00000000000000000000000000000000";
function vs() {
  if (!Er || !Tr) return null;
  try {
    const e = Er.getSpan(
      Tr.active()
    );
    if (!e) return null;
    const t = e.spanContext();
    return !t.traceId || t.traceId === il ? null : {
      traceId: t.traceId,
      spanId: t.spanId
    };
  } catch {
    return null;
  }
}
const sl = {
  // The pass masks. This is a second guard for passwords.
  maskInputOptions: { password: !0 },
  blockSelector: aa
}, al = 2, cl = 3, ul = 0, ll = 5, fl = 2, dl = 3, Vt = "***", ws = "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==", Ss = /* @__PURE__ */ new Set([
  "INPUT",
  "OUTPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
  "DATALIST",
  "OPTGROUP"
]), pl = /* @__PURE__ */ new Set([
  "data-oodle-privacy",
  "data-dd-privacy",
  "data-oodle-action-name",
  "data-dd-action-name",
  "data-testid",
  "data-test",
  "data-qa",
  "data-cy",
  "data-test-id",
  "data-qa-id",
  "data-testing",
  "data-component",
  "data-element",
  "data-source-file",
  "data-rr-is-password"
]), ml = (e) => e.replace(/\S/g, "x");
function Es(e) {
  return e !== "allow";
}
function hl(e, t) {
  return e === "mask-user-input" ? Ss.has(t) : e !== "allow";
}
function Ts(e, t, n) {
  return n === "STYLE" || !hl(t, n) ? e : n === "OPTION" ? /\S/.test(e) ? Vt : e : ml(e);
}
function yl(e) {
  var r;
  let t = e == null ? void 0 : e.naturalWidth, n = e == null ? void 0 : e.naturalHeight;
  if (!t) {
    const o = (r = e == null ? void 0 : e.getBoundingClientRect) == null ? void 0 : r.call(e);
    t = o == null ? void 0 : o.width, n = o == null ? void 0 : o.height;
  }
  return !t && !n ? ws : `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${t}' height='${n}' style='background-color:silver'%3E%3C/svg%3E`;
}
function bs(e, t, n, r, o) {
  if (Es(n) && Ss.has(t) && (n === "mask" || n === "mask-user-input")) {
    const i = t === "INPUT" && /^(button|submit|reset)$/.test(r);
    e.value && !i && (t === "OPTION" ? delete e.value : e.value = Vt), delete e.checked, delete e.selected;
  }
  if (n === "mask")
    for (const i of Object.keys(e)) {
      const s = e[i];
      !s || typeof s != "string" || pl.has(i) || (i === "title" || i === "alt" || i === "placeholder" ? e[i] = Vt : t === "IMG" && (i === "src" || i === "srcset") ? e[i] = yl(o()) : t === "SOURCE" && (i === "src" || i === "srcset") ? e[i] = ws : (t === "A" && i === "href" || t === "IFRAME" && i === "srcdoc" || i.startsWith("data-")) && (e[i] = Vt));
    }
}
function Uo(e, t, n, r, o) {
  const i = [{ node: e, level: t, parentTag: n }];
  for (; i.length; ) {
    const { node: s, level: a, parentTag: c } = i.pop();
    let l = a, u = c;
    if (s.type === fl) {
      u = String(s.tagName).toUpperCase();
      const f = s.attributes ?? {}, d = (y) => f[y];
      o ? l !== "hidden" && (l = ci(u, d) ?? l) : l = fi(l, d), bs(
        f,
        u,
        l,
        String(f.type ?? "").toLowerCase(),
        () => r(s.id)
      );
    } else s.type === dl && !s.isStyle && (s.textContent = Ts(s.textContent, l, c));
    if (s.childNodes)
      for (const f of s.childNodes)
        i.push({ node: f, level: l, parentTag: u });
  }
}
const Qn = (e) => {
  var t;
  return String(((t = (e == null ? void 0 : e.nodeType) === 1 ? e : e == null ? void 0 : e.host) == null ? void 0 : t.tagName) ?? "").toUpperCase();
};
function gl(e, t, n) {
  var i, s;
  const r = e.data;
  if (e.type === al) {
    if (!(r != null && r.node)) return;
    Uo(r.node, n ? "mask" : "allow", "", t, n);
    return;
  }
  if (e.type !== cl || !r) return;
  const o = (a) => a ? n ? li(a) ?? "mask" : ca(a) : "mask";
  if (r.source === ll) {
    const a = t(r.id);
    Es(o(a)) && (r.text && (r.text = Vt), r.isChecked = !1);
    return;
  }
  if (r.source === ul) {
    for (const a of r.adds ?? []) {
      const c = ((i = t(a.node.id)) == null ? void 0 : i.parentNode) ?? t(a.parentId);
      Uo(a.node, o(c), Qn(c), t, n);
    }
    for (const a of r.texts ?? []) {
      const c = t(a.id);
      a.value && (a.value = Ts(
        a.value,
        o(c),
        Qn(c == null ? void 0 : c.parentNode)
      ));
    }
    for (const a of r.attributes ?? []) {
      const c = t(a.id), l = Qn(c);
      bs(
        a.attributes,
        l,
        o(c),
        String(((s = c == null ? void 0 : c.getAttribute) == null ? void 0 : s.call(c, "type")) ?? "").toLowerCase(),
        () => c
      );
    }
  }
}
const Ho = 100, _l = 10, Fo = 5e3, vl = 3, wl = 0;
function Sl(e, t = () => Date.now()) {
  const n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  function o() {
    n.clear(), r.clear();
  }
  function i(c) {
    const l = r.get(c);
    if (l !== void 0) return l;
    let u = c;
    const f = e();
    if (f)
      try {
        const d = f.getNode(c), y = d && d.closest ? d.closest("svg") : null;
        if (y) {
          const m = f.getId(y);
          m !== -1 && (u = m);
        }
      } catch {
      }
    return r.size < Fo && r.set(c, u), u;
  }
  function s(c) {
    const l = i(c), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= Fo)
        return !0;
      f = {
        tokens: Ho,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const d = (u - f.lastRefillMs) / 1e3;
    return d > 0 && (f.tokens = Math.min(
      Ho,
      f.tokens + d * _l
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function a(c) {
    var m, v, k;
    if (c.type !== vl)
      return { event: c, dropped: 0 };
    const l = c.data;
    if (!l || l.source !== wl || !l.attributes || l.attributes.length === 0)
      return { event: c, dropped: 0 };
    const u = l.attributes.length, f = l.attributes.filter(
      (C) => s(C.id)
    ), d = u - f.length;
    return d === 0 ? { event: c, dropped: 0 } : (l.attributes = f, {
      event: f.length > 0 || (((m = l.adds) == null ? void 0 : m.length) ?? 0) > 0 || (((v = l.removes) == null ? void 0 : v.length) ?? 0) > 0 || (((k = l.texts) == null ? void 0 : k.length) ?? 0) > 0 ? c : null,
      dropped: d
    });
  }
  return { throttle: a, reset: o };
}
const Bo = 1, Zn = 2;
function El(e) {
  if (e.length < 2) return e;
  const t = /* @__PURE__ */ new Map();
  for (let a = 0; a < e.length; a++)
    t.set(e[a].node.id, a);
  let n = !1;
  for (let a = 0; a < e.length && !n; a++) {
    const c = e[a], l = t.get(c.parentId), u = c.nextId != null ? t.get(c.nextId) : void 0;
    (l !== void 0 && l > a || u !== void 0 && u > a) && (n = !0);
  }
  if (!n) return e;
  const r = new Uint8Array(e.length), o = [], i = [], s = (a) => {
    const c = e[a], l = [], u = t.get(c.parentId);
    if (u !== void 0 && u !== a && l.push(u), c.nextId != null) {
      const f = t.get(c.nextId);
      f !== void 0 && f !== a && l.push(f);
    }
    return l;
  };
  for (let a = 0; a < e.length; a++)
    if (r[a] !== Zn)
      for (i.push(a); i.length > 0; ) {
        const c = i[i.length - 1];
        if (r[c] === Zn) {
          i.pop();
          continue;
        }
        if (r[c] === Bo) {
          r[c] = Zn, o.push(e[c]), i.pop();
          continue;
        }
        r[c] = Bo;
        const l = s(c);
        for (let u = l.length - 1; u >= 0; u--)
          r[l[u]] === 0 && i.push(l[u]);
      }
  return o;
}
const Tl = 100, bl = 16, As = [
  "pointerdown",
  "pointerup",
  "mousedown",
  "mouseup",
  "touchstart",
  "touchend",
  "click",
  "dblclick",
  "contextmenu",
  // `focus`, not `focusin`: Chrome fires `focus` first, and
  // rrweb records that one. It does not bubble, but these
  // listeners run in the capture phase, which it does have.
  "focus",
  "input",
  "change",
  "submit"
];
let pn = !1, _e = [], Ze = null, et = null, Rn = !1, er = !1, br = null;
function ed(e) {
  return (t, n) => {
    if (!pn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = _e[_e.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      _e.push({ cb: e, records: t, observer: n });
    Il();
  };
}
function ut() {
  if (ks(), !er) {
    er = !0;
    try {
      for (; _e.length > 0; ) {
        const e = _e;
        _e = [];
        for (const t of e)
          try {
            t.cb(t.records, t.observer);
          } catch {
          }
      }
    } finally {
      er = !1;
    }
  }
}
function Al() {
  ks(), _e = [];
}
function Is(e, t) {
  if (br = e ? t ?? null : null, e !== pn) {
    if (!e) {
      ut(), Cl(), pn = !1;
      return;
    }
    pn = !0, kl();
  }
}
function Il() {
  if (!(Ze !== null || et !== null)) {
    if (typeof requestIdleCallback == "function") {
      Ze = requestIdleCallback(
        () => {
          Ze = null, ut();
        },
        { timeout: Tl }
      );
      return;
    }
    et = setTimeout(() => {
      et = null, ut();
    }, bl);
  }
}
function ks() {
  Ze !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(Ze), Ze = null), et !== null && (clearTimeout(et), et = null);
}
function Cs(e) {
  if (_e.length !== 0) {
    if (br) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && br(n)) return;
      } catch {
      }
    }
    ut();
  }
}
const Ls = {
  capture: !0,
  passive: !0
};
function kl() {
  if (!Rn && !(typeof window > "u")) {
    for (const e of As)
      window.addEventListener(
        e,
        Cs,
        Ls
      );
    Rn = !0;
  }
}
function Cl() {
  if (Rn) {
    for (const e of As)
      window.removeEventListener(
        e,
        Cs,
        Ls
      );
    Rn = !1;
  }
}
const qo = "replay", Ll = 200, Ml = 6e4, Rl = 5e3, Ol = 8e6, Ms = 2, xl = 3, Pl = 4, Dl = 0, Vo = 3e3, Rs = 5e3, Nl = 3, Ul = 3e4, Hl = 5e3, Fl = 16, Bl = 100, ql = 4, Vl = 30, $o = 32, jo = 250, $l = 36e4;
function jl() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const zl = 3e5, Xl = 9e5, Wl = 1e3;
let ue = null, z = null, wt = null, lt = [], ft = 0, ke = "", Os = "", Zr = !1, xs = 0, tr = "", se = 0, Re = Date.now(), fe = !1, Jt = 0, Ce = null, Pe = !1, tt = null, Ps = 0, re = [], K = 0, nt = null, ye = null, De = 0, Qt = 0, rt = null;
function be() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const eo = Sl(
  () => (ue == null ? void 0 : ue.mirror) ?? null
);
let ot = null, Le = null, it = !1, Zt = !1, to = 0, mn = null, V = null;
function Yl() {
  nt && (clearTimeout(nt), nt = null), ye && (ye(), ye = null);
}
function Ar(e, t) {
  Yl();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    Vl
  ) : null, r = e ? be() + (n ?? ql) : Number.POSITIVE_INFINITY;
  for (; K < re.length; ) {
    const o = Math.min(
      K + $o,
      re.length
    );
    for (; K < o; )
      Ir(
        re[K++]
      );
    if (be() >= r) break;
  }
  if (K >= re.length) {
    re = [], K = 0;
    return;
  }
  K >= $o * 8 && (re = re.slice(K), K = 0), Ds();
}
function On() {
  Ar(!1);
}
function Ds() {
  if (!nt) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ye = null, Ar(!0, t);
        },
        { timeout: Bl }
      );
      ye = () => cancelIdleCallback(e);
    }
    nt = setTimeout(() => {
      nt = null, ye && (ye(), ye = null), Ar(!0);
    }, Fl);
  }
}
function en(e = !1) {
  if (Pe = !0, tt) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Re, r = Math.max(
      0,
      Rs - n
    ), o = Date.now() - Ps, i = Math.max(
      0,
      Hl - o
    );
    t = Math.max(
      r,
      i
    );
  }
  tt = setTimeout(() => {
    tt = null, Kl();
  }, t);
}
function Kl() {
  if (!Pe || !ue || !z || fe) return;
  Jt++;
  const e = De > jo ? 1 : Nl;
  if (Jt > e) {
    ef();
    return;
  }
  Ps = Date.now(), se = 0, Re = Date.now();
  try {
    Ns(), P("replay_rebases"), De > jo && P(
      "replay_expensive_snapshots"
    );
  } catch {
    pt(), dt();
  }
}
function Ns() {
  if (!ue) return;
  ut();
  const e = be();
  ue.takeFullSnapshot(!0), De = be() - e, Ri(De);
}
function Gl() {
  rt || Qt !== 0 && (Date.now() - Qt <= $l || (rt = setTimeout(() => {
    if (rt = null, !(!ue || !z) && !(fe || Pe))
      try {
        Ns();
      } catch {
        pt(), dt();
      }
  }, 0)));
}
function Jl() {
  rt && (clearTimeout(rt), rt = null);
}
function zo() {
  P("replay_events_dropped");
}
function Us() {
  if (ke) return !1;
  ke = ee(), xs = Ya(), Os = Xa() ? "" : bi();
  const e = tr !== "" && tr !== ke;
  return tr = ke, e;
}
function rn() {
  if (Zl(), lt.length === 0) return;
  if (Un(qo)) {
    Ql(), Hs();
    return;
  }
  Us();
  const e = ke, t = xs, n = Os, r = lt.splice(0), o = ft;
  ft = 0, ke = "", Zr = !0, jr(
    qo,
    {
      session_id: e,
      // Segments are keyed by tab: tabs share a session. A tab
      // that adopted a session from an older SDK sends none, so
      // its segments stay where the old ones are.
      ...n ? { tab_id: n } : {},
      segment_index: t,
      events: r
    },
    o
  );
}
function Ql() {
  ft <= Ol || (P(
    "replay_events_dropped",
    lt.length
  ), lt.length = 0, ft = 0, en());
}
let st = null;
function Zl() {
  st && (clearTimeout(st), st = null);
}
function Hs() {
  if (st) return;
  const e = x().replayFlushIntervalMs ?? Rl;
  st = setTimeout(() => {
    st = null, rn();
  }, e);
}
function Ir(e) {
  !ke && !ee() || (Us() && e.type !== Ms && en(!0), lt.push(e), ft += gn(e), lt.length >= Ll || ft >= Ml ? rn() : Hs());
}
function ef() {
  fe = !0, P("replay_overload_pauses"), pt(), Ce && clearTimeout(Ce), Ce = setTimeout(() => {
    Ce = null, fe = !1, Jt = 0, se = 0, Re = Date.now(), !it && !Zt && V && dt();
  }, Ul);
}
function tf(e) {
  if (fe) return;
  if (e.type === Ms) {
    On(), Pe = !1, Qt = Date.now(), se = 0, Re = Date.now(), Ir(e);
    return;
  }
  if (e.type === Pl) {
    const o = e.data;
    typeof o.href == "string" && (o.href = _a(o.href));
  }
  if (e.type !== xl) {
    On(), Ir(e);
    return;
  }
  if (Pe) {
    zo(), en();
    return;
  }
  Gl();
  const t = e.data;
  t && t.source === Dl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = El(t.adds));
  const n = Date.now();
  n - Re > Rs && (se <= Vo && (Jt = 0), se = 0, Re = n);
  const r = eo.throttle(e);
  if (r.dropped > 0 && P(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (se++, se > Vo) {
      zo(), en();
      return;
    }
    re.push(r.event), Ds();
  }
}
async function dt() {
  if (V && !fe && !z)
    return wt || (wt = nf().finally(
      () => {
        wt = null;
      }
    ), wt);
}
async function nf() {
  if (!V) return;
  const { record: e } = await import("./rrweb-DKlI5m1C.js");
  if (!V || fe || z) return;
  ue = e, Pe = !1, se = 0, Re = Date.now(), eo.reset(), Qt = 0, Is(
    x().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = be();
  z = e({
    sampling: {
      // Recording mousemove on iOS blocks the main
      // thread badly enough that Safari stalls, so it
      // is off rather than merely sampled there.
      mousemove: jl() ? !1 : 50,
      mouseInteraction: !0,
      scroll: 100,
      input: "last"
    },
    slimDOMOptions: "all",
    /**
     * rrweb runs this between `lock()` and `unlock()`
     * of its mutation buffers with no `try/finally`, so
     * an exception escaping here leaves the buffer
     * locked and every later DOM mutation is silently
     * discarded. Recording looks alive (mouse and
     * scroll still arrive) while the replay stays
     * frozen on the last snapshot.
     */
    emit(r) {
      try {
        gl(
          r,
          (o) => e.mirror.getNode(o),
          V.privacyLevel === "mask-strict"
        ), tf(r);
      } catch {
        P("replay_emit_errors");
      }
    },
    /**
     * Applies the same containment to rrweb's own
     * observers, which are otherwise wrapped only when
     * a handler is supplied.
     */
    errorHandler: () => !0,
    ...V.privacyLevel === "mask-strict" ? sl : {
      maskAllInputs: V.maskAllInputs,
      maskInputOptions: V.maskInputOptions,
      maskTextFn: V.maskTextContent ? () => "•••" : void 0,
      blockSelector: mi,
      maskTextSelector: hi
    },
    recordCrossOriginIframes: !1
  }) ?? null, z && t && (De = be() - n, Ri(De)), setTimeout(() => rn(), 200);
}
function pt() {
  Jl(), Is(!1), z && (z(), z = null), Al(), tt && (clearTimeout(tt), tt = null), Pe = !1, On(), rn();
}
function rf() {
  const e = x(), t = e.replayIdlePauseMs ?? zl, n = e.replayIdleExpireMs ?? Xl;
  ot && clearTimeout(ot), Le && (clearTimeout(Le), Le = null), ot = setTimeout(() => {
    it = !0, pt();
  }, t), Le = setTimeout(() => {
    Zt = !0, pt();
  }, n);
}
function hn() {
  to = be(), rf();
}
function of() {
  if (Zt) {
    if (!Ii()) return;
    Zt = !1, it = !1, dt(), hn();
    return;
  }
  if (it) {
    it = !1, dt(), hn();
    return;
  }
  be() - to >= Wl && hn();
}
function sf() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => of(), n = { passive: !0, capture: !0 };
  for (const r of e)
    window.addEventListener(r, t, n);
  mn = () => {
    for (const r of e)
      window.removeEventListener(
        r,
        t,
        n
      );
  };
}
function af() {
  mn && (mn(), mn = null), ot && (clearTimeout(ot), ot = null), Le && (clearTimeout(Le), Le = null);
}
function cf() {
  ut(), On(), rn();
}
async function uf() {
  const t = x().privacyLevel ?? "mask-user-input";
  let n = {}, r = !1, o = !0;
  t === "mask" ? (r = !0, n = {
    password: !0,
    email: !0,
    text: !0,
    tel: !0,
    url: !0,
    search: !0,
    number: !0
  }) : t === "mask-user-input" ? n = {
    password: !0,
    email: !0
  } : o = !1, V = {
    privacyLevel: t,
    maskAllInputs: o,
    maskInputOptions: n,
    maskTextContent: r
  }, Fc(() => {
    z && en();
  }), Gi(cf), await dt(), sf(), hn();
}
function lf() {
  return z !== null && !fe;
}
function ff() {
  return Zr;
}
function df() {
  pt(), af(), Gi(null), Ce && (clearTimeout(Ce), Ce = null), it = !1, Zt = !1, to = 0, fe = !1, Zr = !1, Jt = 0, se = 0, De = 0, Qt = 0, re = [], K = 0, eo.reset(), V = null, ue = null;
}
let H = [], oe = null;
const pf = [
  "error",
  "action",
  "console",
  "resource"
];
function mf(e) {
  return pf.includes(e) && (Un(e) || !ol(e)) ? (P("events_rate_limited"), !0) : !1;
}
function Fs(e, t) {
  const n = e.origin + ge(e.pathname);
  if (!Array.isArray(t) || t.length === 0 || !e.search)
    return n;
  const r = new URLSearchParams(e.search), o = new URLSearchParams();
  r.forEach((s, a) => {
    t.includes(a) && o.append(a, s);
  });
  const i = o.toString();
  return i ? n + "?" + i : n;
}
function hf() {
  if (!oe) {
    const e = navigator.userAgent;
    oe = {
      device_type: zf(e),
      browser_name: Xf(e),
      browser_version: Wf(e),
      os_name: Yf(e),
      os_version: Kf(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function yf() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function Bs(e) {
  hf();
  const t = Qa(), n = Yc(), r = x(), o = e ?? ee(), i = {
    event_id: Ne(),
    session_id: o,
    tab_id: bi(),
    view_id: ds(),
    action_id: Cu(),
    ...Ea(
      Mi(),
      ec(),
      tc()
    ),
    user_status: nc(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: Fs(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: ge(window.location.pathname),
    referrer_url: va(document.referrer),
    device_type: oe.device_type,
    browser_name: oe.browser_name,
    browser_version: oe.browser_version,
    os_name: oe.os_name,
    os_version: oe.os_version,
    user_agent: Sa() ? oe.user_agent : "",
    language: oe.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: lf() && ff() ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function gf(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const qs = "events", _f = ["session_id", "event_type", "timestamp"];
let Xo = !1;
function Vs(e) {
  const t = x().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of _f) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (Js(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return Xo || (Xo = !0, Lr(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function $s(e) {
  Wa() && (e.session_is_new = 1);
}
function N(e) {
  if (!ee() || !Ai() || Un("events")) return;
  Au();
  const t = e(), n = t.event_type;
  if (mf(n)) return;
  n === "resource" && xf(t), Li(n), vu(t), Lu(t);
  const r = { ...Bs(), ...t };
  $s(r);
  const o = Vs(r);
  o && jr(qs, o);
}
function no(e) {
  gf(
    () => N(e)
  );
}
function vf(e, t) {
  if (!Ai() || Un("events")) return;
  e.view_update_seq === 1 && Li("view");
  const n = {
    ...Bs(t),
    ...e,
    action_id: "",
    connection_type: yf(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === ee() && $s(n);
  const r = Vs(n);
  r && jc(
    qs,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, a = o;
      return a.view_is_new === 1 && (s.view_is_new = 1), a.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function wf(e) {
  N(() => e);
}
function Sf() {
  bu(
    vf,
    (e) => Fs(e, x().viewUrlQueryParams)
  ), qu(wf), Ef(), If(), Lf(), Ff(), Bf(), qf(), Vf();
}
function Ef() {
  const e = (n) => {
    N(() => {
      var i, s, a;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: zt(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: Or(
          ((a = n.error) == null ? void 0 : a.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => zs(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), kr = !0, H.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), kr = !1;
  });
}
let kr = !1;
const Wo = /* @__PURE__ */ new WeakSet(), js = /* @__PURE__ */ new WeakSet();
function zs(e) {
  e !== null && typeof e == "object" && (Wo.has(e) || (Wo.add(e), js.has(e))) || N(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: zt(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: Or((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let Yo = !1;
function td() {
  const e = globalThis.Zone;
  if (Yo || !e || typeof e.__symbol__ != "function")
    return;
  Yo = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (kr)
      try {
        zs(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function Xs(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const at = 8192;
function Tf(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${at} bytes omitted]`;
}
function bf(e) {
  if (typeof e == "string") return e;
  if (Xs(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (gn(
    e,
    at + 1
  ) > at)
    return Tf(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function Af(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= at) break;
    t && (t += " "), t += bf(n);
  }
  return t.length > at ? t.slice(0, at) + "… [truncated]" : t;
}
function If() {
  for (const e of wa()) {
    const t = console[e], n = (...r) => {
      try {
        const o = zt(Af(r)), i = e === "error" ? r.find(Xs) : void 0;
        i && typeof i == "object" && js.add(i), N(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = zt(i.message), s.error_stack = Or(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[di] = t, console[e] = n, H.push(() => {
      console[e] = t;
    });
  }
}
const Cr = "oodle_rum_tab_hidden";
function Ko(e) {
  try {
    e ? sessionStorage.setItem(Cr, "1") : sessionStorage.removeItem(Cr);
  } catch {
  }
}
function kf() {
  try {
    return sessionStorage.getItem(Cr) === "1";
  } catch {
    return !1;
  }
}
function Cf() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && kf() && (Ko(!1), N(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, Ko(n), N(() => ({
      event_type: "visibility",
      action_type: n ? "tab_hidden" : "tab_visible"
    })), n || le());
  };
  document.addEventListener(
    "visibilitychange",
    t
  ), H.push(() => {
    document.removeEventListener(
      "visibilitychange",
      t
    );
  });
}
function ro(e) {
  const t = x().endpoint;
  return e.startsWith(t);
}
function Lf() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || ro(r.name))
          continue;
        const i = jt(r.name), s = Ws(r), a = Mf(o, r.name);
        no(
          () => ({
            event_type: "resource",
            resource_url: i,
            resource_method: "",
            resource_duration_ms: Math.round(r.duration),
            resource_size: r.transferSize ?? 0,
            resource_type: a,
            resource_status: r.responseStatus ?? 0,
            ...s
          })
        );
      }
    }
  );
  if (e.observe({
    type: "resource",
    buffered: !0
  }), H.push(() => e.disconnect()), typeof performance < "u") {
    const t = () => {
      performance.clearResourceTimings();
    };
    performance.addEventListener(
      "resourcetimingbufferfull",
      t
    ), H.push(() => {
      performance.removeEventListener(
        "resourcetimingbufferfull",
        t
      );
    });
  }
}
function Mf(e, t) {
  var o;
  if (e === "xmlhttprequest") return "xhr";
  if (e === "fetch") return "fetch";
  if (e === "beacon") return "beacon";
  let n = t;
  try {
    n = new URL(t, "http://x").pathname;
  } catch {
  }
  const r = ((o = n.split(".").pop()) == null ? void 0 : o.toLowerCase()) ?? "";
  return ["woff", "woff2", "ttf", "otf", "eot"].includes(r) ? "font" : ["png", "jpg", "jpeg", "gif", "svg", "webp", "avif", "ico", "bmp"].includes(r) ? "image" : ["mp4", "webm", "mp3", "ogg", "wav", "m4a"].includes(r) ? "media" : ["js", "mjs", "cjs"].includes(r) ? "js" : r === "css" ? "css" : e === "script" ? "js" : e === "img" || e === "image" ? "image" : e === "video" || e === "audio" ? "media" : e === "link" || e === "css" ? "css" : e === "navigation" || e === "iframe" ? "document" : "other";
}
function Ws(e) {
  const t = (n, r) => n > 0 && r > 0 && r >= n ? Math.round(r - n) : 0;
  return {
    resource_redirect_ms: t(e.redirectStart, e.redirectEnd),
    resource_dns_ms: t(e.domainLookupStart, e.domainLookupEnd),
    resource_connect_ms: t(e.connectStart, e.connectEnd),
    resource_ssl_ms: t(e.secureConnectionStart, e.connectEnd),
    resource_first_byte_ms: t(e.requestStart, e.responseStart),
    resource_download_ms: t(e.responseStart, e.responseEnd),
    resource_start_ms: Math.round(e.startTime),
    resource_encoded_size: e.encodedBodySize ?? 0,
    resource_decoded_size: e.decodedBodySize ?? 0,
    resource_render_blocking: e.renderBlockingStatus === "blocking" ? 1 : 0
  };
}
function Ys(e, t) {
  try {
    const n = performance.getEntriesByName(
      Ks(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...Ws(o),
          resource_size: o.transferSize ?? 0
        };
    }
  } catch {
  }
  return {};
}
function xn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), Array.from(t).map(
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function Ks(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function nr(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function Gs(e) {
  const t = Ks(e), n = x();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = nr(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && nr(
    t,
    e,
    s.urls
  ) && (i = s);
  let a = !1;
  const c = n.forwardNetworkHeaders;
  return c && (a = nr(
    t,
    e,
    c.urls
  )), {
    resolved: t,
    trace: r,
    bodyCfg: i,
    captureHeaders: a
  };
}
let Go = null, Jo = gs(void 0);
function $t(e) {
  const t = x().redactHeaders;
  return t !== Go && (Go = t, Jo = gs(t)), Jo(e);
}
function Rf(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    $t(r) || (t[r] = e[n]);
  }
  return t;
}
const Qo = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let Zo = !1;
function Js(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function ei(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function ti(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let ni = null, ri = _s(void 0);
function Of() {
  const e = x().redactBodyKeys;
  return e !== ni && (ni = e, ri = _s(e)), ri;
}
function xf(e) {
  var a;
  if (!Qo.some((c) => e[c])) return;
  for (const c of ["request_body", "response_body"])
    typeof e[c] == "string" && e[c] && (e[c] = el(e[c], Of()));
  const t = x().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: ei(e.request_headers),
    responseHeaders: ei(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const c = t(n);
    if (Js(c))
      throw new Error("it returned a promise; it must be synchronous");
    r = c === void 0 ? n : c;
  } catch (c) {
    Zo || (Zo = !0, Lr(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(c)}`
    )), r = null;
  }
  for (const c of Qo) delete e[c];
  if (!r || typeof r != "object") return;
  const o = ((a = x().forwardNetworkBodies) == null ? void 0 : a.maxBodySize) ?? 65536, i = ti(r.requestHeaders), s = ti(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = ve(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = ve(r.responseBody, o));
}
function Qs(e) {
  const t = {};
  if (!e) return t;
  if (typeof e.forEach == "function" && typeof e.get == "function")
    e.forEach((n, r) => {
      const o = r.toLowerCase();
      $t(o) || (t[o] = n);
    });
  else if (Array.isArray(e))
    for (const [n, r] of e) {
      const o = n.toLowerCase();
      $t(o) || (t[o] = r);
    }
  else
    for (const n of Object.keys(
      e
    )) {
      const r = n.toLowerCase();
      $t(r) || (t[r] = e[n]);
    }
  return t;
}
function Pf(e) {
  const t = {};
  for (const n of e.split(`\r
`)) {
    if (!n) continue;
    const r = n.indexOf(":");
    if (r < 0) continue;
    const o = n.slice(0, r).trim().toLowerCase();
    $t(o) || (t[o] = n.slice(r + 1).trim());
  }
  return t;
}
function ve(e, t) {
  return e.length <= t ? e : e.slice(0, t);
}
async function Df(e, t) {
  var i;
  const n = (i = e.body) == null ? void 0 : i.getReader();
  if (!n)
    return (await e.text()).slice(0, t);
  const r = new TextDecoder();
  let o = "";
  for (; o.length < t; ) {
    const { done: s, value: a } = await n.read();
    if (s) break;
    o += r.decode(a, {
      stream: !0
    });
  }
  return n.cancel(), o.slice(0, t);
}
function Nf(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function Uf(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      Qs(
        e
      )
    );
  } catch {
    return "";
  }
}
function oi(e) {
  try {
    return JSON.stringify(
      Qs(e)
    );
  } catch {
    return "";
  }
}
function Zs(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function Hf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: ve(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: ve(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : Zs(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => ve(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function ea(e, t, n) {
  const r = function(o, i) {
    const s = Nf(o);
    if (ro(s))
      return t.apply(e, [
        o,
        i
      ]);
    const a = Zs(o), c = ((i == null ? void 0 : i.method) ?? (a ? o.method : "GET")).toUpperCase(), l = performance.now(), u = Gs(s), f = ts();
    let d = !1;
    const y = () => {
      d || (d = !0, ns(f));
    };
    let m = "", v = "";
    if (n.injectTracing) {
      const b = vs();
      if (b)
        m = b.traceId, v = b.spanId;
      else if (u.trace) {
        m = xn(16), v = xn(8);
        const E = new Headers(
          (i == null ? void 0 : i.headers) ?? {}
        );
        E.set(
          "traceparent",
          `00-${m}-${v}-01`
        ), i = { ...i, headers: E };
      }
    }
    let k = "", C = null;
    if (u.bodyCfg) {
      const b = u.bodyCfg.maxBodySize ?? 65536, E = Hf(
        i,
        o,
        b
      );
      k = E.sync, C = E.asyncP;
    }
    let I = "";
    return u.captureHeaders && (i != null && i.headers ? I = Uf(
      i.headers
    ) : a && (I = oi(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      y();
      const E = b.status, L = Math.round(
        performance.now() - l
      );
      let _ = "";
      u.captureHeaders && (_ = oi(
        b.headers
      ));
      const w = (p) => {
        const T = {
          event_type: "resource",
          resource_url: jt(s),
          resource_method: c,
          resource_status: E,
          resource_duration_ms: L,
          resource_size: 0,
          resource_type: "fetch",
          ...Ys(s, l)
        };
        return m && (T.trace_id = m, T.span_id = v), p && (T.request_body = p), I && (T.request_headers = I), _ && (T.response_headers = _), T;
      }, h = C || Promise.resolve(k);
      if (u.bodyCfg) {
        const p = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          h,
          Df(
            b.clone(),
            p
          ).catch(() => "")
        ]).then(([T, te]) => {
          N(() => {
            const R = w(T);
            return te && (R.response_body = te), R;
          });
        }).catch(() => {
          h.then((T) => {
            N(
              () => w(T)
            );
          });
        });
      } else
        h.then((p) => {
          N(() => w(p));
        });
      return b;
    }).catch((b) => {
      y();
      const E = Math.round(
        performance.now() - l
      );
      throw (C || Promise.resolve(k)).then((_) => {
        N(() => {
          const w = {
            event_type: "resource",
            resource_url: jt(s),
            resource_method: c,
            resource_status: 0,
            resource_duration_ms: E,
            resource_size: 0,
            resource_type: "fetch"
          };
          return m && (w.trace_id = m, w.span_id = v), _ && (w.request_body = _), I && (w.request_headers = I), w;
        });
      }), b;
    });
  };
  return e.fetch = r, () => {
    e.fetch = t;
  };
}
function ta(e, t, n) {
  const r = e.open, o = e.send, i = t;
  return e.open = function(s, a, c, l, u) {
    return this.__oodleMethod = s.toUpperCase(), this.__oodleUrl = typeof a == "string" ? a : a.href, this.__oodleReqHeaders = {}, r.call(
      this,
      s,
      a,
      c ?? !0,
      l,
      u
    );
  }, e.setRequestHeader = function(s, a) {
    const c = this.__oodleReqHeaders;
    return c && (c[s.toLowerCase()] = a), i.call(this, s, a);
  }, e.send = function(s) {
    const a = this.__oodleUrl ?? "";
    if (ro(a))
      return o.apply(this, [s]);
    this.__oodleMethod;
    const c = Gs(a);
    let l = "", u = "";
    if (n.injectTracing) {
      const _ = vs();
      _ ? (l = _.traceId, u = _.spanId) : c.trace && (l = xn(16), u = xn(8), i.call(
        this,
        "traceparent",
        `00-${l}-${u}-01`
      ));
    }
    let f = "";
    if (c.bodyCfg && s) {
      const _ = c.bodyCfg.maxBodySize ?? 65536;
      typeof s == "string" ? f = ve(
        s,
        _
      ) : typeof URLSearchParams < "u" && s instanceof URLSearchParams && (f = ve(
        s.toString(),
        _
      ));
    }
    let d = "";
    if (c.captureHeaders)
      try {
        const _ = this.__oodleReqHeaders, w = _ ? Rf(_) : {};
        Object.keys(w).length > 0 && (d = JSON.stringify(w));
      } catch {
      }
    const y = performance.now(), m = this, v = ts(), k = l, C = u, I = f, b = c.bodyCfg, E = d, L = c.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        ns(v);
        const _ = Math.round(
          performance.now() - y
        ), w = m.__oodleMethod ?? "GET";
        N(() => {
          const h = {
            event_type: "resource",
            resource_url: jt(a),
            resource_method: w,
            resource_status: m.status,
            resource_duration_ms: _,
            resource_size: 0,
            resource_type: "xhr",
            ...Ys(a, y)
          };
          if (k && (h.trace_id = k, h.span_id = C), I && (h.request_body = I), b)
            try {
              const p = m.responseText ?? "";
              h.response_body = ve(
                p,
                b.maxBodySize ?? 65536
              );
            } catch {
            }
          if (E && (h.request_headers = E), L)
            try {
              const p = m.getAllResponseHeaders();
              p && (h.response_headers = JSON.stringify(
                Pf(p)
              ));
            } catch {
            }
          return h;
        });
      }
    ), o.apply(this, [s]);
  }, () => {
    e.open = r, e.send = o, e.setRequestHeader = i;
  };
}
const na = {
  injectTracing: !0
}, ii = {
  injectTracing: !1
};
function Ff() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = ea(
    window,
    window.fetch,
    na
  );
  H.push(e);
}
function Bf() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = ta(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    na
  );
  H.push(e);
}
const si = /* @__PURE__ */ new WeakSet();
function rr(e) {
  if (si.has(e)) return;
  si.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (ea(
        n,
        n.fetch,
        ii
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (ta(
        r.prototype,
        r.prototype.setRequestHeader,
        ii
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), H.push(() => {
    e.removeEventListener("load", t);
  });
}
function qf() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(rr);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && rr(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              rr(o[i]);
          }
    }
  );
  e.observe(document, {
    childList: !0,
    subtree: !0
  }), H.push(() => {
    e.disconnect();
  });
}
function Vf() {
  if (!(typeof PerformanceObserver > "u") && !$f())
    try {
      const e = new PerformanceObserver(
        (t) => {
          for (const n of t.getEntries()) {
            if (n.duration < 50) continue;
            const r = Math.round(
              n.duration
            );
            no(() => ({
              event_type: "long_task",
              long_task_duration_ms: r
            }));
          }
        }
      );
      e.observe({
        type: "longtask",
        buffered: !0
      }), H.push(
        () => e.disconnect()
      );
    } catch {
    }
}
function $f() {
  try {
    const e = new PerformanceObserver(
      (t) => {
        for (const n of t.getEntries()) {
          if (n.duration < 50) continue;
          const r = n, o = r.scripts ?? [], i = o.length > 0 ? o[0] : null, s = Math.round(
            n.duration
          ), a = Math.round(
            r.blockingDuration ?? 0
          ), c = (i == null ? void 0 : i.sourceURL) ?? "", l = (i == null ? void 0 : i.sourceFunctionName) ?? "", u = (i == null ? void 0 : i.invokerType) ?? "";
          no(() => ({
            event_type: "long_task",
            long_task_duration_ms: s,
            long_task_blocking_ms: a,
            long_task_script_url: c,
            long_task_script_fn: l,
            long_task_invoker: u
          }));
        }
      }
    );
    return e.observe({
      type: "long-animation-frame",
      buffered: !0
    }), H.push(
      () => e.disconnect()
    ), !0;
  } catch {
    return !1;
  }
}
function jf(e, t) {
  N(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function zf(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const ra = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function Xf(e) {
  for (const [t, n] of ra) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function Wf(e) {
  for (const [, t] of ra) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function Yf(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function Kf(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function Gf() {
  hs(), ps();
  for (const e of H)
    e();
  H = [];
}
let Ae = !1;
const nd = {
  init(e) {
    Ae || Oa(e) && (oc(e.tags), Ha(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), Ae = !0, Ei(), Cf(), bo(), Ga(), lc(), zc(() => {
      bo();
    }), e.sessionReplay !== !1 && Ii() && uf(), Sf(), e.openTelemetry && import("./tracing-CMI_l56z.js").then(
      (t) => t.initOtelTracing(e)
    ).catch((t) => {
      console.warn(
        "[@oodle-ai/rum] Failed to init OpenTelemetry:",
        t
      );
    }));
  },
  // The methods below are safe to call whether or not
  // init() ran. Apps commonly gate init() on environment
  // (production only) while calling identify/trackEvent
  // unconditionally from shared code; those calls go
  // nowhere instead of throwing.
  //
  // setTags/identify/addFeatureFlag stay live even when
  // uninitialized, so state recorded before an init() that
  // comes later still applies once it does.
  setTags(e) {
    ic(e);
  },
  identify(e) {
    Za(e);
  },
  trackEvent(e, t) {
    Ae && jf(e, t);
  },
  addFeatureFlag(e, t) {
    Wc(e, t);
  },
  getSessionId() {
    return Ae ? ee() : "";
  },
  getUserId() {
    return Mi();
  },
  flush() {
    Ae && le();
  },
  stop() {
    Ae && (df(), Gf(), fc(), Ci(), le(!0), Kc(), Xc(), Ae = !1);
  }
};
export {
  nd as O,
  Qf as a,
  td as c,
  Jf as r,
  Zf as s,
  ed as w
};
