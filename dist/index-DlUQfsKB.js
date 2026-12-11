const pa = [
  "hidden",
  "mask",
  "mask-user-input",
  "allow"
], pi = {
  hidden: "rr-block",
  mask: "rr-mask"
};
function ma(e) {
  const t = ["oodle", "dd"].flatMap((r) => [
    `[data-${r}-privacy="${e}"]`,
    `.${r}-privacy-${e}`
  ]), n = pi[e];
  return [...t, "." + n];
}
const ha = ma("hidden").join(",");
function mi(e, t) {
  if (e === "INPUT") {
    const i = (t("type") ?? "").toLowerCase(), s = t("autocomplete") ?? "";
    if (i === "password" || i === "email" || i === "tel" || i === "hidden" || s.startsWith("cc-") || s.endsWith("-password") || // A password field that now shows its text.
    t("data-rr-is-password") != null)
      return "mask";
  }
  const n = (t("class") ?? "").split(/\s+/), r = t("data-oodle-privacy"), o = t("data-dd-privacy");
  return pa.find(
    (i) => r === i || o === i || n.includes("oodle-privacy-" + i) || n.includes("dd-privacy-" + i) || n.includes(pi[i] ?? " ")
  );
}
function hi(e) {
  var t;
  return e.parentNode ? e.parentNode : e.host ? e.host : ((t = e.defaultView) == null ? void 0 : t.frameElement) ?? null;
}
function yi(e) {
  let t;
  for (let n = e; n; n = hi(n)) {
    if (n.nodeType !== 1) continue;
    const r = mi(n.tagName.toUpperCase(), (o) => n.getAttribute(o));
    if (r === "hidden") return r;
    t ?? (t = r);
  }
  return t;
}
function gi(e, t) {
  const n = (t("class") ?? "").split(/\s+/), r = (o) => t("data-dd-privacy") === o || n.includes("dd-privacy-" + o);
  return e === "mask" || r("mask") ? "mask" : r("mask-user-input") ? "mask-user-input" : e;
}
function ya(e) {
  let t = "allow";
  for (let n = e; n; n = hi(n))
    n.nodeType === 1 && (t = gi(t, (r) => n.getAttribute(r)));
  return t;
}
const _i = "__oodleOriginal";
function Nn(e) {
  try {
    const t = console.warn;
    (t[_i] ?? t).call(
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
function ga() {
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
let A = ga();
const Xn = "/:redacted", _a = 256, Et = /* @__PURE__ */ new Map();
let sr = !1;
const xe = Nn;
function $e(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (xe(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function va(e) {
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
function wa(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return xe(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = va(n);
    r ? t.push(r) : xe(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function Sa(e) {
  if (e === void 0) return on;
  if (!Array.isArray(e))
    return xe(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = on.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !on.includes(n)
  ) && xe(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function Ea(e) {
  Et.clear(), sr = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && xe("maskUrlPath must be a function. It is ignored."), A = {
    patterns: wa(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: $e(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: Sa(
      e.consoleLevels
    ),
    messages: $e(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    strict: e.privacyLevel === "mask-strict",
    // Text the replay masks must not reappear in click events.
    actionText: $e(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" || e.privacyLevel === "mask-strict" ? "mask" : "full",
      "mask"
    ),
    userAgent: $e(
      "userAgent",
      e.userAgent,
      ["full", "none"],
      "full",
      "none"
    ),
    queryStrings: $e(
      "stripQueryStrings",
      e.stripQueryStrings,
      ["events", "all"],
      "events",
      "all"
    ),
    userInfo: $e(
      "userInfo",
      e.userInfo,
      ["full", "id", "none"],
      "full",
      "none"
    ),
    keepParams: Array.isArray(e.viewUrlQueryParams) ? e.viewUrlQueryParams : []
  };
}
function Or() {
  return A.patterns.length > 0 || A.maskFn !== null;
}
function Ta(e) {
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
function ba(e) {
  let t = A.patterns.length > 0 ? Ta(e) : e;
  if (A.maskFn)
    try {
      const n = A.maskFn(t);
      t = typeof n == "string" ? n : Xn;
    } catch (n) {
      sr || (sr = !0, xe(
        `maskUrlPath threw. Paths are sent as '${Xn}' until it is fixed: ${String(n)}`
      )), t = Xn;
    }
  return t;
}
function _e(e) {
  if (!Or()) return e;
  const t = Et.get(e);
  if (t !== void 0) return t;
  const n = ba(e);
  return Et.size >= _a && Et.clear(), Et.set(e, n), n;
}
function Aa(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function zt(e, t) {
  if (Aa(e)) {
    let n;
    try {
      n = new URL(e);
    } catch {
      return e;
    }
    return n.protocol !== "http:" && n.protocol !== "https:" ? n.protocol === "data:" ? "data:" : n.origin + n.pathname : n.origin + _e(n.pathname);
  }
  try {
    const n = t ?? (typeof location < "u" ? location.href : "http://localhost/"), r = new URL(e, n);
    return r.origin === new URL(n).origin ? _e(r.pathname) : r.origin + _e(r.pathname);
  } catch {
    const n = e.search(/[?#]/);
    return n >= 0 ? e.slice(0, n) : e;
  }
}
function vi(e) {
  return !Or() || typeof e != "string" ? e : xr(e, (t) => t.search + t.hash);
}
function cd() {
  return Or() || A.queryStrings === "all";
}
function Ia(e) {
  return A.queryStrings !== "all" ? vi(e) : typeof e != "string" ? e : xr(e, (t) => {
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
function ud(e) {
  return A.queryStrings !== "all" ? vi(e) : typeof e != "string" ? e : xr(e, () => "");
}
function xr(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + _e(n.pathname) + t(n);
}
let lo = null, fo = "", po = null;
function ka(e) {
  if (e === lo && po === A)
    return fo;
  let t = "";
  if (e && A.referrer !== "none")
    try {
      const n = new URL(e);
      t = A.referrer === "origin" ? n.origin : n.origin + _e(n.pathname);
    } catch {
      t = A.referrer === "origin" ? "" : e;
    }
  return lo = e, fo = t, po = A, t;
}
function Ca() {
  return A.consoleLevels;
}
function La() {
  return A.userAgent === "full";
}
function Ma(e, t, n) {
  switch (A.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const Ra = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], Oa = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, xa = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, Pa = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, Na = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, Da = /\d{4,}/g, mo = 8192;
function Ua(e) {
  if (!e) return e;
  let t = e.length > mo ? e.slice(0, mo) + "… [truncated]" : e;
  t = t.replace(Oa, (n) => zt(n)), t.includes("@") && (t = t.replace(xa, "<email>"));
  for (const [n, r] of Ra)
    t = t.replace(n, r);
  return t = t.replace(Pa, "<id>"), t = t.replace(Na, "<id>"), t = t.replace(Da, "<n>"), t;
}
const Fa = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function Xt(e) {
  switch (A.messages) {
    case "full":
      return e;
    case "scrub":
      return Ua(e);
    default:
      return "";
  }
}
function Pr(e, t) {
  if (A.messages === "full" || !e || !t) return e;
  const n = Fa.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = Xt(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const wi = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden,[data-dd-privacy="hidden"],.dd-privacy-hidden', Si = '[data-oodle-privacy="mask"],.oodle-privacy-mask,[data-dd-privacy="mask"],.dd-privacy-mask', Ei = wi + "," + Si + ",.rr-block,.rr-mask";
function gn(e) {
  try {
    return A.strict && yi(e) === "allow" ? !1 : A.actionText === "mask" ? !0 : typeof e.closest == "function" && e.closest(Ei) !== null;
  } catch {
    return !0;
  }
}
let ar = null;
function Ha(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function Ba(e) {
  if (!Ha(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = qa(
    e.viewUrlQueryParams
  );
  return Ea({ ...e, viewUrlQueryParams: t }), ar = { ...e, viewUrlQueryParams: t }, !0;
}
function qa(e) {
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
  if (!ar)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return ar;
}
const Nr = "__oodle_session_v2", Dr = "__oodle_tab", ho = "__oodle_session", Ti = 900 * 1e3, Ur = 14400 * 1e3, Fr = 1e3;
function Fe() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (e) => {
      const t = Math.random() * 16 | 0;
      return (e === "x" ? t : t & 3 | 8).toString(16);
    }
  );
}
let bt = null, j = null;
function Hr(e, t) {
  try {
    const n = e == null ? void 0 : e.getItem(t);
    return n ? JSON.parse(n) : null;
  } catch {
    return null;
  }
}
function Br(e, t, n) {
  try {
    e == null || e.setItem(t, JSON.stringify(n));
  } catch {
  }
}
function bi() {
  try {
    return typeof localStorage < "u" ? localStorage : void 0;
  } catch {
    return;
  }
}
function Yt() {
  try {
    return typeof sessionStorage < "u" ? sessionStorage : void 0;
  } catch {
    return;
  }
}
const Va = 1e3;
let Ee = 0;
function ee() {
  const e = Date.now();
  if (bt && e - Ee < Va) return bt;
  Ee = e;
  const t = Hr(bi(), Nr);
  return t && typeof t.id == "string" && t.id ? $a({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : bt;
}
const ze = /* @__PURE__ */ new Map();
function Ai(e) {
  const t = ze.get(e.id);
  if (ze.set(e.id, {
    lastActivity: Math.max((t == null ? void 0 : t.lastActivity) ?? 0, e.lastActivity),
    createdAt: e.createdAt
  }), ze.size > 20) {
    const n = ze.keys().next().value;
    n !== void 0 && ze.delete(n);
  }
}
function $a(e) {
  return e && (bt = e, Ai(e)), e;
}
function nn(e) {
  bt = e, Ai(e), Ee = Date.now(), Br(bi(), Nr, e);
}
function Dn() {
  if (j) return j;
  const e = Hr(Yt(), Dr);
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
    return j = t, t;
  }
  return j;
}
function ja(e) {
  j = e, Br(Yt(), Dr, e);
}
let Ye = null;
function za(e) {
  j = e, !Ye && (Ye = setTimeout(() => {
    Ye = null, j && Br(Yt(), Dr, j);
  }, 1e3));
}
function He(e) {
  Ye && (clearTimeout(Ye), Ye = null), ja(e);
}
let Ii = 100, ki = 100;
function Xa(e, t) {
  Ii = Math.max(0, Math.min(100, e)), ki = Math.max(0, Math.min(100, t));
}
function yo(e) {
  return Math.random() * 100 < e;
}
function ut(e, t) {
  return !!e && t - e.lastActivity <= Ti && t - e.createdAt <= Ur;
}
function Ya(e) {
  var r;
  const t = Hr(Yt(), ho);
  if (!t || typeof t.id != "string") return !1;
  const n = {
    id: t.id,
    createdAt: t.createdAt ?? e,
    lastActivity: t.lastActivity ?? e,
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: !0
  };
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > Ur)
    return !1;
  nn(n), He({
    tabId: Fe(),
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
    (r = Yt()) == null || r.removeItem(ho);
  } catch {
  }
  return !0;
}
function Wa(e) {
  const t = yo(Ii), n = {
    id: Fe(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && yo(ki),
    started: !1
  };
  return nn(n), n;
}
const cr = /* @__PURE__ */ new Set();
function Ga(e) {
  return cr.add(e), () => cr.delete(e);
}
function Te() {
  let e = Dn();
  return e || (e = {
    tabId: Fe(),
    sessionId: "",
    viewCount: 0,
    errorCount: 0,
    actionCount: 0,
    replaySegmentSeq: 0,
    legacyReplay: !1,
    lastViewPath: "",
    lastViewSession: ""
  }, He(e)), e;
}
function Un(e) {
  const t = Te();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, He(t), n)
    for (const r of cr)
      try {
        r(n, e);
      } catch {
      }
}
let At = 0;
function go() {
  const e = Date.now();
  Ee = 0;
  const t = ee();
  ut(t, e) && (e - At >= Fr && (t.lastActivity = Math.max(t.lastActivity, e), nn(t), At = e), Un(t.id));
}
const Ka = 6e4;
function Ci() {
  const e = Date.now();
  let t = ee();
  ut(t, e) || (Ee = 0, t = ee()), ut(t, e) ? e - At >= Fr && (t.lastActivity = Math.max(t.lastActivity, e), nn(t), At = e) : (Ya(e) ? t = ee() : (t = Wa(e), Za(t)), At = e), t && Un(t.id);
}
const Ja = 100, Qa = 2e3;
function Za(e) {
  setTimeout(() => {
    var n;
    Ee = 0;
    const t = ee();
    t && t.id !== e.id && ut(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= Qa && ((n = Dn()) == null ? void 0 : n.sessionId) === e.id && Un(t.id);
  }, Ja);
}
function X() {
  var r;
  const e = Date.now(), t = ee();
  if (!ut(t, e)) return "";
  const n = (r = Dn()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (Un(t.id), t.id);
}
function Li(e) {
  Ee = 0;
  const t = ee(), n = t && t.id === e ? t : ze.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + Ti,
    n.createdAt + Ur
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function Mi() {
  return Te().tabId;
}
function ec() {
  return Te().legacyReplay;
}
function tc() {
  const e = Date.now(), t = ee();
  return !ut(t, e) || t.started ? !1 : (t.started = !0, nn(t), !0);
}
function nc() {
  if (!X()) return 0;
  const e = Te(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, He(e), t;
}
function Ri() {
  const e = ee();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function Oi() {
  const e = ee();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let It = null, kt = null, sn = null, Ct = null;
const xi = ["click", "keydown", "touchstart", "scroll"];
let J = null;
function rc() {
  if (typeof BroadcastChannel > "u") return;
  try {
    J = new BroadcastChannel("oodle_rum_tabs");
  } catch {
    J = null;
    return;
  }
  const e = Te().tabId, t = Date.now();
  J.onmessage = (n) => {
    const r = n.data, o = Te();
    !r || r.tabId !== o.tabId || (r.type === "hello" ? J == null || J.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = Fe(), o.replaySegmentSeq = 0, He(o)));
  }, J.postMessage({ type: "hello", tabId: e });
}
function oc() {
  if (typeof document > "u") return;
  Pi(), rc();
  let e = 0;
  It = () => {
    const t = Date.now();
    t - e < Fr || (e = t, Ci());
  };
  for (const t of xi)
    document.addEventListener(t, It, {
      capture: !0,
      passive: !0
    });
  Ct = (t) => {
    t.key === Nr && (Ee = 0);
  }, window.addEventListener("storage", Ct), kt = () => {
    document.visibilityState === "visible" ? go() : j && He(j);
  }, document.addEventListener("visibilitychange", kt), sn = setInterval(() => {
    document.visibilityState === "visible" && go();
  }, Ka);
}
function Pi() {
  if (!(typeof document > "u")) {
    if (It) {
      for (const e of xi)
        document.removeEventListener(e, It, {
          capture: !0
        });
      It = null;
    }
    kt && (document.removeEventListener("visibilitychange", kt), kt = null), sn && (clearInterval(sn), sn = null), J && (J.close(), J = null), Ct && (window.removeEventListener("storage", Ct), Ct = null);
  }
}
function Ni(e) {
  if (!X()) return;
  const t = Te();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, za(t);
}
function ic(e) {
  const t = X();
  if (!t) return "";
  const n = Te(), r = n.lastViewSession === t ? n.lastViewPath : "";
  return n.lastViewPath = e, n.lastViewSession = t, He(n), r;
}
function sc() {
  const e = j ?? Dn();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let z = null;
function ac(e) {
  z = e;
}
function Di() {
  return (z == null ? void 0 : z.id) ?? "";
}
function cc() {
  return (z == null ? void 0 : z.name) ?? "";
}
function uc() {
  return (z == null ? void 0 : z.email) ?? "";
}
function lc() {
  return z ? "identified" : "anonymous";
}
const fc = 5e5;
function _n(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > fc) return n;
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
function dc(e) {
  e && (Wt = { ...e, ...Wt });
}
function pc(e) {
  Wt = { ...Wt, ...e };
}
function mc() {
  return Wt;
}
const hc = 6e4, yc = "sdk_telemetry", Z = {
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
  Z[e] += t;
}
function Ui(e) {
  const t = Math.round(e);
  Z.replay_full_snapshots += 1, Z.replay_snapshot_ms_total += t, t > Z.replay_snapshot_ms_max && (Z.replay_snapshot_ms_max = t);
}
function gc() {
  for (const e in Z)
    if (Z[e] > 0)
      return !0;
  return !1;
}
function ur() {
  if (!gc()) return;
  const e = { ...Z };
  for (const t in Z)
    Z[t] = 0;
  Xr(yc, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Lt = null, Mt = null;
function _c() {
  Lt || (Lt = setInterval(
    ur,
    hc
  ), typeof document < "u" && (Mt = () => {
    document.visibilityState === "hidden" && ur();
  }, document.addEventListener(
    "visibilitychange",
    Mt
  )));
}
function vc() {
  Lt && (clearInterval(Lt), Lt = null), Mt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Mt
  ), Mt = null), ur();
}
var U = Uint8Array, N = Uint16Array, qr = Int32Array, Vr = new U([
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
]), $r = new U([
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
]), _o = new U([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Fi = function(e, t) {
  for (var n = new N(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new qr(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, Hi = Fi(Vr, 2), wc = Hi.b, lr = Hi.r;
wc[28] = 258, lr[258] = 28;
var Sc = Fi($r, 0), vo = Sc.r, fr = new N(32768);
for (var S = 0; S < 32768; ++S) {
  var me = (S & 43690) >> 1 | (S & 21845) << 1;
  me = (me & 52428) >> 2 | (me & 13107) << 2, me = (me & 61680) >> 4 | (me & 3855) << 4, fr[S] = ((me & 65280) >> 8 | (me & 255) << 8) >> 1;
}
var Rt = (function(e, t, n) {
  for (var r = e.length, o = 0, i = new N(t); o < r; ++o)
    e[o] && ++i[e[o] - 1];
  var s = new N(t);
  for (o = 1; o < t; ++o)
    s[o] = s[o - 1] + i[o - 1] << 1;
  var a;
  if (n) {
    a = new N(1 << t);
    var c = 15 - t;
    for (o = 0; o < r; ++o)
      if (e[o])
        for (var l = o << 4 | e[o], u = t - e[o], f = s[e[o] - 1]++ << u, d = f | (1 << u) - 1; f <= d; ++f)
          a[fr[f] >> c] = l;
  } else
    for (a = new N(r), o = 0; o < r; ++o)
      e[o] && (a[o] = fr[s[e[o] - 1]++] >> 15 - e[o]);
  return a;
}), Pe = new U(288);
for (var S = 0; S < 144; ++S)
  Pe[S] = 8;
for (var S = 144; S < 256; ++S)
  Pe[S] = 9;
for (var S = 256; S < 280; ++S)
  Pe[S] = 7;
for (var S = 280; S < 288; ++S)
  Pe[S] = 8;
var vn = new U(32);
for (var S = 0; S < 32; ++S)
  vn[S] = 5;
var Ec = /* @__PURE__ */ Rt(Pe, 9, 0), Tc = /* @__PURE__ */ Rt(vn, 5, 0), Bi = function(e) {
  return (e + 7) / 8 | 0;
}, qi = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new U(e.subarray(t, n));
}, re = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, gt = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, Yn = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: $i, l: 0 };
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
  var y = new N(d + 1), m = dr(n[u - 1], y, 0);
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
}, dr = function(e, t, n) {
  return e.s == -1 ? Math.max(dr(e.l, t, n + 1), dr(e.r, t, n + 1)) : t[e.s] = n;
}, wo = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new N(++t), r = 0, o = e[0], i = 1, s = function(c) {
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
}, _t = function(e, t) {
  for (var n = 0, r = 0; r < t.length; ++r)
    n += e[r] * t[r];
  return n;
}, Vi = function(e, t, n) {
  var r = n.length, o = Bi(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, So = function(e, t, n, r, o, i, s, a, c, l, u) {
  re(t, u++, n), ++o[256];
  for (var f = Yn(o, 15), d = f.t, y = f.l, m = Yn(i, 15), v = m.t, k = m.l, C = wo(d), I = C.c, b = C.n, E = wo(v), L = E.c, _ = E.n, w = new N(19), h = 0; h < I.length; ++h)
    ++w[I[h] & 31];
  for (var h = 0; h < L.length; ++h)
    ++w[L[h] & 31];
  for (var p = Yn(w, 7), T = p.t, ne = p.l, R = 19; R > 4 && !T[_o[R - 1]]; --R)
    ;
  var Be = l + 5 << 3, B = _t(o, Pe) + _t(i, vn) + s, q = _t(o, d) + _t(i, v) + s + 14 + 3 * R + _t(w, T) + 2 * w[16] + 3 * w[17] + 7 * w[18];
  if (c >= 0 && Be <= B && Be <= q)
    return Vi(t, u, e.subarray(c, c + l));
  var Y, M, V, pe;
  if (re(t, u, 1 + (q < B)), u += 2, q < B) {
    Y = Rt(d, y, 0), M = d, V = Rt(v, k, 0), pe = v;
    var Vn = Rt(T, ne, 0);
    re(t, u, b - 257), re(t, u + 5, _ - 1), re(t, u + 10, R - 4), u += 14;
    for (var h = 0; h < R; ++h)
      re(t, u + 3 * h, T[_o[h]]);
    u += 3 * R;
    for (var W = [I, L], yt = 0; yt < 2; ++yt)
      for (var qe = W[yt], h = 0; h < qe.length; ++h) {
        var G = qe[h] & 31;
        re(t, u, Vn[G]), u += T[G], G > 15 && (re(t, u, qe[h] >> 5 & 127), u += qe[h] >> 12);
      }
  } else
    Y = Ec, M = Pe, V = Tc, pe = vn;
  for (var h = 0; h < a; ++h) {
    var O = r[h];
    if (O > 255) {
      var G = O >> 18 & 31;
      gt(t, u, Y[G + 257]), u += M[G + 257], G > 7 && (re(t, u, O >> 23 & 31), u += Vr[G]);
      var Ve = O & 31;
      gt(t, u, V[Ve]), u += pe[Ve], Ve > 3 && (gt(t, u, O >> 5 & 8191), u += $r[Ve]);
    } else
      gt(t, u, Y[O]), u += M[O];
  }
  return gt(t, u, Y[256]), u + M[256];
}, bc = /* @__PURE__ */ new qr([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), $i = /* @__PURE__ */ new U(0), Ac = function(e, t, n, r, o, i) {
  var s = i.z || e.length, a = new U(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), c = a.subarray(r, a.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var f = bc[t - 1], d = f >> 13, y = f & 8191, m = (1 << n) - 1, v = i.p || new N(32768), k = i.h || new N(m + 1), C = Math.ceil(n / 3), I = 2 * C, b = function(zn) {
      return (e[zn] ^ e[zn + 1] << C ^ e[zn + 2] << I) & m;
    }, E = new qr(25e3), L = new N(288), _ = new N(32), w = 0, h = 0, p = i.i || 0, T = 0, ne = i.w || 0, R = 0; p + 2 < s; ++p) {
      var Be = b(p), B = p & 32767, q = k[Be];
      if (v[B] = q, k[Be] = B, ne <= p) {
        var Y = s - p;
        if ((w > 7e3 || T > 24576) && (Y > 423 || !l)) {
          u = So(e, c, 0, E, L, _, h, T, R, p - R, u), T = w = h = 0, R = p;
          for (var M = 0; M < 286; ++M)
            L[M] = 0;
          for (var M = 0; M < 30; ++M)
            _[M] = 0;
        }
        var V = 2, pe = 0, Vn = y, W = B - q & 32767;
        if (Y > 2 && Be == b(p - W))
          for (var yt = Math.min(d, Y) - 1, qe = Math.min(32767, p), G = Math.min(258, Y); W <= qe && --Vn && B != q; ) {
            if (e[p + V] == e[p + V - W]) {
              for (var O = 0; O < G && e[p + O] == e[p + O - W]; ++O)
                ;
              if (O > V) {
                if (V = O, pe = W, O > yt)
                  break;
                for (var Ve = Math.min(W, O - 2), so = 0, M = 0; M < Ve; ++M) {
                  var $n = p - W + M & 32767, da = v[$n], ao = $n - da & 32767;
                  ao > so && (so = ao, q = $n);
                }
              }
            }
            B = q, q = v[B], W += B - q & 32767;
          }
        if (pe) {
          E[T++] = 268435456 | lr[V] << 18 | vo[pe];
          var co = lr[V] & 31, uo = vo[pe] & 31;
          h += Vr[co] + $r[uo], ++L[257 + co], ++_[uo], ne = p + V, ++w;
        } else
          E[T++] = e[p], ++L[e[p]];
      }
    }
    for (p = Math.max(p, ne); p < s; ++p)
      E[T++] = e[p], ++L[e[p]];
    u = So(e, c, l, E, L, _, h, T, R, p - R, u), l || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = v, i.i = p, i.w = ne);
  } else {
    for (var p = i.w || 0; p < s + l; p += 65535) {
      var jn = p + 65535;
      jn >= s && (c[u / 8 | 0] = l, jn = s), u = Vi(c, u + 1, e.subarray(p, jn));
    }
    i.i = s;
  }
  return qi(a, 0, r + Bi(u) + o);
}, Ic = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), kc = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = Ic[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, Cc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new U(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return Ac(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, pr = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Lc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && pr(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, Mc = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function Rc(e, t) {
  t || (t = {});
  var n = kc(), r = e.length;
  n.p(e);
  var o = Cc(e, t, Mc(t), 8), i = o.length;
  return Lc(o, t), pr(o, i - 8, n.d()), pr(o, i - 4, r), o;
}
var Eo = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), Oc = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), xc = 0;
try {
  Oc.decode($i, { stream: !0 }), xc = 1;
} catch {
}
function Pc(e, t) {
  var n;
  if (Eo)
    return Eo.encode(e);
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
  return qi(o, 0, i);
}
function an(e) {
  try {
    return Rc(Pc(e));
  } catch {
    return null;
  }
}
const Nc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function Dc(e) {
  if (!Nc)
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
const Uc = "0.11.0", To = 5e3, ji = 50, zi = 5e5, bo = 256e3, se = "replay", Xi = 8e4, Yi = 32, Fc = 2e7, Hc = 5, Bc = 1e3, qc = 6e4, Vc = 500, Wi = 63e3;
let Gt = 0;
function Gi() {
  return Wi - Gt;
}
function jr(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
function Ot(e) {
  return `${e}${e.includes("?") ? "&" : "?"}sent_at=${Date.now()}`;
}
async function Ki(e, t, n, r) {
  const o = r < Gi();
  o && (Gt += r);
  try {
    return await fetch(Ot(e), {
      method: "POST",
      headers: t,
      body: n,
      keepalive: o,
      credentials: "omit"
    });
  } finally {
    o && (Gt -= r);
  }
}
let We = 0, Ge = 0, he = [], xt = 0, Wn = null;
const wn = /* @__PURE__ */ new Map();
let Ke = null, Je = null, mr = null;
const hr = /* @__PURE__ */ new Set();
function $c(e) {
  return hr.add(e), () => hr.delete(e);
}
let Pt = !1;
function jc() {
  try {
    return x().flushIntervalMs ?? To;
  } catch {
    return To;
  }
}
function Ji(e) {
  let t = wn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, wn.set(e, t)), t;
}
function Qi(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (P("compression_failures"), { body: t, encoding: "" });
}
async function Zi(e) {
  return Qi(await Dc(e), e);
}
function zc(e) {
  return Qi(an(e), e);
}
const Xc = 64e3;
function yr(e, t, n) {
  if (e === se)
    return {
      bytes: n ?? _n(
        t,
        Xc
      ),
      oversized: !1
    };
  const r = _n(
    t,
    bo + 1
  );
  return {
    bytes: r,
    oversized: r > bo
  };
}
let gr = null;
function Yc(e) {
  gr = e;
}
function Fn(e) {
  P("transport_drops"), e === se && gr && gr();
}
const Wc = "/v1/rum/ingest";
function cn(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: Uc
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
function Gc(e, t, n) {
  const r = [
    ...n.filter(
      (i) => i.type !== se
    ),
    ...n.filter(
      (i) => i.type === se
    )
  ], o = { room: Gi() };
  for (const i of r)
    _r(e, t, i, o);
}
function _r(e, t, n, r) {
  const o = cn([n]);
  if (o.length < r.room && Kc(e, o)) {
    r.room -= o.length;
    return;
  }
  const { body: i, encoding: s } = zc(o), a = { ...t };
  s ? a["Content-Encoding"] = s : delete a["Content-Encoding"];
  const c = jr(i, o);
  if (c < r.room) {
    r.room -= c, Gt += c, fetch(Ot(e), {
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
        fetch(Ot(e), {
          method: "POST",
          headers: a,
          body: i,
          credentials: "omit"
        })
      )
    ).catch(() => {
      P("exit_send_failures");
    }).finally(() => {
      Gt -= c;
    });
    return;
  }
  if (n.items.length > 1) {
    const l = Math.ceil(
      n.items.length / 2
    );
    _r(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, l)
      },
      r
    ), _r(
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
  fetch(Ot(e), {
    method: "POST",
    headers: a,
    body: i,
    credentials: "omit"
  }).catch(() => {
    P("exit_send_failures");
  });
}
function Kc(e, t) {
  if (typeof navigator > "u" || !navigator.sendBeacon)
    return !1;
  const n = Ot(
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
function Gn(e, t, n, r) {
  const o = n.length;
  if (xt + o > Fc) {
    P("retry_drops"), r && Fn(r);
    return;
  }
  const i = { ...t };
  delete i["Content-Encoding"], he.push({
    url: e,
    headers: i,
    body: n,
    bytes: o,
    attempts: 0,
    batchKey: r
  }), xt += o, es();
}
function es() {
  if (Wn || he.length === 0)
    return;
  const e = he[0], t = Math.min(
    Bc * Math.pow(2, e.attempts),
    qc
  );
  Wn = setTimeout(() => {
    Wn = null, ts();
  }, t);
}
async function ts() {
  for (; he.length > 0 && We < Xi && Ge < Yi; ) {
    const e = he.shift();
    if (xt -= e.bytes, e.attempts++, e.attempts > Hc) {
      P("retry_drops"), e.batchKey && Fn(e.batchKey);
      continue;
    }
    const t = e.bytes;
    We += t, Ge++;
    try {
      const { body: n, encoding: r } = await Zi(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await Ki(
        e.url,
        o,
        n,
        jr(n, e.body)
      );
      if (rs(i), i.status === 429 || i.status >= 500) {
        he.unshift(e), xt += e.bytes;
        break;
      }
    } catch {
      he.unshift(e), xt += e.bytes;
      break;
    } finally {
      We -= t, Ge--;
    }
  }
  he.length > 0 && es();
}
function Jc() {
  Ke && (clearTimeout(Ke), Ke = null), Je && (clearTimeout(Je), Je = null);
}
function zr() {
  const e = jc();
  Ke && clearTimeout(Ke), Ke = setTimeout(
    () => de(),
    e
  ), Je || (Je = setTimeout(
    () => {
      Je = null, de();
    },
    e + Vc
  ));
}
function Xr(e, t, n) {
  const { bytes: r, oversized: o } = yr(
    e,
    t,
    n
  );
  if (o) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${r} bytes)`
    ), Fn(e);
    return;
  }
  const i = Ji(e);
  if (i.items.push(t), i.bytesEstimate += r, !Pt && (i.items.length >= ji || i.bytesEstimate >= zi)) {
    de();
    return;
  }
  zr();
}
function Qc(e, t, n, r) {
  const { bytes: o, oversized: i } = yr(
    e,
    n
  );
  if (i) {
    Fn(e);
    return;
  }
  const s = Ji(e), a = s.upsertMap.get(t);
  if (a !== void 0) {
    const c = yr(
      e,
      s.items[a]
    ).bytes;
    s.items[a] = r ? r(s.items[a], n) : n, s.bytesEstimate += o - c;
  } else {
    const c = s.items.length;
    s.items.push(n), s.upsertMap.set(t, c), s.bytesEstimate += o;
  }
  if (!Pt && (s.items.length >= ji || s.bytesEstimate >= zi)) {
    de();
    return;
  }
  zr();
}
function ns(e) {
  mr = e;
}
const Ao = ["events", "replay"];
function de(e = !1) {
  const t = x();
  if (e && mr && !Pt) {
    Pt = !0;
    try {
      mr();
    } catch {
    } finally {
      Pt = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    zr();
    return;
  }
  Jc();
  const n = mc(), r = [], o = Array.from(
    wn.keys()
  ).sort((u, f) => {
    const d = Ao.indexOf(u), y = Ao.indexOf(f), m = d >= 0 ? d : 999, v = y >= 0 ? y : 999;
    return m - v;
  });
  let i = 0;
  for (const u of o) {
    const f = wn.get(u);
    if (!f || f.items.length === 0) continue;
    u === se && (i = f.bytesEstimate);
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
  const s = `${t.endpoint}${Wc}`, a = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    Gc(s, a, r);
    return;
  }
  const c = r.filter(
    (u) => u.type === se
  ), l = r.filter(
    (u) => u.type !== se
  );
  if (c.length > 0 && l.length > 0 && i >= Wi) {
    Kn(s, a, cn(l)), Kn(
      s,
      a,
      cn(c),
      se
    );
    return;
  }
  Kn(
    s,
    a,
    cn(r),
    c.length > 0 ? se : void 0
  );
}
async function Kn(e, t, n, r) {
  const o = n.length;
  if (We >= Xi || Ge >= Yi) {
    Gn(e, t, n, r);
    return;
  }
  We += o, Ge++;
  try {
    const { body: i, encoding: s } = await Zi(n), a = { ...t };
    s && (a["Content-Encoding"] = s);
    const c = await Ki(
      e,
      a,
      i,
      jr(i, n)
    );
    rs(c), (c.status === 429 || c.status >= 500) && Gn(e, t, n, r);
  } catch {
    P("send_failures"), Gn(e, t, n, r);
  } finally {
    We -= o, Ge--, ts();
  }
}
const vr = /* @__PURE__ */ new Map();
function rs(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && vr.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function Hn(e) {
  const t = vr.get(e);
  return t ? Date.now() >= t ? (vr.delete(e), !1) : !0 : !1;
}
let Nt = null, Dt = null, Ut = null, wr = null;
function Zc(e) {
  wr = e;
}
const os = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function Io() {
  typeof document > "u" || (Nt = () => {
    document.visibilityState === "hidden" && de(!0);
  }, Dt = () => {
    for (const e of hr)
      try {
        e();
      } catch {
      }
    de(!0);
  }, Ut = (e) => {
    e.persisted && wr && wr();
  }, document.addEventListener(
    "visibilitychange",
    Nt
  ), window.addEventListener(
    os,
    Dt
  ), window.addEventListener(
    "pageshow",
    Ut
  ));
}
function eu() {
  Nt && (document.removeEventListener(
    "visibilitychange",
    Nt
  ), Nt = null), Dt && (window.removeEventListener(
    os,
    Dt
  ), Dt = null), Ut && (window.removeEventListener(
    "pageshow",
    Ut
  ), Ut = null);
}
const Sn = /* @__PURE__ */ new Map();
function tu(e, t) {
  Sn.set(e, t);
}
function nu() {
  return Sn.size === 0 ? {} : Object.fromEntries(Sn);
}
function ru() {
  Sn.clear();
}
const ou = 100, iu = 1e4, Re = /* @__PURE__ */ new Set();
let is = 0, Qe = null;
function Yr(e) {
  for (const t of Re)
    try {
      t(e);
    } catch {
    }
}
const su = { kind: "dom" }, au = () => Yr(su);
function ss() {
  Qe || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Qe = new MutationObserver(au), Qe.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function Sr() {
  Re.size > 0 || !Qe || (Qe.disconnect(), Qe = null);
}
function as() {
  const e = is++;
  return Yr({ kind: "start", index: e }), e;
}
function cs(e) {
  Yr({ kind: "end", index: e });
}
function cu(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Re.add(t), ss(), () => {
    Re.delete(t), Sr();
  };
}
function us(e, t, n = iu) {
  let r = null;
  const o = is;
  let i = 0, s = null, a = null, c = !1;
  const l = (d) => {
    c || (c = !0, s && clearTimeout(s), a && clearTimeout(a), Re.delete(f), Sr(), t(d));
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
    }, ou);
  };
  function f(d) {
    if (d.kind !== "dom") {
      if (d.index < o) return;
      i = Math.max(0, i + (d.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Re.add(f), ss(), u(), Number.isFinite(n) && (a = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    c = !0, s && clearTimeout(s), a && clearTimeout(a), Re.delete(f), Sr();
  };
}
var ye, Ft, ls, En, fs = -1, rn = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (fs = t.timeStamp, e(t));
  }), !0);
}, Wr = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, Bn = function() {
  var e = Wr();
  return e && e.activationStart || 0;
}, be = function(e, t) {
  var n = Wr(), r = "navigate";
  return fs >= 0 ? r = "back-forward-cache" : n && (document.prerendering || Bn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, Gr = function(e, t, n) {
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
}, Ae = function(e, t, n, r) {
  var o, i;
  return function(s) {
    t.value >= 0 && (s || r) && ((i = t.value - (o || 0)) || o === void 0) && (o = t.value, t.delta = i, t.rating = (function(a, c) {
      return a > c[1] ? "poor" : a > c[0] ? "needs-improvement" : "good";
    })(t.value, n), e(t));
  };
}, ds = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, Kr = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, Jr = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, Xe = -1, ko = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, Tn = function(e) {
  document.visibilityState === "hidden" && Xe > -1 && (Xe = e.type === "visibilitychange" ? e.timeStamp : 0, uu());
}, Co = function() {
  addEventListener("visibilitychange", Tn, !0), addEventListener("prerenderingchange", Tn, !0);
}, uu = function() {
  removeEventListener("visibilitychange", Tn, !0), removeEventListener("prerenderingchange", Tn, !0);
}, Qr = function() {
  return Xe < 0 && (Xe = ko(), Co(), rn((function() {
    setTimeout((function() {
      Xe = ko(), Co();
    }), 0);
  }))), { get firstHiddenTime() {
    return Xe;
  } };
}, qn = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, Lo = [1800, 3e3], lu = function(e, t) {
  t = t || {}, qn((function() {
    var n, r = Qr(), o = be("FCP"), i = Gr("paint", (function(s) {
      s.forEach((function(a) {
        a.name === "first-contentful-paint" && (i.disconnect(), a.startTime < r.firstHiddenTime && (o.value = Math.max(a.startTime - Bn(), 0), o.entries.push(a), n(!0)));
      }));
    }));
    i && (n = Ae(e, o, Lo, t.reportAllChanges), rn((function(s) {
      o = be("FCP"), n = Ae(e, o, Lo, t.reportAllChanges), ds((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, fu = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = Jr(e), document.visibilityState === "hidden" ? e() : (n = t(e), Kr(e)), n;
}, Mo = [2500, 4e3], Jn = {}, du = function(e, t) {
  t = t || {}, qn((function() {
    var n, r = Qr(), o = be("LCP"), i = function(c) {
      t.reportAllChanges || (c = c.slice(-1)), c.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - Bn(), 0), o.entries = [l], n());
      }));
    }, s = Gr("largest-contentful-paint", i);
    if (s) {
      n = Ae(e, o, Mo, t.reportAllChanges);
      var a = Jr((function() {
        Jn[o.id] || (i(s.takeRecords()), s.disconnect(), Jn[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(c) {
        addEventListener(c, (function() {
          return fu(a);
        }), { once: !0, capture: !0 });
      })), Kr(a), rn((function(c) {
        o = be("LCP"), n = Ae(e, o, Mo, t.reportAllChanges), ds((function() {
          o.value = performance.now() - c.timeStamp, Jn[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, Ro = [800, 1800], pu = function e(t) {
  document.prerendering ? qn((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, mu = function(e, t) {
  t = t || {};
  var n = be("TTFB"), r = Ae(e, n, Ro, t.reportAllChanges);
  pu((function() {
    var o = Wr();
    o && (n.value = Math.max(o.responseStart - Bn(), 0), n.entries = [o], r(!0), rn((function() {
      n = be("TTFB", 0), (r = Ae(e, n, Ro, t.reportAllChanges))(!0);
    })));
  }));
}, Tt = { passive: !0, capture: !0 }, hu = /* @__PURE__ */ new Date(), Oo = function(e, t) {
  ye || (ye = t, Ft = e, ls = /* @__PURE__ */ new Date(), ms(removeEventListener), ps());
}, ps = function() {
  if (Ft >= 0 && Ft < ls - hu) {
    var e = { entryType: "first-input", name: ye.type, target: ye.target, cancelable: ye.cancelable, startTime: ye.timeStamp, processingStart: ye.timeStamp + Ft };
    En.forEach((function(t) {
      t(e);
    })), En = [];
  }
}, yu = function(e) {
  if (e.cancelable) {
    var t = (e.timeStamp > 1e12 ? /* @__PURE__ */ new Date() : performance.now()) - e.timeStamp;
    e.type == "pointerdown" ? (function(n, r) {
      var o = function() {
        Oo(n, r), s();
      }, i = function() {
        s();
      }, s = function() {
        removeEventListener("pointerup", o, Tt), removeEventListener("pointercancel", i, Tt);
      };
      addEventListener("pointerup", o, Tt), addEventListener("pointercancel", i, Tt);
    })(t, e) : Oo(t, e);
  }
}, ms = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, yu, Tt);
  }));
}, xo = [100, 300], gu = function(e, t) {
  t = t || {}, qn((function() {
    var n, r = Qr(), o = be("FID"), i = function(c) {
      c.startTime < r.firstHiddenTime && (o.value = c.processingStart - c.startTime, o.entries.push(c), n(!0));
    }, s = function(c) {
      c.forEach(i);
    }, a = Gr("first-input", s);
    n = Ae(e, o, xo, t.reportAllChanges), a && (Kr(Jr((function() {
      s(a.takeRecords()), a.disconnect();
    }))), rn((function() {
      var c;
      o = be("FID"), n = Ae(e, o, xo, t.reportAllChanges), En = [], Ft = -1, ye = null, ms(addEventListener), c = i, En.push(c), ps();
    })));
  }));
};
const _u = 3e3;
let Kt = null, hs = (e) => e.href, g = null, ue = null, bn = [];
function An() {
  return typeof performance < "u" ? performance.now() : 0;
}
function vu() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Ht(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function ys(e, t, n) {
  const r = X(), o = _e(window.location.pathname);
  return {
    id: Fe(),
    sessionId: r,
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: hs(window.location),
    urlPath: o,
    // Every view of the tab starts here, the first of a page load too.
    previousPath: r ? ic(o) : "",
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
function wu(e) {
  const t = Array.from(e.interactions.values()).sort((r, o) => o - r);
  if (t.length === 0) return 0;
  const n = Math.min(t.length - 1, Math.floor(t.length / 50));
  return t[n];
}
function Su(e) {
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
    inp_ms: wu(e),
    cls: Math.round(e.cls.value * 1e4) / 1e4,
    dns_ms: n.dns_ms ?? 0,
    connect_ms: n.connect_ms ?? 0,
    tls_ms: n.tls_ms ?? 0,
    download_ms: n.download_ms ?? 0,
    dom_interactive_ms: n.dom_interactive_ms ?? 0,
    dom_complete_ms: n.dom_complete_ms ?? 0
  };
}
function Eu(e, t) {
  const n = e.hiddenSince, r = n !== void 0 && n < t ? n : t;
  return Math.max(e.startEpoch, r);
}
function ht(e) {
  if (!Kt || !e.sessionId || e.closed) return;
  const t = Li(e.sessionId);
  t !== null && (e.endEpoch = Math.min(e.endEpoch ?? 1 / 0, Eu(e, t)), e.active = !1, e.closed = !0, e.cancelIdle && (e.cancelIdle(), e.cancelIdle = null), g === e && (g = null)), e.seq++, Kt(Su(e), e.sessionId);
}
function Er() {
  ue && (clearTimeout(ue), ue = null), g && ht(g);
}
function Jt() {
  ue || !g || (ue = setTimeout(() => {
    ue = null, g && ht(g);
  }, _u));
}
const Tu = 5 * 6e4, Bt = /* @__PURE__ */ new Map();
function bu(e) {
  const t = Date.now();
  for (const [n, r] of Bt) r.until <= t && Bt.delete(n);
  Bt.set(e.id, { v: e, until: t + Tu });
}
function In() {
  const e = g;
  e && (bu(e), e.cancelIdle && e.cancelIdle(), ue && (clearTimeout(ue), ue = null), e.active = !1, e.endEpoch = Date.now(), ht(e), g = null);
}
function gs(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = us(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, g !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), Er());
    },
    1 / 0
  );
}
function kn(e, t, n) {
  In();
  const r = ys(e, t, n);
  r.sessionId && (g = r, ht(r), gs(r));
}
function _s() {
  return (g == null ? void 0 : g.id) ?? "";
}
function Au() {
  return (g == null ? void 0 : g.url) ?? "";
}
function Iu() {
  return (g == null ? void 0 : g.urlPath) ?? "";
}
function ku(e) {
  const t = typeof e.view_id == "string" ? e.view_id : "";
  let n = g, r = !1;
  if (t && (n == null ? void 0 : n.id) !== t) {
    const o = Bt.get(t);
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
    r ? ht(n) : Jt();
  }
}
function Cu(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function Qn(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), bn.push(() => r.disconnect());
    } catch {
    }
}
function Lu(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function Mu() {
  Qn("layout-shift", (t) => {
    const n = g;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (Lu(n, o.value, o.startTime), r = !0);
    r && Jt();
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
    r && Jt();
  };
  Qn("event", e, { durationThreshold: 40 }), Qn("first-input", e);
}
function Ru(e) {
  const t = (o, i) => {
    g !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, g === e && Jt());
  };
  try {
    du((o) => t("lcp", o.value)), lu((o) => t("fcp", o.value)), mu((o) => t("ttfb", o.value)), gu((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    Cu(e) ? g === e && Jt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Ze = "", un = !1;
function je() {
  const e = Ht(window.location);
  e !== Ze && (Ze = e, kn("route_change", Date.now(), An()));
}
function Ou(e, t) {
  if (typeof window > "u") return;
  vs(), un = !1, Kt = e, hs = t, Ze = Ht(window.location);
  const n = vu(), r = ys("initial_load", n, 0);
  r.sessionId && (g = r, ht(r), gs(r), Ru(r)), Mu();
  const o = history.pushState, i = history.replaceState;
  history.pushState = function(...u) {
    o.apply(this, u), je();
  }, history.replaceState = function(...u) {
    i.apply(this, u), je();
  }, window.addEventListener("popstate", je), window.addEventListener("hashchange", je);
  const s = () => {
    const u = g;
    if (document.visibilityState === "hidden") {
      if (u) {
        const f = Date.now();
        u.hiddenAt === void 0 && (u.hiddenAt = f), u.hiddenSince === void 0 && (u.hiddenSince = f);
      }
      Er();
      return;
    }
    !u || u.hiddenSince === void 0 || (Li(u.sessionId) !== null && Er(), u.hiddenSince = void 0);
  };
  document.addEventListener("visibilitychange", s);
  const a = () => {
    In(), un = !0;
  };
  window.addEventListener("pagehide", a);
  const c = (u) => {
    u.persisted && (un = !1, Ze = Ht(window.location), kn("bf_cache", Date.now(), An()));
  };
  window.addEventListener("pageshow", c);
  const l = Ga((u) => {
    g && g.sessionId === u && In(), Ze = Ht(window.location), kn("route_change", Date.now(), An());
  });
  bn.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", je), window.removeEventListener("hashchange", je), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", a), window.removeEventListener("pageshow", c), l();
  });
}
function xu() {
  g || un || !Kt || typeof window > "u" || (Ze = Ht(window.location), kn("route_change", Date.now(), An()));
}
function vs() {
  In(), Bt.clear();
  for (const e of bn) e();
  bn = [], Kt = null, g = null;
}
const Pu = 3, Nu = 1e3;
let Cn = null, Q = null;
const le = [], Zr = [];
let ln = null;
function Du() {
  for (let e = le.length - 1; e >= 0; e--)
    if (!le[e].done) return le[e].id;
  return "";
}
function Uu(e) {
  for (const t of le)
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
function ws(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function Fu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : ws(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Po(e, t, n = 1, r = !1) {
  if (!Cn) return;
  const o = Fu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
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
  Cn(s);
}
function Ln() {
  const e = Q;
  if (Q = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= Pu && !o) {
      const i = e.clicks[0], s = e.clicks.some(ws);
      for (const a of e.clicks.slice(1))
        i.errorCount += a.errorCount, i.resourceCount += a.resourceCount, i.longTaskCount += a.longTaskCount, i.hadActivity = i.hadActivity || a.hadActivity;
      Po(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Po(i, !1);
    for (const i of e.clicks) {
      const s = le.indexOf(i);
      s >= 0 && le.splice(s, 1);
    }
  };
  if (t()) {
    n();
    return;
  }
  const r = { flush: n, poll: null };
  qt.add(r), r.poll = setInterval(() => {
    t() && (clearInterval(r.poll), qt.delete(r), n());
  }, 50), Zr.push(() => {
    clearInterval(r.poll), qt.delete(r);
  });
}
const qt = /* @__PURE__ */ new Set();
function Hu() {
  const e = Date.now();
  for (const t of le)
    t.done || (t.hadActivity = !0, t.userInput = eo >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  Q && Ln();
  for (const t of [...qt])
    t.poll && clearInterval(t.poll), qt.delete(t), t.flush();
}
function Bu(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function qu() {
  var e;
  try {
    const t = (e = window.getSelection) == null ? void 0 : e.call(window);
    return !!t && !t.isCollapsed && t.toString().length > 0;
  } catch {
    return !1;
  }
}
const Vu = (
  // Text fields take the caret without changing the page; checkboxes,
  // radios and buttons must change something, so they stay candidates.
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]),textarea,select,[contenteditable],[contenteditable] *,canvas,a[href],a[href] *'
), $u = 10;
function Ce(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function vt(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function ju(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!gn(i)) return Ce(Vt(i));
  }
  if (e.tagName === "INPUT") {
    const i = vt(e, "type");
    if (i === "button" || i === "submit" || i === "reset")
      return Ce(e.value ?? "");
  }
  const n = vt(e, "role");
  if (["BUTTON", "LABEL", "A"].includes(e.tagName) || n === "button" || n === "link") {
    const i = Ce(Vt(e));
    if (i) return i;
  }
  const r = vt(e, "aria-label");
  if (r) return Ce(r);
  const o = vt(e, "aria-labelledby");
  if (o) {
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !gn(s)).map((s) => Vt(s)).join(" ");
    if (i.trim()) return Ce(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = vt(e, i);
    if (s) return Ce(s);
  }
  return "";
}
function zu(e) {
  for (const t of [ju, (n) => Ce(Vt(n))]) {
    let n = e;
    for (let r = 0; n && r <= $u && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = gn(n) ? "" : t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const Xu = Ei + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", Yu = /* @__PURE__ */ new Set([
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
function Vt(e, t = 200) {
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
          c = a.matches(Xu);
        } catch {
          c = !0;
        }
        if (c) {
          o();
          continue;
        }
        const l = Yu.has(a.tagName);
        if (l && o(), !i(a)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let eo = 0, Mn = !1, fn = null, dn = null;
function Rn() {
  fn && fn(), fn = null, dn && clearTimeout(dn), dn = null;
}
function No() {
  Rn(), Mn = !1, fn = cu(() => {
    Mn = !0;
  }), dn = setTimeout(Rn, 1e3);
}
let wt = null;
function Wu(e) {
  const t = e.target;
  if (!t || typeof t.tagName != "string") return;
  if (wt && t === wt) {
    wt = null;
    return;
  }
  const n = typeof t.closest == "function" ? t.closest("label") : null;
  if (n) {
    const m = n.control ?? (n.htmlFor ? document.getElementById(n.htmlFor) : null);
    m && m !== t && (wt = m, setTimeout(() => {
      wt = null;
    }, 0));
  }
  const r = Mn;
  Mn = !1, Rn();
  const o = Zu(t), i = Ku(t), s = i === null && gn(t), a = i === null && !s ? zu(t) : null, c = (a == null ? void 0 : a.el) ?? t, l = c.tagName.toLowerCase(), u = i ?? (a ? Vt(c).slice(0, 200) : ""), f = i !== null ? `${l}[${i}]` : a ? `${l}[${a.name}]` : Qu(t, l), d = {
    id: Fe(),
    startMs: Date.now(),
    viewId: _s(),
    viewUrl: Au(),
    viewPath: Iu(),
    target: f,
    selector: o,
    text: u,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !Ju(Bu(t), Vu),
    selected: qu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  le.push(d), Zr.push(
    us(d.startMs, (m) => {
      d.hadActivity = m.hadActivity || r, d.userInput = eo >= d.startMs, d.loadingTimeMs = m.endMs !== null && !m.timedOut ? Math.max(0, m.endMs - d.startMs) : 0, d.done = !0;
    })
  ), Q && Q.selector === o ? Q.clicks.push(d) : (Ln(), Q = { selector: o, clicks: [d], timer: null });
  const y = Q;
  y.timer && clearTimeout(y.timer), y.timer = setTimeout(() => {
    Q === y && Ln();
  }, Nu);
}
function Gu(e) {
  if (typeof document > "u") return;
  Ss(), Cn = e;
  const t = (o) => Wu(o), n = () => {
    eo = Date.now();
  }, r = $c(Hu);
  document.addEventListener("pointerdown", No, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), ln = () => {
    r(), Rn(), document.removeEventListener("pointerdown", No, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function Ss() {
  Q && Ln();
  for (const e of Zr.splice(0)) e();
  le.splice(0), ln && ln(), ln = null, Cn = null;
}
const Do = ["data-oodle-action-name", "data-dd-action-name"];
function Ku(e) {
  try {
    const t = Do.map((o) => `[${o}]`).join(","), n = typeof e.closest == "function" ? e.closest(t) : null, r = Do.map((o) => {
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
function Ju(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function Qu(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function Zu(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const et = "[REDACTED]", el = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, tl = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function Es(e, t, n) {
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
function Ts(e) {
  return Es(
    el,
    (t) => t.toLowerCase(),
    e
  );
}
function bs(e) {
  return Es(
    tl,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function nl(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const rl = /\b\d(?:[ -]?\d){12,18}\b/g;
function ol(e) {
  return e.replace(rl, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && nl(n) ? et : t;
  });
}
function Tr(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const a = Tr(s, t, n + 1);
      return a === void 0 ? s : (r = !0, a);
    });
    return r ? i : void 0;
  }
  const o = /* @__PURE__ */ Object.create(null);
  for (const [i, s] of Object.entries(e)) {
    if (t(i) && s !== null && s !== "") {
      o[i] = et, r = !0;
      continue;
    }
    const a = Tr(s, t, n + 1);
    a === void 0 ? o[i] = s : (o[i] = a, r = !0);
  }
  return r ? o : void 0;
}
const Zn = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, il = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function sl(e, t) {
  let n = "", r = 0;
  Zn.lastIndex = 0;
  let o;
  for (; (o = Zn.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${et}"`;
    const a = il.exec(s);
    if (!a)
      return s[0] === '"' ? n + e.slice(r, i) + `"${et}"` : n + e.slice(r);
    a[1] === '""' || a[1] === "null" || (n += e.slice(r, i) + `"${et}"`, r = i + a[1].length, Zn.lastIndex = r);
  }
  return n + e.slice(r);
}
function al(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function cl(e, t) {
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
      const s = Tr(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = sl(e, t);
  } else if (al(n))
    try {
      const o = new URLSearchParams(e);
      let i = !1;
      if (o.forEach((s, a) => {
        t(a) && s && (i = !0);
      }), i) {
        const s = new URLSearchParams();
        o.forEach((a, c) => {
          s.append(c, t(c) && a ? et : a);
        }), r = s.toString();
      }
    } catch {
    }
  return ol(r);
}
const ul = 50, Uo = 200, Fo = /* @__PURE__ */ new Map();
function ll(e) {
  let t = Fo.get(e);
  return t || (t = {
    tokens: Uo,
    lastRefill: Date.now(),
    rate: ul,
    burst: Uo
  }, Fo.set(e, t)), t;
}
function fl(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function dl(e) {
  const t = ll(e);
  return fl(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let br = null;
function As(e) {
  br = e;
}
function pl() {
  if (br)
    try {
      br();
    } catch {
    }
}
let Ar = null, Ir = null;
function ld(e, t) {
  Ar = e, Ir = t;
}
const ml = "00000000000000000000000000000000";
function Is() {
  if (!Ar || !Ir) return null;
  try {
    const e = Ar.getSpan(
      Ir.active()
    );
    if (!e) return null;
    const t = e.spanContext();
    return !t.traceId || t.traceId === ml ? null : {
      traceId: t.traceId,
      spanId: t.spanId
    };
  } catch {
    return null;
  }
}
const hl = {
  // The pass masks. This is a second guard for passwords.
  maskInputOptions: { password: !0 },
  blockSelector: ha
}, yl = 2, gl = 3, _l = 0, vl = 5, wl = 2, Sl = 3, $t = "***", ks = "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==", Cs = /* @__PURE__ */ new Set([
  "INPUT",
  "OUTPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
  "DATALIST",
  "OPTGROUP"
]), El = /* @__PURE__ */ new Set([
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
]), Tl = (e) => e.replace(/\S/g, "x");
function Ls(e) {
  return e !== "allow";
}
function bl(e, t) {
  return e === "mask-user-input" ? Cs.has(t) : e !== "allow";
}
function Ms(e, t, n) {
  return n === "STYLE" || !bl(t, n) ? e : n === "OPTION" ? /\S/.test(e) ? $t : e : Tl(e);
}
function Al(e) {
  var r;
  let t = e == null ? void 0 : e.naturalWidth, n = e == null ? void 0 : e.naturalHeight;
  if (!t) {
    const o = (r = e == null ? void 0 : e.getBoundingClientRect) == null ? void 0 : r.call(e);
    t = o == null ? void 0 : o.width, n = o == null ? void 0 : o.height;
  }
  return !t && !n ? ks : `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${t}' height='${n}' style='background-color:silver'%3E%3C/svg%3E`;
}
function Rs(e, t, n, r, o) {
  if (Ls(n) && Cs.has(t) && (n === "mask" || n === "mask-user-input")) {
    const i = t === "INPUT" && /^(button|submit|reset)$/.test(r);
    e.value && !i && (t === "OPTION" ? delete e.value : e.value = $t), delete e.checked, delete e.selected;
  }
  if (n === "mask")
    for (const i of Object.keys(e)) {
      const s = e[i];
      !s || typeof s != "string" || El.has(i) || (i === "title" || i === "alt" || i === "placeholder" ? e[i] = $t : t === "IMG" && (i === "src" || i === "srcset") ? e[i] = Al(o()) : t === "SOURCE" && (i === "src" || i === "srcset") ? e[i] = ks : (t === "A" && i === "href" || t === "IFRAME" && i === "srcdoc" || i.startsWith("data-")) && (e[i] = $t));
    }
}
function Ho(e, t, n, r, o) {
  const i = [{ node: e, level: t, parentTag: n }];
  for (; i.length; ) {
    const { node: s, level: a, parentTag: c } = i.pop();
    let l = a, u = c;
    if (s.type === wl) {
      u = String(s.tagName).toUpperCase();
      const f = s.attributes ?? {}, d = (y) => f[y];
      o ? l !== "hidden" && (l = mi(u, d) ?? l) : l = gi(l, d), Rs(
        f,
        u,
        l,
        String(f.type ?? "").toLowerCase(),
        () => r(s.id)
      );
    } else s.type === Sl && !s.isStyle && (s.textContent = Ms(s.textContent, l, c));
    if (s.childNodes)
      for (const f of s.childNodes)
        i.push({ node: f, level: l, parentTag: u });
  }
}
const er = (e) => {
  var t;
  return String(((t = (e == null ? void 0 : e.nodeType) === 1 ? e : e == null ? void 0 : e.host) == null ? void 0 : t.tagName) ?? "").toUpperCase();
};
function Il(e, t, n) {
  var i, s;
  const r = e.data;
  if (e.type === yl) {
    if (!(r != null && r.node)) return;
    Ho(r.node, n ? "mask" : "allow", "", t, n);
    return;
  }
  if (e.type !== gl || !r) return;
  const o = (a) => a ? n ? yi(a) ?? "mask" : ya(a) : "mask";
  if (r.source === vl) {
    const a = t(r.id);
    Ls(o(a)) && (r.text && (r.text = $t), r.isChecked = !1);
    return;
  }
  if (r.source === _l) {
    for (const a of r.adds ?? []) {
      const c = ((i = t(a.node.id)) == null ? void 0 : i.parentNode) ?? t(a.parentId);
      Ho(a.node, o(c), er(c), t, n);
    }
    for (const a of r.texts ?? []) {
      const c = t(a.id);
      a.value && (a.value = Ms(
        a.value,
        o(c),
        er(c == null ? void 0 : c.parentNode)
      ));
    }
    for (const a of r.attributes ?? []) {
      const c = t(a.id), l = er(c);
      Rs(
        a.attributes,
        l,
        o(c),
        String(((s = c == null ? void 0 : c.getAttribute) == null ? void 0 : s.call(c, "type")) ?? "").toLowerCase(),
        () => c
      );
    }
  }
}
const Bo = 100, kl = 10, qo = 5e3, Cl = 3, Ll = 0;
function Ml(e, t = () => Date.now()) {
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
    return r.size < qo && r.set(c, u), u;
  }
  function s(c) {
    const l = i(c), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= qo)
        return !0;
      f = {
        tokens: Bo,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const d = (u - f.lastRefillMs) / 1e3;
    return d > 0 && (f.tokens = Math.min(
      Bo,
      f.tokens + d * kl
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function a(c) {
    var m, v, k;
    if (c.type !== Cl)
      return { event: c, dropped: 0 };
    const l = c.data;
    if (!l || l.source !== Ll || !l.attributes || l.attributes.length === 0)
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
const Vo = 1, tr = 2;
function Rl(e) {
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
    if (r[a] !== tr)
      for (i.push(a); i.length > 0; ) {
        const c = i[i.length - 1];
        if (r[c] === tr) {
          i.pop();
          continue;
        }
        if (r[c] === Vo) {
          r[c] = tr, o.push(e[c]), i.pop();
          continue;
        }
        r[c] = Vo;
        const l = s(c);
        for (let u = l.length - 1; u >= 0; u--)
          r[l[u]] === 0 && i.push(l[u]);
      }
  return o;
}
const Ol = 100, xl = 16, Os = [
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
let pn = !1, ve = [], tt = null, nt = null, On = !1, nr = !1, kr = null;
function fd(e) {
  return (t, n) => {
    if (!pn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = ve[ve.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      ve.push({ cb: e, records: t, observer: n });
    Nl();
  };
}
function lt() {
  if (Ps(), !nr) {
    nr = !0;
    try {
      for (; ve.length > 0; ) {
        const e = ve;
        ve = [];
        for (const t of e)
          try {
            t.cb(t.records, t.observer);
          } catch {
          }
      }
    } finally {
      nr = !1;
    }
  }
}
function Pl() {
  Ps(), ve = [];
}
function xs(e, t) {
  if (kr = e ? t ?? null : null, e !== pn) {
    if (!e) {
      lt(), Ul(), pn = !1;
      return;
    }
    pn = !0, Dl();
  }
}
function Nl() {
  if (!(tt !== null || nt !== null)) {
    if (typeof requestIdleCallback == "function") {
      tt = requestIdleCallback(
        () => {
          tt = null, lt();
        },
        { timeout: Ol }
      );
      return;
    }
    nt = setTimeout(() => {
      nt = null, lt();
    }, xl);
  }
}
function Ps() {
  tt !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(tt), tt = null), nt !== null && (clearTimeout(nt), nt = null);
}
function Ns(e) {
  if (ve.length !== 0) {
    if (kr) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && kr(n)) return;
      } catch {
      }
    }
    lt();
  }
}
const Ds = {
  capture: !0,
  passive: !0
};
function Dl() {
  if (!On && !(typeof window > "u")) {
    for (const e of Os)
      window.addEventListener(
        e,
        Ns,
        Ds
      );
    On = !0;
  }
}
function Ul() {
  if (On) {
    for (const e of Os)
      window.removeEventListener(
        e,
        Ns,
        Ds
      );
    On = !1;
  }
}
const $o = "replay", Fl = 200, Hl = 6e4, jo = 3e4, zo = 1e3, Xo = 12e4, Bl = 1e3, ql = 5e3, Vl = 8e6, Us = 2, $l = 3, jl = 4, zl = 0, Yo = 3e3, Fs = 5e3, Xl = 3, Yl = 3e4, Wl = 5e3, Gl = 16, Kl = 100, Jl = 4, Ql = 30, Wo = 32, Go = 250, Zl = 36e4;
function ef() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const tf = 3e5, nf = 9e5, rf = 1e3;
let fe = null, H = null, St = null, ft = [], dt = 0, ce = "", Hs = "", to = !1, Bs = 0, rr = "", ae = 0, Oe = Date.now(), te = !1, Qt = 0, Le = null, Ne = !1, rt = null, qs = 0, oe = [], K = 0, ot = null, ge = null, De = 0, Zt = 0, it = null;
function Ie() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const no = Ml(
  () => (fe == null ? void 0 : fe.mirror) ?? null
);
let st = null, Me = null, at = !1, en = !1, ro = 0, mn = null, $ = null;
function of() {
  ot && (clearTimeout(ot), ot = null), ge && (ge(), ge = null);
}
function Cr(e, t) {
  of();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    Ql
  ) : null, r = e ? Ie() + (n ?? Jl) : Number.POSITIVE_INFINITY;
  for (; K < oe.length; ) {
    const o = Math.min(
      K + Wo,
      oe.length
    );
    for (; K < o; )
      Lr(
        oe[K++]
      );
    if (Ie() >= r) break;
  }
  if (K >= oe.length) {
    oe = [], K = 0;
    return;
  }
  K >= Wo * 8 && (oe = oe.slice(K), K = 0), Vs();
}
function xn() {
  Cr(!1);
}
function Vs() {
  if (!ot) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ge = null, Cr(!0, t);
        },
        { timeout: Kl }
      );
      ge = () => cancelIdleCallback(e);
    }
    ot = setTimeout(() => {
      ot = null, ge && (ge(), ge = null), Cr(!0);
    }, Gl);
  }
}
function tn(e = !1) {
  if (Ne = !0, rt) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Oe, r = Math.max(
      0,
      Fs - n
    ), o = Date.now() - qs, i = Math.max(
      0,
      Wl - o
    );
    t = Math.max(
      r,
      i
    );
  }
  rt = setTimeout(() => {
    rt = null, sf();
  }, t);
}
function sf() {
  if (!Ne || !fe || !H || te) return;
  Qt++;
  const e = De > Go ? 1 : Xl;
  if (Qt > e) {
    df();
    return;
  }
  qs = Date.now(), ae = 0, Oe = Date.now();
  try {
    $s(), P("replay_rebases"), De > Go && P(
      "replay_expensive_snapshots"
    );
  } catch {
    mt(), pt();
  }
}
function $s() {
  if (!fe) return;
  lt();
  const e = Ie();
  fe.takeFullSnapshot(!0), De = Ie() - e, Ui(De);
}
function af() {
  it || Zt !== 0 && (Date.now() - Zt <= Zl || (it = setTimeout(() => {
    if (it = null, !(!fe || !H) && !(te || Ne))
      try {
        $s();
      } catch {
        mt(), pt();
      }
  }, 0)));
}
function cf() {
  it && (clearTimeout(it), it = null);
}
function Ko() {
  P("replay_events_dropped");
}
function js() {
  if (ce) return !1;
  ce = X(), Bs = nc(), Hs = ec() ? "" : Mi();
  const e = rr !== "" && rr !== ce;
  return rr = ce, e;
}
function Ue() {
  if (zs(), ft.length === 0) return;
  if (Hn($o)) {
    uf(), Xs();
    return;
  }
  js();
  const e = ce, t = Bs, n = Hs, r = ft.splice(0), o = dt;
  dt = 0, ce = "", to = !0, Xr(
    $o,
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
function uf() {
  dt <= Vl || (P(
    "replay_events_dropped",
    ft.length
  ), ft.length = 0, dt = 0, tn());
}
let we = null;
function zs() {
  we && (clearTimeout(we), we = null);
}
function Xs() {
  we || (we = setTimeout(() => {
    we = null, Ue();
  }, lf()));
}
let Jo = !1;
function lf() {
  const e = x().replayFlushIntervalMs;
  if (e === void 0) return jo;
  let t = jo;
  return typeof e == "number" && Number.isFinite(e) && e > 0 && (t = Math.min(
    Xo,
    Math.max(zo, e)
  )), t !== e && !Jo && (Jo = !0, Nn(
    `replayFlushIntervalMs ${String(e)} is not between ${zo} and ${Xo}; using ${t}`
  )), t;
}
let hn = 0;
function ff() {
  if (!H || te) return;
  const e = Date.now();
  hn !== 0 && e - hn < ql || (hn = e, zs(), we = setTimeout(() => {
    we = null, Ue();
  }, Bl));
}
function Lr(e) {
  if (!ce && !X()) return;
  const t = X();
  ce && t && t !== ce && Ue(), js() && e.type !== Us && tn(!0), ft.push(e), dt += _n(e), ft.length >= Fl || dt >= Hl ? Ue() : Xs();
}
function df() {
  te = !0, P("replay_overload_pauses"), mt(), Le && clearTimeout(Le), Le = setTimeout(() => {
    Le = null, te = !1, Qt = 0, ae = 0, Oe = Date.now(), !at && !en && $ && pt();
  }, Yl);
}
function pf(e) {
  if (te) return;
  if (e.type === Us) {
    xn(), Ne = !1, Zt = Date.now(), ae = 0, Oe = Date.now(), Lr(e);
    return;
  }
  if (e.type === jl) {
    const o = e.data;
    typeof o.href == "string" && (o.href = Ia(o.href));
  }
  if (e.type !== $l) {
    xn(), Lr(e);
    return;
  }
  if (Ne) {
    Ko(), tn();
    return;
  }
  af();
  const t = e.data;
  t && t.source === zl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = Rl(t.adds));
  const n = Date.now();
  n - Oe > Fs && (ae <= Yo && (Qt = 0), ae = 0, Oe = n);
  const r = no.throttle(e);
  if (r.dropped > 0 && P(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (ae++, ae > Yo) {
      Ko(), tn();
      return;
    }
    oe.push(r.event), Vs();
  }
}
async function pt() {
  if ($ && !te && !H)
    return St || (St = mf().finally(
      () => {
        St = null;
      }
    ), St);
}
async function mf() {
  if (!$) return;
  const { record: e } = await import("./rrweb-BGv5talx.js");
  if (!$ || te || H) return;
  fe = e, Ne = !1, ae = 0, Oe = Date.now(), no.reset(), Zt = 0, xs(
    x().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = Ie();
  H = e({
    sampling: {
      // Recording mousemove on iOS blocks the main
      // thread badly enough that Safari stalls, so it
      // is off rather than merely sampled there.
      mousemove: ef() ? !1 : 50,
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
        Il(
          r,
          (o) => e.mirror.getNode(o),
          $.privacyLevel === "mask-strict"
        ), pf(r);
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
    ...$.privacyLevel === "mask-strict" ? hl : {
      maskAllInputs: $.maskAllInputs,
      maskInputOptions: $.maskInputOptions,
      maskTextFn: $.maskTextContent ? () => "•••" : void 0,
      blockSelector: wi,
      maskTextSelector: Si
    },
    recordCrossOriginIframes: !1
  }) ?? null, H && t && (De = Ie() - n, Ui(De)), setTimeout(() => Ue(), 200);
}
function mt() {
  cf(), xs(!1), H && (H(), H = null), Pl(), rt && (clearTimeout(rt), rt = null), Ne = !1, xn(), Ue();
}
function hf() {
  const e = x(), t = e.replayIdlePauseMs ?? tf, n = e.replayIdleExpireMs ?? nf;
  st && clearTimeout(st), Me && (clearTimeout(Me), Me = null), st = setTimeout(() => {
    at = !0, mt();
  }, t), Me = setTimeout(() => {
    en = !0, mt();
  }, n);
}
function yn() {
  ro = Ie(), hf();
}
function yf() {
  if (en) {
    if (!Oi()) return;
    en = !1, at = !1, pt(), yn();
    return;
  }
  if (at) {
    at = !1, pt(), yn();
    return;
  }
  Ie() - ro >= rf && yn();
}
function gf() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => yf(), n = { passive: !0, capture: !0 };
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
function _f() {
  mn && (mn(), mn = null), st && (clearTimeout(st), st = null), Me && (clearTimeout(Me), Me = null);
}
function vf() {
  lt(), xn(), Ue();
}
async function wf() {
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
  } : o = !1, $ = {
    privacyLevel: t,
    maskAllInputs: o,
    maskInputOptions: n,
    maskTextContent: r
  }, Yc(() => {
    H && tn();
  }), ns(vf), As(ff), await pt(), gf(), yn();
}
function Sf() {
  return H !== null && !te;
}
function Ef() {
  return to;
}
function Tf() {
  mt(), _f(), ns(null), As(null), hn = 0, Le && (clearTimeout(Le), Le = null), at = !1, en = !1, ro = 0, te = !1, to = !1, Qt = 0, ae = 0, De = 0, Zt = 0, oe = [], K = 0, no.reset(), $ = null, fe = null;
}
let F = [], ie = null;
const bf = [
  "error",
  "action",
  "console",
  "resource"
];
function Af(e) {
  return bf.includes(e) && (Hn(e) || !dl(e)) ? (P("events_rate_limited"), !0) : !1;
}
function Ys(e, t) {
  const n = e.origin + _e(e.pathname);
  if (!Array.isArray(t) || t.length === 0 || !e.search)
    return n;
  const r = new URLSearchParams(e.search), o = new URLSearchParams();
  r.forEach((s, a) => {
    t.includes(a) && o.append(a, s);
  });
  const i = o.toString();
  return i ? n + "?" + i : n;
}
function If() {
  if (!ie) {
    const e = navigator.userAgent;
    ie = {
      device_type: nd(e),
      browser_name: rd(e),
      browser_version: od(e),
      os_name: id(e),
      os_version: sd(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function kf() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function Ws(e) {
  If();
  const t = sc(), n = nu(), r = x(), o = e ?? X(), i = {
    event_id: Fe(),
    session_id: o,
    tab_id: Mi(),
    view_id: _s(),
    action_id: Du(),
    ...Ma(
      Di(),
      cc(),
      uc()
    ),
    user_status: lc(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: Ys(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: _e(window.location.pathname),
    referrer_url: ka(document.referrer),
    device_type: ie.device_type,
    browser_name: ie.browser_name,
    browser_version: ie.browser_version,
    os_name: ie.os_name,
    os_version: ie.os_version,
    user_agent: La() ? ie.user_agent : "",
    language: ie.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: Sf() && Ef() ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function Cf(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const Gs = "events", Lf = ["session_id", "event_type", "timestamp"];
let Qo = !1;
function Ks(e) {
  const t = x().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of Lf) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (ia(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return Qo || (Qo = !0, Nn(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function Js(e) {
  tc() && (e.session_is_new = 1);
}
function D(e) {
  if (!X() || !Ri() || Hn("events")) return;
  xu();
  const t = e(), n = t.event_type;
  if (Af(n)) return;
  n === "resource" && jf(t), Ni(n), ku(t), Uu(t);
  const r = { ...Ws(), ...t };
  Js(r);
  const o = Ks(r);
  o && (Xr(Gs, o), (n === "error" || t.is_frustration === 1) && pl());
}
function oo(e) {
  Cf(
    () => D(e)
  );
}
function Mf(e, t) {
  if (!Ri() || Hn("events")) return;
  e.view_update_seq === 1 && Ni("view");
  const n = {
    ...Ws(t),
    ...e,
    action_id: "",
    connection_type: kf(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === X() && Js(n);
  const r = Ks(n);
  r && Qc(
    Gs,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, a = o;
      return a.view_is_new === 1 && (s.view_is_new = 1), a.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function Rf(e) {
  D(() => e);
}
function Of() {
  Ou(
    Mf,
    (e) => Ys(e, x().viewUrlQueryParams)
  ), Gu(Rf), xf(), Uf(), Bf(), Kf(), Jf(), Qf(), Zf();
}
function xf() {
  const e = (n) => {
    D(() => {
      var i, s, a;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: Xt(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: Pr(
          ((a = n.error) == null ? void 0 : a.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => Zs(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), Mr = !0, F.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), Mr = !1;
  });
}
let Mr = !1;
const Zo = /* @__PURE__ */ new WeakSet(), Qs = /* @__PURE__ */ new WeakSet();
function Zs(e) {
  e !== null && typeof e == "object" && (Zo.has(e) || (Zo.add(e), Qs.has(e))) || D(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: Xt(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: Pr((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let ei = !1;
function dd() {
  const e = globalThis.Zone;
  if (ei || !e || typeof e.__symbol__ != "function")
    return;
  ei = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (Mr)
      try {
        Zs(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function ea(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const ct = 8192;
function Pf(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${ct} bytes omitted]`;
}
function Nf(e) {
  if (typeof e == "string") return e;
  if (ea(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (_n(
    e,
    ct + 1
  ) > ct)
    return Pf(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function Df(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= ct) break;
    t && (t += " "), t += Nf(n);
  }
  return t.length > ct ? t.slice(0, ct) + "… [truncated]" : t;
}
function Uf() {
  for (const e of Ca()) {
    const t = console[e], n = (...r) => {
      try {
        const o = Xt(Df(r)), i = e === "error" ? r.find(ea) : void 0;
        i && typeof i == "object" && Qs.add(i), D(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = Xt(i.message), s.error_stack = Pr(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[_i] = t, console[e] = n, F.push(() => {
      console[e] = t;
    });
  }
}
const Rr = "oodle_rum_tab_hidden";
function ti(e) {
  try {
    e ? sessionStorage.setItem(Rr, "1") : sessionStorage.removeItem(Rr);
  } catch {
  }
}
function Ff() {
  try {
    return sessionStorage.getItem(Rr) === "1";
  } catch {
    return !1;
  }
}
function Hf() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && Ff() && (ti(!1), D(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, ti(n), D(() => ({
      event_type: "visibility",
      action_type: n ? "tab_hidden" : "tab_visible"
    })), n || de());
  };
  document.addEventListener(
    "visibilitychange",
    t
  ), F.push(() => {
    document.removeEventListener(
      "visibilitychange",
      t
    );
  });
}
function io(e) {
  const t = x().endpoint;
  return e.startsWith(t);
}
function Bf() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || io(r.name))
          continue;
        const i = zt(r.name), s = ta(r), a = qf(o, r.name);
        oo(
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
  }), F.push(() => e.disconnect()), typeof performance < "u") {
    const t = () => {
      performance.clearResourceTimings();
    };
    performance.addEventListener(
      "resourcetimingbufferfull",
      t
    ), F.push(() => {
      performance.removeEventListener(
        "resourcetimingbufferfull",
        t
      );
    });
  }
}
function qf(e, t) {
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
function ta(e) {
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
function na(e, t) {
  try {
    const n = performance.getEntriesByName(
      ra(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...ta(o),
          resource_size: o.transferSize ?? 0
        };
    }
  } catch {
  }
  return {};
}
function Pn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), Array.from(t).map(
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function ra(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function or(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function oa(e) {
  const t = ra(e), n = x();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = or(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && or(
    t,
    e,
    s.urls
  ) && (i = s);
  let a = !1;
  const c = n.forwardNetworkHeaders;
  return c && (a = or(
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
let ni = null, ri = Ts(void 0);
function jt(e) {
  const t = x().redactHeaders;
  return t !== ni && (ni = t, ri = Ts(t)), ri(e);
}
function Vf(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    jt(r) || (t[r] = e[n]);
  }
  return t;
}
const oi = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let ii = !1;
function ia(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function si(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function ai(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let ci = null, ui = bs(void 0);
function $f() {
  const e = x().redactBodyKeys;
  return e !== ci && (ci = e, ui = bs(e)), ui;
}
function jf(e) {
  var a;
  if (!oi.some((c) => e[c])) return;
  for (const c of ["request_body", "response_body"])
    typeof e[c] == "string" && e[c] && (e[c] = cl(e[c], $f()));
  const t = x().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: si(e.request_headers),
    responseHeaders: si(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const c = t(n);
    if (ia(c))
      throw new Error("it returned a promise; it must be synchronous");
    r = c === void 0 ? n : c;
  } catch (c) {
    ii || (ii = !0, Nn(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(c)}`
    )), r = null;
  }
  for (const c of oi) delete e[c];
  if (!r || typeof r != "object") return;
  const o = ((a = x().forwardNetworkBodies) == null ? void 0 : a.maxBodySize) ?? 65536, i = ai(r.requestHeaders), s = ai(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = Se(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = Se(r.responseBody, o));
}
function sa(e) {
  const t = {};
  if (!e) return t;
  if (typeof e.forEach == "function" && typeof e.get == "function")
    e.forEach((n, r) => {
      const o = r.toLowerCase();
      jt(o) || (t[o] = n);
    });
  else if (Array.isArray(e))
    for (const [n, r] of e) {
      const o = n.toLowerCase();
      jt(o) || (t[o] = r);
    }
  else
    for (const n of Object.keys(
      e
    )) {
      const r = n.toLowerCase();
      jt(r) || (t[r] = e[n]);
    }
  return t;
}
function zf(e) {
  const t = {};
  for (const n of e.split(`\r
`)) {
    if (!n) continue;
    const r = n.indexOf(":");
    if (r < 0) continue;
    const o = n.slice(0, r).trim().toLowerCase();
    jt(o) || (t[o] = n.slice(r + 1).trim());
  }
  return t;
}
function Se(e, t) {
  return e.length <= t ? e : e.slice(0, t);
}
async function Xf(e, t) {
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
function Yf(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function Wf(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      sa(
        e
      )
    );
  } catch {
    return "";
  }
}
function li(e) {
  try {
    return JSON.stringify(
      sa(e)
    );
  } catch {
    return "";
  }
}
function aa(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function Gf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: Se(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: Se(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : aa(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => Se(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function ca(e, t, n) {
  const r = function(o, i) {
    const s = Yf(o);
    if (io(s))
      return t.apply(e, [
        o,
        i
      ]);
    const a = aa(o), c = ((i == null ? void 0 : i.method) ?? (a ? o.method : "GET")).toUpperCase(), l = performance.now(), u = oa(s), f = as();
    let d = !1;
    const y = () => {
      d || (d = !0, cs(f));
    };
    let m = "", v = "";
    if (n.injectTracing) {
      const b = Is();
      if (b)
        m = b.traceId, v = b.spanId;
      else if (u.trace) {
        m = Pn(16), v = Pn(8);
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
      const b = u.bodyCfg.maxBodySize ?? 65536, E = Gf(
        i,
        o,
        b
      );
      k = E.sync, C = E.asyncP;
    }
    let I = "";
    return u.captureHeaders && (i != null && i.headers ? I = Wf(
      i.headers
    ) : a && (I = li(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      y();
      const E = b.status, L = Math.round(
        performance.now() - l
      );
      let _ = "";
      u.captureHeaders && (_ = li(
        b.headers
      ));
      const w = (p) => {
        const T = {
          event_type: "resource",
          resource_url: zt(s),
          resource_method: c,
          resource_status: E,
          resource_duration_ms: L,
          resource_size: 0,
          resource_type: "fetch",
          ...na(s, l)
        };
        return m && (T.trace_id = m, T.span_id = v), p && (T.request_body = p), I && (T.request_headers = I), _ && (T.response_headers = _), T;
      }, h = C || Promise.resolve(k);
      if (u.bodyCfg) {
        const p = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          h,
          Xf(
            b.clone(),
            p
          ).catch(() => "")
        ]).then(([T, ne]) => {
          D(() => {
            const R = w(T);
            return ne && (R.response_body = ne), R;
          });
        }).catch(() => {
          h.then((T) => {
            D(
              () => w(T)
            );
          });
        });
      } else
        h.then((p) => {
          D(() => w(p));
        });
      return b;
    }).catch((b) => {
      y();
      const E = Math.round(
        performance.now() - l
      );
      throw (C || Promise.resolve(k)).then((_) => {
        D(() => {
          const w = {
            event_type: "resource",
            resource_url: zt(s),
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
function ua(e, t, n) {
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
    if (io(a))
      return o.apply(this, [s]);
    this.__oodleMethod;
    const c = oa(a);
    let l = "", u = "";
    if (n.injectTracing) {
      const _ = Is();
      _ ? (l = _.traceId, u = _.spanId) : c.trace && (l = Pn(16), u = Pn(8), i.call(
        this,
        "traceparent",
        `00-${l}-${u}-01`
      ));
    }
    let f = "";
    if (c.bodyCfg && s) {
      const _ = c.bodyCfg.maxBodySize ?? 65536;
      typeof s == "string" ? f = Se(
        s,
        _
      ) : typeof URLSearchParams < "u" && s instanceof URLSearchParams && (f = Se(
        s.toString(),
        _
      ));
    }
    let d = "";
    if (c.captureHeaders)
      try {
        const _ = this.__oodleReqHeaders, w = _ ? Vf(_) : {};
        Object.keys(w).length > 0 && (d = JSON.stringify(w));
      } catch {
      }
    const y = performance.now(), m = this, v = as(), k = l, C = u, I = f, b = c.bodyCfg, E = d, L = c.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        cs(v);
        const _ = Math.round(
          performance.now() - y
        ), w = m.__oodleMethod ?? "GET";
        D(() => {
          const h = {
            event_type: "resource",
            resource_url: zt(a),
            resource_method: w,
            resource_status: m.status,
            resource_duration_ms: _,
            resource_size: 0,
            resource_type: "xhr",
            ...na(a, y)
          };
          if (k && (h.trace_id = k, h.span_id = C), I && (h.request_body = I), b)
            try {
              const p = m.responseText ?? "";
              h.response_body = Se(
                p,
                b.maxBodySize ?? 65536
              );
            } catch {
            }
          if (E && (h.request_headers = E), L)
            try {
              const p = m.getAllResponseHeaders();
              p && (h.response_headers = JSON.stringify(
                zf(p)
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
const la = {
  injectTracing: !0
}, fi = {
  injectTracing: !1
};
function Kf() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = ca(
    window,
    window.fetch,
    la
  );
  F.push(e);
}
function Jf() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = ua(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    la
  );
  F.push(e);
}
const di = /* @__PURE__ */ new WeakSet();
function ir(e) {
  if (di.has(e)) return;
  di.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (ca(
        n,
        n.fetch,
        fi
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (ua(
        r.prototype,
        r.prototype.setRequestHeader,
        fi
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), F.push(() => {
    e.removeEventListener("load", t);
  });
}
function Qf() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(ir);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && ir(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              ir(o[i]);
          }
    }
  );
  e.observe(document, {
    childList: !0,
    subtree: !0
  }), F.push(() => {
    e.disconnect();
  });
}
function Zf() {
  if (!(typeof PerformanceObserver > "u") && !ed())
    try {
      const e = new PerformanceObserver(
        (t) => {
          for (const n of t.getEntries()) {
            if (n.duration < 50) continue;
            const r = Math.round(
              n.duration
            );
            oo(() => ({
              event_type: "long_task",
              long_task_duration_ms: r
            }));
          }
        }
      );
      e.observe({
        type: "longtask",
        buffered: !0
      }), F.push(
        () => e.disconnect()
      );
    } catch {
    }
}
function ed() {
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
          oo(() => ({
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
    }), F.push(
      () => e.disconnect()
    ), !0;
  } catch {
    return !1;
  }
}
function td(e, t) {
  D(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function nd(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const fa = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function rd(e) {
  for (const [t, n] of fa) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function od(e) {
  for (const [, t] of fa) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function id(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function sd(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function ad() {
  Ss(), vs();
  for (const e of F)
    e();
  F = [];
}
let ke = !1;
const pd = {
  init(e) {
    ke || Ba(e) && (dc(e.tags), Xa(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), ke = !0, Ci(), Hf(), Io(), oc(), _c(), Zc(() => {
      Io();
    }), e.sessionReplay !== !1 && Oi() && wf(), Of(), e.openTelemetry && import("./tracing-Cd8GKKpf.js").then(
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
    pc(e);
  },
  identify(e) {
    ac(e);
  },
  trackEvent(e, t) {
    ke && td(e, t);
  },
  addFeatureFlag(e, t) {
    tu(e, t);
  },
  getSessionId() {
    return ke ? X() : "";
  },
  getUserId() {
    return Di();
  },
  flush() {
    ke && de();
  },
  stop() {
    ke && (Tf(), ad(), vc(), Pi(), de(!0), ru(), eu(), ke = !1);
  }
};
export {
  pd as O,
  ud as a,
  dd as c,
  cd as r,
  ld as s,
  fd as w
};
