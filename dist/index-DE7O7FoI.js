const da = [
  "hidden",
  "mask",
  "mask-user-input",
  "allow"
], fi = {
  hidden: "rr-block",
  mask: "rr-mask"
};
function pa(e) {
  const t = ["oodle", "dd"].flatMap((r) => [
    `[data-${r}-privacy="${e}"]`,
    `.${r}-privacy-${e}`
  ]), n = fi[e];
  return [...t, "." + n];
}
const ma = pa("hidden").join(",");
function di(e, t) {
  if (e === "INPUT") {
    const i = (t("type") ?? "").toLowerCase(), s = t("autocomplete") ?? "";
    if (i === "password" || i === "email" || i === "tel" || i === "hidden" || s.startsWith("cc-") || s.endsWith("-password") || // A password field that now shows its text.
    t("data-rr-is-password") != null)
      return "mask";
  }
  const n = (t("class") ?? "").split(/\s+/), r = t("data-oodle-privacy"), o = t("data-dd-privacy");
  return da.find(
    (i) => r === i || o === i || n.includes("oodle-privacy-" + i) || n.includes("dd-privacy-" + i) || n.includes(fi[i] ?? " ")
  );
}
function pi(e) {
  var t;
  return e.parentNode ? e.parentNode : e.host ? e.host : ((t = e.defaultView) == null ? void 0 : t.frameElement) ?? null;
}
function mi(e) {
  let t;
  for (let n = e; n; n = pi(n)) {
    if (n.nodeType !== 1) continue;
    const r = di(n.tagName.toUpperCase(), (o) => n.getAttribute(o));
    if (r === "hidden") return r;
    t ?? (t = r);
  }
  return t;
}
function hi(e, t) {
  const n = (t("class") ?? "").split(/\s+/), r = (o) => t("data-dd-privacy") === o || n.includes("dd-privacy-" + o);
  return e === "mask" || r("mask") ? "mask" : r("mask-user-input") ? "mask-user-input" : e;
}
function ha(e) {
  let t = "allow";
  for (let n = e; n; n = pi(n))
    n.nodeType === 1 && (t = hi(t, (r) => n.getAttribute(r)));
  return t;
}
const yi = "__oodleOriginal";
function Mr(e) {
  try {
    const t = console.warn;
    (t[yi] ?? t).call(
      console,
      "[@oodle-ai/rum] " + e
    );
  } catch {
  }
}
const an = [
  "error",
  "warn"
];
function ya() {
  return {
    patterns: [],
    maskFn: null,
    referrer: "path",
    consoleLevels: an,
    messages: "full",
    strict: !1,
    actionText: "full",
    userAgent: "full",
    queryStrings: "events",
    userInfo: "full",
    keepParams: []
  };
}
let A = ya();
const zn = "/:redacted", ga = 256, Tt = /* @__PURE__ */ new Map();
let ir = !1;
const xe = Mr;
function Ve(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (xe(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function _a(e) {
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
function va(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return xe(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = _a(n);
    r ? t.push(r) : xe(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function wa(e) {
  if (e === void 0) return an;
  if (!Array.isArray(e))
    return xe(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = an.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !an.includes(n)
  ) && xe(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function Sa(e) {
  Tt.clear(), ir = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && xe("maskUrlPath must be a function. It is ignored."), A = {
    patterns: va(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: Ve(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: wa(
      e.consoleLevels
    ),
    messages: Ve(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    strict: e.privacyLevel === "mask-strict",
    // Text the replay masks must not reappear in click events.
    actionText: Ve(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" || e.privacyLevel === "mask-strict" ? "mask" : "full",
      "mask"
    ),
    userAgent: Ve(
      "userAgent",
      e.userAgent,
      ["full", "none"],
      "full",
      "none"
    ),
    queryStrings: Ve(
      "stripQueryStrings",
      e.stripQueryStrings,
      ["events", "all"],
      "events",
      "all"
    ),
    userInfo: Ve(
      "userInfo",
      e.userInfo,
      ["full", "id", "none"],
      "full",
      "none"
    ),
    keepParams: Array.isArray(e.viewUrlQueryParams) ? e.viewUrlQueryParams : []
  };
}
function Rr() {
  return A.patterns.length > 0 || A.maskFn !== null;
}
function Ea(e) {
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
function Ta(e) {
  let t = A.patterns.length > 0 ? Ea(e) : e;
  if (A.maskFn)
    try {
      const n = A.maskFn(t);
      t = typeof n == "string" ? n : zn;
    } catch (n) {
      ir || (ir = !0, xe(
        `maskUrlPath threw. Paths are sent as '${zn}' until it is fixed: ${String(n)}`
      )), t = zn;
    }
  return t;
}
function ge(e) {
  if (!Rr()) return e;
  const t = Tt.get(e);
  if (t !== void 0) return t;
  const n = Ta(e);
  return Tt.size >= ga && Tt.clear(), Tt.set(e, n), n;
}
function ba(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function Xt(e, t) {
  if (ba(e)) {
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
function gi(e) {
  return !Rr() || typeof e != "string" ? e : Or(e, (t) => t.search + t.hash);
}
function sd() {
  return Rr() || A.queryStrings === "all";
}
function Aa(e) {
  return A.queryStrings !== "all" ? gi(e) : typeof e != "string" ? e : Or(e, (t) => {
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
function ad(e) {
  return A.queryStrings !== "all" ? gi(e) : typeof e != "string" ? e : Or(e, () => "");
}
function Or(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + ge(n.pathname) + t(n);
}
let lo = null, fo = "", po = null;
function Ia(e) {
  if (e === lo && po === A)
    return fo;
  let t = "";
  if (e && A.referrer !== "none")
    try {
      const n = new URL(e);
      t = A.referrer === "origin" ? n.origin : n.origin + ge(n.pathname);
    } catch {
      t = A.referrer === "origin" ? "" : e;
    }
  return lo = e, fo = t, po = A, t;
}
function ka() {
  return A.consoleLevels;
}
function Ca() {
  return A.userAgent === "full";
}
function La(e, t, n) {
  switch (A.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const Ma = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], Ra = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, Oa = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, xa = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, Pa = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, Da = /\d{4,}/g, mo = 8192;
function Na(e) {
  if (!e) return e;
  let t = e.length > mo ? e.slice(0, mo) + "… [truncated]" : e;
  t = t.replace(Ra, (n) => Xt(n)), t.includes("@") && (t = t.replace(Oa, "<email>"));
  for (const [n, r] of Ma)
    t = t.replace(n, r);
  return t = t.replace(xa, "<id>"), t = t.replace(Pa, "<id>"), t = t.replace(Da, "<n>"), t;
}
const Ua = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function Wt(e) {
  switch (A.messages) {
    case "full":
      return e;
    case "scrub":
      return Na(e);
    default:
      return "";
  }
}
function xr(e, t) {
  if (A.messages === "full" || !e || !t) return e;
  const n = Ua.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = Wt(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const _i = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden,[data-dd-privacy="hidden"],.dd-privacy-hidden', vi = '[data-oodle-privacy="mask"],.oodle-privacy-mask,[data-dd-privacy="mask"],.dd-privacy-mask', wi = _i + "," + vi + ",.rr-block,.rr-mask";
function _n(e) {
  try {
    return A.strict && mi(e) === "allow" ? !1 : A.actionText === "mask" ? !0 : typeof e.closest == "function" && e.closest(wi) !== null;
  } catch {
    return !0;
  }
}
let sr = null;
function Ha(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function Fa(e) {
  if (!Ha(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = Ba(
    e.viewUrlQueryParams
  );
  return Sa({ ...e, viewUrlQueryParams: t }), sr = { ...e, viewUrlQueryParams: t }, !0;
}
function Ba(e) {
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
  if (!sr)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return sr;
}
const Pr = "__oodle_session_v2", Dr = "__oodle_tab", ho = "__oodle_session", Si = 900 * 1e3, Nr = 14400 * 1e3, Ur = 1e3;
function Ae() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (e) => {
      const t = Math.random() * 16 | 0;
      return (e === "x" ? t : t & 3 | 8).toString(16);
    }
  );
}
let At = null, $ = null;
function Hr(e, t) {
  try {
    const n = e == null ? void 0 : e.getItem(t);
    return n ? JSON.parse(n) : null;
  } catch {
    return null;
  }
}
function Fr(e, t, n) {
  try {
    e == null || e.setItem(t, JSON.stringify(n));
  } catch {
  }
}
function Ei() {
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
const qa = 1e3;
let we = 0;
function Z() {
  const e = Date.now();
  if (At && e - we < qa) return At;
  we = e;
  const t = Hr(Ei(), Pr);
  return t && typeof t.id == "string" && t.id ? Va({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : At;
}
const je = /* @__PURE__ */ new Map();
function Ti(e) {
  const t = je.get(e.id);
  if (je.set(e.id, {
    lastActivity: Math.max((t == null ? void 0 : t.lastActivity) ?? 0, e.lastActivity),
    createdAt: e.createdAt
  }), je.size > 20) {
    const n = je.keys().next().value;
    n !== void 0 && je.delete(n);
  }
}
function Va(e) {
  return e && (At = e, Ti(e)), e;
}
function rn(e) {
  At = e, Ti(e), we = Date.now(), Fr(Ei(), Pr, e);
}
function Dn() {
  if ($) return $;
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
    return $ = t, t;
  }
  return $;
}
function $a(e) {
  $ = e, Fr(Yt(), Dr, e);
}
let Xe = null;
function ja(e) {
  $ = e, !Xe && (Xe = setTimeout(() => {
    Xe = null, $ && Fr(Yt(), Dr, $);
  }, 1e3));
}
function He(e) {
  Xe && (clearTimeout(Xe), Xe = null), $a(e);
}
let bi = 100, Ai = 100;
function za(e, t) {
  bi = Math.max(0, Math.min(100, e)), Ai = Math.max(0, Math.min(100, t));
}
function yo(e) {
  return Math.random() * 100 < e;
}
function ut(e, t) {
  return !!e && t - e.lastActivity <= Si && t - e.createdAt <= Nr;
}
function Xa(e) {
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
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > Nr)
    return !1;
  rn(n), He({
    tabId: Ae(),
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
  const t = yo(bi), n = {
    id: Ae(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && yo(Ai),
    started: !1
  };
  return rn(n), n;
}
const ar = /* @__PURE__ */ new Set();
function Ya(e) {
  return ar.add(e), () => ar.delete(e);
}
function Se() {
  let e = Dn();
  return e || (e = {
    tabId: Ae(),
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
function Nn(e) {
  const t = Se();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, He(t), n)
    for (const r of ar)
      try {
        r(n, e);
      } catch {
      }
}
let It = 0;
function go() {
  const e = Date.now();
  we = 0;
  const t = Z();
  ut(t, e) && (e - It >= Ur && (t.lastActivity = Math.max(t.lastActivity, e), rn(t), It = e), Nn(t.id));
}
const Ga = 6e4;
function Ii() {
  const e = Date.now();
  let t = Z();
  ut(t, e) || (we = 0, t = Z()), ut(t, e) ? e - It >= Ur && (t.lastActivity = Math.max(t.lastActivity, e), rn(t), It = e) : (Xa(e) ? t = Z() : (t = Wa(e), Qa(t)), It = e), t && Nn(t.id);
}
const Ka = 100, Ja = 2e3;
function Qa(e) {
  setTimeout(() => {
    var n;
    we = 0;
    const t = Z();
    t && t.id !== e.id && ut(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= Ja && ((n = Dn()) == null ? void 0 : n.sessionId) === e.id && Nn(t.id);
  }, Ka);
}
function ee() {
  var r;
  const e = Date.now(), t = Z();
  if (!ut(t, e)) return "";
  const n = (r = Dn()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (Nn(t.id), t.id);
}
function ki(e) {
  we = 0;
  const t = Z(), n = t && t.id === e ? t : je.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + Si,
    n.createdAt + Nr
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function Ci() {
  return Se().tabId;
}
function Za() {
  return Se().legacyReplay;
}
function ec() {
  const e = Date.now(), t = Z();
  return !ut(t, e) || t.started ? !1 : (t.started = !0, rn(t), !0);
}
function tc() {
  if (!ee()) return 0;
  const e = Se(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, He(e), t;
}
function Li() {
  const e = Z();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function Mi() {
  const e = Z();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let kt = null, Ct = null, cn = null, Lt = null;
const Ri = ["click", "keydown", "touchstart", "scroll"];
let K = null;
function nc() {
  if (typeof BroadcastChannel > "u") return;
  try {
    K = new BroadcastChannel("oodle_rum_tabs");
  } catch {
    K = null;
    return;
  }
  const e = Se().tabId, t = Date.now();
  K.onmessage = (n) => {
    const r = n.data, o = Se();
    !r || r.tabId !== o.tabId || (r.type === "hello" ? K == null || K.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = Ae(), o.replaySegmentSeq = 0, He(o)));
  }, K.postMessage({ type: "hello", tabId: e });
}
function rc() {
  if (typeof document > "u") return;
  Oi(), nc();
  let e = 0;
  kt = () => {
    const t = Date.now();
    t - e < Ur || (e = t, Ii());
  };
  for (const t of Ri)
    document.addEventListener(t, kt, {
      capture: !0,
      passive: !0
    });
  Lt = (t) => {
    t.key === Pr && (we = 0);
  }, window.addEventListener("storage", Lt), Ct = () => {
    document.visibilityState === "visible" ? go() : $ && He($);
  }, document.addEventListener("visibilitychange", Ct), cn = setInterval(() => {
    document.visibilityState === "visible" && go();
  }, Ga);
}
function Oi() {
  if (!(typeof document > "u")) {
    if (kt) {
      for (const e of Ri)
        document.removeEventListener(e, kt, {
          capture: !0
        });
      kt = null;
    }
    Ct && (document.removeEventListener("visibilitychange", Ct), Ct = null), cn && (clearInterval(cn), cn = null), K && (K.close(), K = null), Lt && (window.removeEventListener("storage", Lt), Lt = null);
  }
}
function xi(e) {
  if (!ee()) return;
  const t = Se();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, ja(t);
}
function oc(e) {
  const t = ee();
  if (!t) return "";
  const n = Se(), r = n.lastViewSession === t ? n.lastViewPath : "";
  return n.lastViewPath = e, n.lastViewSession = t, He(n), r;
}
function ic() {
  const e = $ ?? Dn();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let j = null;
function sc(e) {
  j = e;
}
function Pi() {
  return (j == null ? void 0 : j.id) ?? "";
}
function ac() {
  return (j == null ? void 0 : j.name) ?? "";
}
function cc() {
  return (j == null ? void 0 : j.email) ?? "";
}
function uc() {
  return j ? "identified" : "anonymous";
}
const lc = 5e5;
function vn(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > lc) return n;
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
let Gt = {};
function fc(e) {
  e && (Gt = { ...e, ...Gt });
}
function dc(e) {
  Gt = { ...Gt, ...e };
}
function pc() {
  return Gt;
}
const mc = 6e4, hc = "sdk_telemetry", Q = {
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
function Di(e) {
  const t = Math.round(e);
  Q.replay_full_snapshots += 1, Q.replay_snapshot_ms_total += t, t > Q.replay_snapshot_ms_max && (Q.replay_snapshot_ms_max = t);
}
function yc() {
  for (const e in Q)
    if (Q[e] > 0)
      return !0;
  return !1;
}
function cr() {
  if (!yc()) return;
  const e = { ...Q };
  for (const t in Q)
    Q[t] = 0;
  zr(hc, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Mt = null, Rt = null;
function gc() {
  Mt || (Mt = setInterval(
    cr,
    mc
  ), typeof document < "u" && (Rt = () => {
    document.visibilityState === "hidden" && cr();
  }, document.addEventListener(
    "visibilitychange",
    Rt
  )));
}
function _c() {
  Mt && (clearInterval(Mt), Mt = null), Rt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Rt
  ), Rt = null), cr();
}
var U = Uint8Array, D = Uint16Array, Br = Int32Array, qr = new U([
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
]), Vr = new U([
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
]), _o = new U([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Ni = function(e, t) {
  for (var n = new D(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new Br(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, Ui = Ni(qr, 2), vc = Ui.b, ur = Ui.r;
vc[28] = 258, ur[258] = 28;
var wc = Ni(Vr, 0), vo = wc.r, lr = new D(32768);
for (var S = 0; S < 32768; ++S) {
  var pe = (S & 43690) >> 1 | (S & 21845) << 1;
  pe = (pe & 52428) >> 2 | (pe & 13107) << 2, pe = (pe & 61680) >> 4 | (pe & 3855) << 4, lr[S] = ((pe & 65280) >> 8 | (pe & 255) << 8) >> 1;
}
var Ot = (function(e, t, n) {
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
        for (var l = o << 4 | e[o], u = t - e[o], f = s[e[o] - 1]++ << u, p = f | (1 << u) - 1; f <= p; ++f)
          a[lr[f] >> c] = l;
  } else
    for (a = new D(r), o = 0; o < r; ++o)
      e[o] && (a[o] = lr[s[e[o] - 1]++] >> 15 - e[o]);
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
var wn = new U(32);
for (var S = 0; S < 32; ++S)
  wn[S] = 5;
var Sc = /* @__PURE__ */ Ot(Pe, 9, 0), Ec = /* @__PURE__ */ Ot(wn, 5, 0), Hi = function(e) {
  return (e + 7) / 8 | 0;
}, Fi = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new U(e.subarray(t, n));
}, ne = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, _t = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, Xn = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: qi, l: 0 };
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
  for (var p = i[0].s, r = 1; r < o; ++r)
    i[r].s > p && (p = i[r].s);
  var y = new D(p + 1), h = fr(n[u - 1], y, 0);
  if (h > t) {
    var r = 0, v = 0, k = h - t, C = 1 << k;
    for (i.sort(function(_, w) {
      return y[w.s] - y[_.s] || _.f - w.f;
    }); r < o; ++r) {
      var I = i[r].s;
      if (y[I] > t)
        v += C - (1 << h - y[I]), y[I] = t;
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
    h = t;
  }
  return { t: new U(y), l: h };
}, fr = function(e, t, n) {
  return e.s == -1 ? Math.max(fr(e.l, t, n + 1), fr(e.r, t, n + 1)) : t[e.s] = n;
}, wo = function(e) {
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
}, vt = function(e, t) {
  for (var n = 0, r = 0; r < t.length; ++r)
    n += e[r] * t[r];
  return n;
}, Bi = function(e, t, n) {
  var r = n.length, o = Hi(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, So = function(e, t, n, r, o, i, s, a, c, l, u) {
  ne(t, u++, n), ++o[256];
  for (var f = Xn(o, 15), p = f.t, y = f.l, h = Xn(i, 15), v = h.t, k = h.l, C = wo(p), I = C.c, b = C.n, E = wo(v), L = E.c, _ = E.n, w = new D(19), m = 0; m < I.length; ++m)
    ++w[I[m] & 31];
  for (var m = 0; m < L.length; ++m)
    ++w[L[m] & 31];
  for (var d = Xn(w, 7), T = d.t, te = d.l, R = 19; R > 4 && !T[_o[R - 1]]; --R)
    ;
  var Fe = l + 5 << 3, F = vt(o, Pe) + vt(i, wn) + s, B = vt(o, p) + vt(i, v) + s + 14 + 3 * R + vt(w, T) + 2 * w[16] + 3 * w[17] + 7 * w[18];
  if (c >= 0 && Fe <= F && Fe <= B)
    return Bi(t, u, e.subarray(c, c + l));
  var X, M, q, de;
  if (ne(t, u, 1 + (B < F)), u += 2, B < F) {
    X = Ot(p, y, 0), M = p, q = Ot(v, k, 0), de = v;
    var qn = Ot(T, te, 0);
    ne(t, u, b - 257), ne(t, u + 5, _ - 1), ne(t, u + 10, R - 4), u += 14;
    for (var m = 0; m < R; ++m)
      ne(t, u + 3 * m, T[_o[m]]);
    u += 3 * R;
    for (var W = [I, L], gt = 0; gt < 2; ++gt)
      for (var Be = W[gt], m = 0; m < Be.length; ++m) {
        var Y = Be[m] & 31;
        ne(t, u, qn[Y]), u += T[Y], Y > 15 && (ne(t, u, Be[m] >> 5 & 127), u += Be[m] >> 12);
      }
  } else
    X = Sc, M = Pe, q = Ec, de = wn;
  for (var m = 0; m < a; ++m) {
    var O = r[m];
    if (O > 255) {
      var Y = O >> 18 & 31;
      _t(t, u, X[Y + 257]), u += M[Y + 257], Y > 7 && (ne(t, u, O >> 23 & 31), u += qr[Y]);
      var qe = O & 31;
      _t(t, u, q[qe]), u += de[qe], qe > 3 && (_t(t, u, O >> 5 & 8191), u += Vr[qe]);
    } else
      _t(t, u, X[O]), u += M[O];
  }
  return _t(t, u, X[256]), u + M[256];
}, Tc = /* @__PURE__ */ new Br([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), qi = /* @__PURE__ */ new U(0), bc = function(e, t, n, r, o, i) {
  var s = i.z || e.length, a = new U(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), c = a.subarray(r, a.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var f = Tc[t - 1], p = f >> 13, y = f & 8191, h = (1 << n) - 1, v = i.p || new D(32768), k = i.h || new D(h + 1), C = Math.ceil(n / 3), I = 2 * C, b = function(jn) {
      return (e[jn] ^ e[jn + 1] << C ^ e[jn + 2] << I) & h;
    }, E = new Br(25e3), L = new D(288), _ = new D(32), w = 0, m = 0, d = i.i || 0, T = 0, te = i.w || 0, R = 0; d + 2 < s; ++d) {
      var Fe = b(d), F = d & 32767, B = k[Fe];
      if (v[F] = B, k[Fe] = F, te <= d) {
        var X = s - d;
        if ((w > 7e3 || T > 24576) && (X > 423 || !l)) {
          u = So(e, c, 0, E, L, _, m, T, R, d - R, u), T = w = m = 0, R = d;
          for (var M = 0; M < 286; ++M)
            L[M] = 0;
          for (var M = 0; M < 30; ++M)
            _[M] = 0;
        }
        var q = 2, de = 0, qn = y, W = F - B & 32767;
        if (X > 2 && Fe == b(d - W))
          for (var gt = Math.min(p, X) - 1, Be = Math.min(32767, d), Y = Math.min(258, X); W <= Be && --qn && F != B; ) {
            if (e[d + q] == e[d + q - W]) {
              for (var O = 0; O < Y && e[d + O] == e[d + O - W]; ++O)
                ;
              if (O > q) {
                if (q = O, de = W, O > gt)
                  break;
                for (var qe = Math.min(W, O - 2), so = 0, M = 0; M < qe; ++M) {
                  var Vn = d - W + M & 32767, fa = v[Vn], ao = Vn - fa & 32767;
                  ao > so && (so = ao, B = Vn);
                }
              }
            }
            F = B, B = v[F], W += F - B & 32767;
          }
        if (de) {
          E[T++] = 268435456 | ur[q] << 18 | vo[de];
          var co = ur[q] & 31, uo = vo[de] & 31;
          m += qr[co] + Vr[uo], ++L[257 + co], ++_[uo], te = d + q, ++w;
        } else
          E[T++] = e[d], ++L[e[d]];
      }
    }
    for (d = Math.max(d, te); d < s; ++d)
      E[T++] = e[d], ++L[e[d]];
    u = So(e, c, l, E, L, _, m, T, R, d - R, u), l || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = v, i.i = d, i.w = te);
  } else {
    for (var d = i.w || 0; d < s + l; d += 65535) {
      var $n = d + 65535;
      $n >= s && (c[u / 8 | 0] = l, $n = s), u = Bi(c, u + 1, e.subarray(d, $n));
    }
    i.i = s;
  }
  return Fi(a, 0, r + Hi(u) + o);
}, Ac = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), Ic = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = Ac[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, kc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new U(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return bc(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, dr = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Cc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && dr(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, Lc = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function Mc(e, t) {
  t || (t = {});
  var n = Ic(), r = e.length;
  n.p(e);
  var o = kc(e, t, Lc(t), 8), i = o.length;
  return Cc(o, t), dr(o, i - 8, n.d()), dr(o, i - 4, r), o;
}
var Eo = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), Rc = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Oc = 0;
try {
  Rc.decode(qi, { stream: !0 }), Oc = 1;
} catch {
}
function xc(e, t) {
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
  return Fi(o, 0, i);
}
function un(e) {
  try {
    return Mc(xc(e));
  } catch {
    return null;
  }
}
const Pc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function Dc(e) {
  if (!Pc)
    return un(e);
  try {
    const t = new Response(e).body;
    if (!t) return un(e);
    const n = t.pipeThrough(
      new CompressionStream("gzip")
    ), r = await new Response(
      n
    ).arrayBuffer();
    return new Uint8Array(r);
  } catch {
    return un(e);
  }
}
const Nc = "0.10.0", To = 5e3, Vi = 50, $i = 5e5, bo = 256e3, ie = "replay", ji = 8e4, zi = 32, Uc = 2e7, Hc = 5, Fc = 1e3, Bc = 6e4, qc = 500, Vc = 45e3, Xi = 63e3;
let Kt = 0;
function Wi() {
  return Xi - Kt;
}
function $r(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
function xt(e) {
  return `${e}${e.includes("?") ? "&" : "?"}sent_at=${Date.now()}`;
}
function Yi(e) {
  return e === 408 || e === 429 || e >= 500;
}
async function Gi(e, t, n, r) {
  const o = r < Wi();
  o && (Kt += r);
  const i = new AbortController(), s = setTimeout(
    () => i.abort(),
    Vc
  );
  try {
    return await fetch(xt(e), {
      method: "POST",
      headers: t,
      body: n,
      keepalive: o,
      credentials: "omit",
      signal: i.signal
    });
  } finally {
    clearTimeout(s), o && (Kt -= r);
  }
}
let We = 0, Ye = 0, me = [], Pt = 0, Wn = null;
const Sn = /* @__PURE__ */ new Map();
let Ge = null, Ke = null, pr = null;
const mr = /* @__PURE__ */ new Set();
function $c(e) {
  return mr.add(e), () => mr.delete(e);
}
let Dt = !1;
function jc() {
  try {
    return x().flushIntervalMs ?? To;
  } catch {
    return To;
  }
}
function Ki(e) {
  let t = Sn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, Sn.set(e, t)), t;
}
function Ji(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (P("compression_failures"), { body: t, encoding: "" });
}
async function Qi(e) {
  return Ji(await Dc(e), e);
}
function zc(e) {
  return Ji(un(e), e);
}
const Xc = 64e3;
function hr(e, t, n) {
  if (e === ie)
    return {
      bytes: n ?? vn(
        t,
        Xc
      ),
      oversized: !1
    };
  const r = vn(
    t,
    bo + 1
  );
  return {
    bytes: r,
    oversized: r > bo
  };
}
let yr = null;
function Wc(e) {
  yr = e;
}
function Un(e) {
  P("transport_drops"), e === ie && yr && yr();
}
const Yc = "/v1/rum/ingest";
function ln(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: Nc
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
      (i) => i.type !== ie
    ),
    ...n.filter(
      (i) => i.type === ie
    )
  ], o = { room: Wi() };
  for (const i of r)
    gr(e, t, i, o);
}
function gr(e, t, n, r) {
  const o = ln([n]);
  if (o.length < r.room && Kc(e, o)) {
    r.room -= o.length;
    return;
  }
  const { body: i, encoding: s } = zc(o), a = { ...t };
  s ? a["Content-Encoding"] = s : delete a["Content-Encoding"];
  const c = $r(i, o);
  if (c < r.room) {
    r.room -= c, Kt += c, fetch(xt(e), {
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
        fetch(xt(e), {
          method: "POST",
          headers: a,
          body: i,
          credentials: "omit"
        })
      )
    ).catch(() => {
      P("exit_send_failures");
    }).finally(() => {
      Kt -= c;
    });
    return;
  }
  if (n.items.length > 1) {
    const l = Math.ceil(
      n.items.length / 2
    );
    gr(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, l)
      },
      r
    ), gr(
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
  fetch(xt(e), {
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
  const n = xt(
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
function Yn(e, t, n, r) {
  const o = n.length;
  if (Pt + o > Uc) {
    P("retry_drops"), r && Un(r);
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
  }), Pt += o, Zi();
}
function Zi() {
  if (Wn || me.length === 0)
    return;
  const e = me[0], t = Math.min(
    Fc * Math.pow(2, e.attempts),
    Bc
  );
  Wn = setTimeout(() => {
    Wn = null, es();
  }, t);
}
async function es() {
  for (; me.length > 0 && We < ji && Ye < zi; ) {
    const e = me.shift();
    if (Pt -= e.bytes, e.attempts++, e.attempts > Hc) {
      P("retry_drops"), e.batchKey && Un(e.batchKey);
      continue;
    }
    const t = e.bytes;
    We += t, Ye++;
    try {
      const { body: n, encoding: r } = await Qi(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await Gi(
        e.url,
        o,
        n,
        $r(n, e.body)
      );
      if (ns(i), Yi(i.status)) {
        me.unshift(e), Pt += e.bytes;
        break;
      }
    } catch {
      me.unshift(e), Pt += e.bytes;
      break;
    } finally {
      We -= t, Ye--;
    }
  }
  me.length > 0 && Zi();
}
function Jc() {
  Ge && (clearTimeout(Ge), Ge = null), Ke && (clearTimeout(Ke), Ke = null);
}
function jr() {
  const e = jc();
  Ge && clearTimeout(Ge), Ge = setTimeout(
    () => le(),
    e
  ), Ke || (Ke = setTimeout(
    () => {
      Ke = null, le();
    },
    e + qc
  ));
}
function zr(e, t, n) {
  const { bytes: r, oversized: o } = hr(
    e,
    t,
    n
  );
  if (o) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${r} bytes)`
    ), Un(e);
    return;
  }
  const i = Ki(e);
  if (i.items.push(t), i.bytesEstimate += r, !Dt && (i.items.length >= Vi || i.bytesEstimate >= $i)) {
    le();
    return;
  }
  jr();
}
function Qc(e, t, n, r) {
  const { bytes: o, oversized: i } = hr(
    e,
    n
  );
  if (i) {
    Un(e);
    return;
  }
  const s = Ki(e), a = s.upsertMap.get(t);
  if (a !== void 0) {
    const c = hr(
      e,
      s.items[a]
    ).bytes;
    s.items[a] = r ? r(s.items[a], n) : n, s.bytesEstimate += o - c;
  } else {
    const c = s.items.length;
    s.items.push(n), s.upsertMap.set(t, c), s.bytesEstimate += o;
  }
  if (!Dt && (s.items.length >= Vi || s.bytesEstimate >= $i)) {
    le();
    return;
  }
  jr();
}
function ts(e) {
  pr = e;
}
const Ao = ["events", "replay"];
function le(e = !1) {
  const t = x();
  if (e && pr && !Dt) {
    Dt = !0;
    try {
      pr();
    } catch {
    } finally {
      Dt = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    jr();
    return;
  }
  Jc();
  const n = pc(), r = [], o = Array.from(
    Sn.keys()
  ).sort((u, f) => {
    const p = Ao.indexOf(u), y = Ao.indexOf(f), h = p >= 0 ? p : 999, v = y >= 0 ? y : 999;
    return h - v;
  });
  let i = 0;
  for (const u of o) {
    const f = Sn.get(u);
    if (!f || f.items.length === 0) continue;
    u === ie && (i = f.bytesEstimate);
    const p = f.items.splice(0);
    f.upsertMap.clear(), f.bytesEstimate = 0;
    const y = p.map((h) => ({
      ...h,
      tags: n
    }));
    r.push({
      type: f.batchKey,
      items: y
    });
  }
  if (r.length === 0) return;
  const s = `${t.endpoint}${Yc}`, a = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    Gc(s, a, r);
    return;
  }
  const c = r.filter(
    (u) => u.type === ie
  ), l = r.filter(
    (u) => u.type !== ie
  );
  if (c.length > 0 && l.length > 0 && i >= Xi) {
    Gn(s, a, ln(l)), Gn(
      s,
      a,
      ln(c),
      ie
    );
    return;
  }
  Gn(
    s,
    a,
    ln(r),
    c.length > 0 ? ie : void 0
  );
}
async function Gn(e, t, n, r) {
  const o = n.length;
  if (We >= ji || Ye >= zi) {
    Yn(e, t, n, r);
    return;
  }
  We += o, Ye++;
  try {
    const { body: i, encoding: s } = await Qi(n), a = { ...t };
    s && (a["Content-Encoding"] = s);
    const c = await Gi(
      e,
      a,
      i,
      $r(i, n)
    );
    ns(c), Yi(c.status) && Yn(e, t, n, r);
  } catch {
    P("send_failures"), Yn(e, t, n, r);
  } finally {
    We -= o, Ye--, es();
  }
}
const _r = /* @__PURE__ */ new Map();
function ns(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && _r.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function Hn(e) {
  const t = _r.get(e);
  return t ? Date.now() >= t ? (_r.delete(e), !1) : !0 : !1;
}
let Nt = null, Ut = null, Ht = null, vr = null;
function Zc(e) {
  vr = e;
}
const rs = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function Io() {
  typeof document > "u" || (Nt = () => {
    document.visibilityState === "hidden" && le(!0);
  }, Ut = () => {
    for (const e of mr)
      try {
        e();
      } catch {
      }
    le(!0);
  }, Ht = (e) => {
    e.persisted && vr && vr();
  }, document.addEventListener(
    "visibilitychange",
    Nt
  ), window.addEventListener(
    rs,
    Ut
  ), window.addEventListener(
    "pageshow",
    Ht
  ));
}
function eu() {
  Nt && (document.removeEventListener(
    "visibilitychange",
    Nt
  ), Nt = null), Ut && (window.removeEventListener(
    rs,
    Ut
  ), Ut = null), Ht && (window.removeEventListener(
    "pageshow",
    Ht
  ), Ht = null);
}
const En = /* @__PURE__ */ new Map();
function tu(e, t) {
  En.set(e, t);
}
function nu() {
  return En.size === 0 ? {} : Object.fromEntries(En);
}
function ru() {
  En.clear();
}
const ou = 100, iu = 1e4, Re = /* @__PURE__ */ new Set();
let os = 0, Je = null;
function Xr(e) {
  for (const t of Re)
    try {
      t(e);
    } catch {
    }
}
const su = { kind: "dom" }, au = () => Xr(su);
function is() {
  Je || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Je = new MutationObserver(au), Je.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function wr() {
  Re.size > 0 || !Je || (Je.disconnect(), Je = null);
}
function ss() {
  const e = os++;
  return Xr({ kind: "start", index: e }), e;
}
function as(e) {
  Xr({ kind: "end", index: e });
}
function cu(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Re.add(t), is(), () => {
    Re.delete(t), wr();
  };
}
function cs(e, t, n = iu) {
  let r = null;
  const o = os;
  let i = 0, s = null, a = null, c = !1;
  const l = (p) => {
    c || (c = !0, s && clearTimeout(s), a && clearTimeout(a), Re.delete(f), wr(), t(p));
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
  function f(p) {
    if (p.kind !== "dom") {
      if (p.index < o) return;
      i = Math.max(0, i + (p.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Re.add(f), is(), u(), Number.isFinite(n) && (a = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    c = !0, s && clearTimeout(s), a && clearTimeout(a), Re.delete(f), wr();
  };
}
var he, Ft, us, Tn, ls = -1, on = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (ls = t.timeStamp, e(t));
  }), !0);
}, Wr = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, Fn = function() {
  var e = Wr();
  return e && e.activationStart || 0;
}, Ee = function(e, t) {
  var n = Wr(), r = "navigate";
  return ls >= 0 ? r = "back-forward-cache" : n && (document.prerendering || Fn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, Yr = function(e, t, n) {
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
}, fs = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, Gr = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, Kr = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, ze = -1, ko = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, bn = function(e) {
  document.visibilityState === "hidden" && ze > -1 && (ze = e.type === "visibilitychange" ? e.timeStamp : 0, uu());
}, Co = function() {
  addEventListener("visibilitychange", bn, !0), addEventListener("prerenderingchange", bn, !0);
}, uu = function() {
  removeEventListener("visibilitychange", bn, !0), removeEventListener("prerenderingchange", bn, !0);
}, Jr = function() {
  return ze < 0 && (ze = ko(), Co(), on((function() {
    setTimeout((function() {
      ze = ko(), Co();
    }), 0);
  }))), { get firstHiddenTime() {
    return ze;
  } };
}, Bn = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, Lo = [1800, 3e3], lu = function(e, t) {
  t = t || {}, Bn((function() {
    var n, r = Jr(), o = Ee("FCP"), i = Yr("paint", (function(s) {
      s.forEach((function(a) {
        a.name === "first-contentful-paint" && (i.disconnect(), a.startTime < r.firstHiddenTime && (o.value = Math.max(a.startTime - Fn(), 0), o.entries.push(a), n(!0)));
      }));
    }));
    i && (n = Te(e, o, Lo, t.reportAllChanges), on((function(s) {
      o = Ee("FCP"), n = Te(e, o, Lo, t.reportAllChanges), fs((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, fu = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = Kr(e), document.visibilityState === "hidden" ? e() : (n = t(e), Gr(e)), n;
}, Mo = [2500, 4e3], Kn = {}, du = function(e, t) {
  t = t || {}, Bn((function() {
    var n, r = Jr(), o = Ee("LCP"), i = function(c) {
      t.reportAllChanges || (c = c.slice(-1)), c.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - Fn(), 0), o.entries = [l], n());
      }));
    }, s = Yr("largest-contentful-paint", i);
    if (s) {
      n = Te(e, o, Mo, t.reportAllChanges);
      var a = Kr((function() {
        Kn[o.id] || (i(s.takeRecords()), s.disconnect(), Kn[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(c) {
        addEventListener(c, (function() {
          return fu(a);
        }), { once: !0, capture: !0 });
      })), Gr(a), on((function(c) {
        o = Ee("LCP"), n = Te(e, o, Mo, t.reportAllChanges), fs((function() {
          o.value = performance.now() - c.timeStamp, Kn[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, Ro = [800, 1800], pu = function e(t) {
  document.prerendering ? Bn((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, mu = function(e, t) {
  t = t || {};
  var n = Ee("TTFB"), r = Te(e, n, Ro, t.reportAllChanges);
  pu((function() {
    var o = Wr();
    o && (n.value = Math.max(o.responseStart - Fn(), 0), n.entries = [o], r(!0), on((function() {
      n = Ee("TTFB", 0), (r = Te(e, n, Ro, t.reportAllChanges))(!0);
    })));
  }));
}, bt = { passive: !0, capture: !0 }, hu = /* @__PURE__ */ new Date(), Oo = function(e, t) {
  he || (he = t, Ft = e, us = /* @__PURE__ */ new Date(), ps(removeEventListener), ds());
}, ds = function() {
  if (Ft >= 0 && Ft < us - hu) {
    var e = { entryType: "first-input", name: he.type, target: he.target, cancelable: he.cancelable, startTime: he.timeStamp, processingStart: he.timeStamp + Ft };
    Tn.forEach((function(t) {
      t(e);
    })), Tn = [];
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
        removeEventListener("pointerup", o, bt), removeEventListener("pointercancel", i, bt);
      };
      addEventListener("pointerup", o, bt), addEventListener("pointercancel", i, bt);
    })(t, e) : Oo(t, e);
  }
}, ps = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, yu, bt);
  }));
}, xo = [100, 300], gu = function(e, t) {
  t = t || {}, Bn((function() {
    var n, r = Jr(), o = Ee("FID"), i = function(c) {
      c.startTime < r.firstHiddenTime && (o.value = c.processingStart - c.startTime, o.entries.push(c), n(!0));
    }, s = function(c) {
      c.forEach(i);
    }, a = Yr("first-input", s);
    n = Te(e, o, xo, t.reportAllChanges), a && (Gr(Kr((function() {
      s(a.takeRecords()), a.disconnect();
    }))), on((function() {
      var c;
      o = Ee("FID"), n = Te(e, o, xo, t.reportAllChanges), Tn = [], Ft = -1, he = null, ps(addEventListener), c = i, Tn.push(c), ds();
    })));
  }));
};
const _u = 3e3;
let Jt = null, ms = (e) => e.href, g = null, ae = null, An = [];
function In() {
  return typeof performance < "u" ? performance.now() : 0;
}
function vu() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Bt(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function hs(e, t, n) {
  const r = ee(), o = ge(window.location.pathname);
  return {
    id: Ae(),
    sessionId: r,
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: ms(window.location),
    urlPath: o,
    // Every view of the tab starts here, the first of a page load too.
    previousPath: r ? oc(o) : "",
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
function yt(e) {
  if (!Jt || !e.sessionId || e.closed) return;
  const t = ki(e.sessionId);
  t !== null && (e.endEpoch = Math.min(e.endEpoch ?? 1 / 0, Eu(e, t)), e.active = !1, e.closed = !0, e.cancelIdle && (e.cancelIdle(), e.cancelIdle = null), g === e && (g = null)), e.seq++, Jt(Su(e), e.sessionId);
}
function Sr() {
  ae && (clearTimeout(ae), ae = null), g && yt(g);
}
function Qt() {
  ae || !g || (ae = setTimeout(() => {
    ae = null, g && yt(g);
  }, _u));
}
const Tu = 5 * 6e4, qt = /* @__PURE__ */ new Map();
function bu(e) {
  const t = Date.now();
  for (const [n, r] of qt) r.until <= t && qt.delete(n);
  qt.set(e.id, { v: e, until: t + Tu });
}
function kn() {
  const e = g;
  e && (bu(e), e.cancelIdle && e.cancelIdle(), ae && (clearTimeout(ae), ae = null), e.active = !1, e.endEpoch = Date.now(), yt(e), g = null);
}
function ys(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = cs(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, g !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), Sr());
    },
    1 / 0
  );
}
function Cn(e, t, n) {
  kn();
  const r = hs(e, t, n);
  r.sessionId && (g = r, yt(r), ys(r));
}
function Qr() {
  return (g == null ? void 0 : g.id) ?? "";
}
function gs() {
  return (g == null ? void 0 : g.url) ?? "";
}
function _s() {
  return (g == null ? void 0 : g.urlPath) ?? "";
}
function Au(e) {
  const t = typeof e.view_id == "string" ? e.view_id : "";
  let n = g, r = !1;
  if (t && (n == null ? void 0 : n.id) !== t) {
    const o = qt.get(t);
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
    r ? yt(n) : Qt();
  }
}
function Iu(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function Jn(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), An.push(() => r.disconnect());
    } catch {
    }
}
function ku(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function Cu() {
  Jn("layout-shift", (t) => {
    const n = g;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (ku(n, o.value, o.startTime), r = !0);
    r && Qt();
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
    r && Qt();
  };
  Jn("event", e, { durationThreshold: 40 }), Jn("first-input", e);
}
function Lu(e) {
  const t = (o, i) => {
    g !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, g === e && Qt());
  };
  try {
    du((o) => t("lcp", o.value)), lu((o) => t("fcp", o.value)), mu((o) => t("ttfb", o.value)), gu((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    Iu(e) ? g === e && Qt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Qe = "", fn = !1;
function $e() {
  const e = Bt(window.location);
  e !== Qe && (Qe = e, Cn("route_change", Date.now(), In()));
}
function Mu(e, t) {
  if (typeof window > "u") return;
  vs(), fn = !1, Jt = e, ms = t, Qe = Bt(window.location);
  const n = vu(), r = hs("initial_load", n, 0);
  r.sessionId && (g = r, yt(r), ys(r), Lu(r)), Cu();
  const o = history.pushState, i = history.replaceState;
  history.pushState = function(...u) {
    o.apply(this, u), $e();
  }, history.replaceState = function(...u) {
    i.apply(this, u), $e();
  }, window.addEventListener("popstate", $e), window.addEventListener("hashchange", $e);
  const s = () => {
    const u = g;
    if (document.visibilityState === "hidden") {
      if (u) {
        const f = Date.now();
        u.hiddenAt === void 0 && (u.hiddenAt = f), u.hiddenSince === void 0 && (u.hiddenSince = f);
      }
      Sr();
      return;
    }
    !u || u.hiddenSince === void 0 || (ki(u.sessionId) !== null && Sr(), u.hiddenSince = void 0);
  };
  document.addEventListener("visibilitychange", s);
  const a = () => {
    kn(), fn = !0;
  };
  window.addEventListener("pagehide", a);
  const c = (u) => {
    u.persisted && (fn = !1, Qe = Bt(window.location), Cn("bf_cache", Date.now(), In()));
  };
  window.addEventListener("pageshow", c);
  const l = Ya((u) => {
    g && g.sessionId === u && kn(), Qe = Bt(window.location), Cn("route_change", Date.now(), In());
  });
  An.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", $e), window.removeEventListener("hashchange", $e), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", a), window.removeEventListener("pageshow", c), l();
  });
}
function Ru() {
  g || fn || !Jt || typeof window > "u" || (Qe = Bt(window.location), Cn("route_change", Date.now(), In()));
}
function vs() {
  kn(), qt.clear();
  for (const e of An) e();
  An = [], Jt = null, g = null;
}
const Ou = 3, xu = 1e3;
let lt = null, J = null;
const ce = [], Zr = [];
let dn = null;
function Pu() {
  for (let e = ce.length - 1; e >= 0; e--)
    if (!ce[e].done) return ce[e].id;
  return "";
}
function Du(e) {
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
function ws(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function Nu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : ws(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Po(e, t, n = 1, r = !1) {
  if (!lt) return;
  const o = Nu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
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
  lt(s);
}
function Ln() {
  const e = J;
  if (J = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= Ou && !o) {
      const i = e.clicks[0], s = e.clicks.some(ws);
      for (const a of e.clicks.slice(1))
        i.errorCount += a.errorCount, i.resourceCount += a.resourceCount, i.longTaskCount += a.longTaskCount, i.hadActivity = i.hadActivity || a.hadActivity;
      Po(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Po(i, !1);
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
  Vt.add(r), r.poll = setInterval(() => {
    t() && (clearInterval(r.poll), Vt.delete(r), n());
  }, 50), Zr.push(() => {
    clearInterval(r.poll), Vt.delete(r);
  });
}
const Vt = /* @__PURE__ */ new Set();
function Uu() {
  const e = Date.now();
  for (const t of ce)
    t.done || (t.hadActivity = !0, t.userInput = eo >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  J && Ln();
  for (const t of [...Vt])
    t.poll && clearInterval(t.poll), Vt.delete(t), t.flush();
}
function Hu(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function Fu() {
  var e;
  try {
    const t = (e = window.getSelection) == null ? void 0 : e.call(window);
    return !!t && !t.isCollapsed && t.toString().length > 0;
  } catch {
    return !1;
  }
}
const Bu = (
  // Text fields take the caret without changing the page; checkboxes,
  // radios and buttons must change something, so they stay candidates.
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]),textarea,select,[contenteditable],[contenteditable] *,canvas,a[href],a[href] *'
), qu = 10;
function ke(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function wt(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function Vu(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!_n(i)) return ke($t(i));
  }
  if (e.tagName === "INPUT") {
    const i = wt(e, "type");
    if (i === "button" || i === "submit" || i === "reset")
      return ke(e.value ?? "");
  }
  const n = wt(e, "role");
  if (["BUTTON", "LABEL", "A"].includes(e.tagName) || n === "button" || n === "link") {
    const i = ke($t(e));
    if (i) return i;
  }
  const r = wt(e, "aria-label");
  if (r) return ke(r);
  const o = wt(e, "aria-labelledby");
  if (o) {
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !_n(s)).map((s) => $t(s)).join(" ");
    if (i.trim()) return ke(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = wt(e, i);
    if (s) return ke(s);
  }
  return "";
}
function $u(e) {
  for (const t of [Vu, (n) => ke($t(n))]) {
    let n = e;
    for (let r = 0; n && r <= qu && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = _n(n) ? "" : t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const ju = wi + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", zu = /* @__PURE__ */ new Set([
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
function $t(e, t = 200) {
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
          c = a.matches(ju);
        } catch {
          c = !0;
        }
        if (c) {
          o();
          continue;
        }
        const l = zu.has(a.tagName);
        if (l && o(), !i(a)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let eo = 0, Mn = !1, pn = null, mn = null;
function Rn() {
  pn && pn(), pn = null, mn && clearTimeout(mn), mn = null;
}
function Do(e) {
  Wu(e), Rn(), Mn = !1, pn = cu(() => {
    Mn = !0;
  }), mn = setTimeout(Rn, 1e3);
}
function Ss(e) {
  const t = el(e), n = Ju(e), r = n === null && _n(e), o = n === null && !r ? $u(e) : null, i = (o == null ? void 0 : o.el) ?? e, s = i.tagName.toLowerCase(), a = n ?? (o ? $t(i).slice(0, 200) : ""), c = n !== null ? `${s}[${n}]` : o ? `${s}[${o.name}]` : Zu(e, s);
  return { selector: t, text: a, targetName: c };
}
const Xu = 10;
let De = null;
function Wu(e) {
  De = null;
  const t = e == null ? void 0 : e.target;
  !e || !t || typeof t.tagName != "string" || e.isPrimary === !1 || (e.button ?? 0) !== 0 || (De = {
    target: t,
    pointerId: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    // The page of the press, which a route change on release must not move.
    viewId: Qr(),
    viewUrl: gs(),
    viewPath: _s(),
    clicked: !1
  });
}
function No(e) {
  const t = De;
  if (!t || e.pointerId !== t.pointerId || Math.hypot(e.clientX - t.x, e.clientY - t.y) < Xu) return;
  const n = Date.now();
  setTimeout(() => {
    t.clicked || Yu(t, n);
  }, 0);
}
function Uo() {
  De = null;
}
function Yu(e, t) {
  if (!lt) return;
  const { selector: n, text: r, targetName: o } = Ss(e.target);
  lt({
    event_type: "action",
    // Dated at the release, as a click is.
    timestamp: new Date(t).toISOString(),
    action_id: Ae(),
    action_type: "drag",
    action_target: o,
    action_selector: n,
    action_text: r,
    action_name: o,
    action_frustration_types: "",
    is_frustration: 0,
    action_loading_time_ms: 0,
    action_error_count: 0,
    action_resource_count: 0,
    action_long_task_count: 0,
    action_click_count: 0,
    view_id: e.viewId,
    ...e.viewUrl && { view_url: e.viewUrl },
    view_url_path: e.viewPath,
    click_x: e.x,
    click_y: e.y,
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight
  });
}
let St = null;
function Gu(e) {
  const t = e.target;
  if (!t || typeof t.tagName != "string") return;
  if (St && t === St) {
    St = null;
    return;
  }
  const n = typeof t.closest == "function" ? t.closest("label") : null;
  if (n) {
    const l = n.control ?? (n.htmlFor ? document.getElementById(n.htmlFor) : null);
    l && l !== t && (St = l, setTimeout(() => {
      St = null;
    }, 0));
  }
  De && (De.clicked = !0);
  const r = Mn;
  Mn = !1, Rn();
  const { selector: o, text: i, targetName: s } = Ss(t), a = {
    id: Ae(),
    startMs: Date.now(),
    viewId: Qr(),
    viewUrl: gs(),
    viewPath: _s(),
    target: s,
    selector: o,
    text: i,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !Qu(Hu(t), Bu),
    selected: Fu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  ce.push(a), Zr.push(
    cs(a.startMs, (l) => {
      a.hadActivity = l.hadActivity || r, a.userInput = eo >= a.startMs, a.loadingTimeMs = l.endMs !== null && !l.timedOut ? Math.max(0, l.endMs - a.startMs) : 0, a.done = !0;
    })
  ), J && J.selector === o ? J.clicks.push(a) : (Ln(), J = { selector: o, clicks: [a], timer: null });
  const c = J;
  c.timer && clearTimeout(c.timer), c.timer = setTimeout(() => {
    J === c && Ln();
  }, xu);
}
function Ku(e) {
  if (typeof document > "u") return;
  Es(), lt = e;
  const t = (o) => Gu(o), n = () => {
    eo = Date.now();
  }, r = $c(Uu);
  document.addEventListener("pointerdown", Do, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("pointerup", No, { capture: !0, passive: !0 }), document.addEventListener("pointercancel", Uo, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), dn = () => {
    r(), Rn(), document.removeEventListener("pointerdown", Do, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("pointerup", No, {
      capture: !0
    }), document.removeEventListener("pointercancel", Uo, {
      capture: !0
    }), De = null, document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function Es() {
  J && Ln();
  for (const e of Zr.splice(0)) e();
  ce.splice(0), dn && dn(), dn = null, lt = null;
}
const Ho = ["data-oodle-action-name", "data-dd-action-name"];
function Ju(e) {
  try {
    const t = Ho.map((o) => `[${o}]`).join(","), n = typeof e.closest == "function" ? e.closest(t) : null, r = Ho.map((o) => {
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
function Qu(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function Zu(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function el(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const Ze = "[REDACTED]", tl = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, nl = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function Ts(e, t, n) {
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
function bs(e) {
  return Ts(
    tl,
    (t) => t.toLowerCase(),
    e
  );
}
function As(e) {
  return Ts(
    nl,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function rl(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const ol = /\b\d(?:[ -]?\d){12,18}\b/g;
function il(e) {
  return e.replace(ol, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && rl(n) ? Ze : t;
  });
}
function Er(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const a = Er(s, t, n + 1);
      return a === void 0 ? s : (r = !0, a);
    });
    return r ? i : void 0;
  }
  const o = /* @__PURE__ */ Object.create(null);
  for (const [i, s] of Object.entries(e)) {
    if (t(i) && s !== null && s !== "") {
      o[i] = Ze, r = !0;
      continue;
    }
    const a = Er(s, t, n + 1);
    a === void 0 ? o[i] = s : (o[i] = a, r = !0);
  }
  return r ? o : void 0;
}
const Qn = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, sl = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function al(e, t) {
  let n = "", r = 0;
  Qn.lastIndex = 0;
  let o;
  for (; (o = Qn.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${Ze}"`;
    const a = sl.exec(s);
    if (!a)
      return s[0] === '"' ? n + e.slice(r, i) + `"${Ze}"` : n + e.slice(r);
    a[1] === '""' || a[1] === "null" || (n += e.slice(r, i) + `"${Ze}"`, r = i + a[1].length, Qn.lastIndex = r);
  }
  return n + e.slice(r);
}
function cl(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function ul(e, t) {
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
      const s = Er(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = al(e, t);
  } else if (cl(n))
    try {
      const o = new URLSearchParams(e);
      let i = !1;
      if (o.forEach((s, a) => {
        t(a) && s && (i = !0);
      }), i) {
        const s = new URLSearchParams();
        o.forEach((a, c) => {
          s.append(c, t(c) && a ? Ze : a);
        }), r = s.toString();
      }
    } catch {
    }
  return il(r);
}
const ll = 50, Fo = 200, Bo = /* @__PURE__ */ new Map();
function fl(e) {
  let t = Bo.get(e);
  return t || (t = {
    tokens: Fo,
    lastRefill: Date.now(),
    rate: ll,
    burst: Fo
  }, Bo.set(e, t)), t;
}
function dl(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function pl(e) {
  const t = fl(e);
  return dl(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let Tr = null, br = null;
function cd(e, t) {
  Tr = e, br = t;
}
const ml = "00000000000000000000000000000000";
function Is() {
  if (!Tr || !br) return null;
  try {
    const e = Tr.getSpan(
      br.active()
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
  blockSelector: ma
}, yl = 2, gl = 3, _l = 0, vl = 5, wl = 2, Sl = 3, jt = "***", ks = "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==", Cs = /* @__PURE__ */ new Set([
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
  return n === "STYLE" || !bl(t, n) ? e : n === "OPTION" ? /\S/.test(e) ? jt : e : Tl(e);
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
    e.value && !i && (t === "OPTION" ? delete e.value : e.value = jt), delete e.checked, delete e.selected;
  }
  if (n === "mask")
    for (const i of Object.keys(e)) {
      const s = e[i];
      !s || typeof s != "string" || El.has(i) || (i === "title" || i === "alt" || i === "placeholder" ? e[i] = jt : t === "IMG" && (i === "src" || i === "srcset") ? e[i] = Al(o()) : t === "SOURCE" && (i === "src" || i === "srcset") ? e[i] = ks : (t === "A" && i === "href" || t === "IFRAME" && i === "srcdoc" || i.startsWith("data-")) && (e[i] = jt));
    }
}
function qo(e, t, n, r, o) {
  const i = [{ node: e, level: t, parentTag: n }];
  for (; i.length; ) {
    const { node: s, level: a, parentTag: c } = i.pop();
    let l = a, u = c;
    if (s.type === wl) {
      u = String(s.tagName).toUpperCase();
      const f = s.attributes ?? {}, p = (y) => f[y];
      o ? l !== "hidden" && (l = di(u, p) ?? l) : l = hi(l, p), Rs(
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
const Zn = (e) => {
  var t;
  return String(((t = (e == null ? void 0 : e.nodeType) === 1 ? e : e == null ? void 0 : e.host) == null ? void 0 : t.tagName) ?? "").toUpperCase();
};
function Il(e, t, n) {
  var i, s;
  const r = e.data;
  if (e.type === yl) {
    if (!(r != null && r.node)) return;
    qo(r.node, n ? "mask" : "allow", "", t, n);
    return;
  }
  if (e.type !== gl || !r) return;
  const o = (a) => a ? n ? mi(a) ?? "mask" : ha(a) : "mask";
  if (r.source === vl) {
    const a = t(r.id);
    Ls(o(a)) && (r.text && (r.text = jt), r.isChecked = !1);
    return;
  }
  if (r.source === _l) {
    for (const a of r.adds ?? []) {
      const c = ((i = t(a.node.id)) == null ? void 0 : i.parentNode) ?? t(a.parentId);
      qo(a.node, o(c), Zn(c), t, n);
    }
    for (const a of r.texts ?? []) {
      const c = t(a.id);
      a.value && (a.value = Ms(
        a.value,
        o(c),
        Zn(c == null ? void 0 : c.parentNode)
      ));
    }
    for (const a of r.attributes ?? []) {
      const c = t(a.id), l = Zn(c);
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
const Vo = 100, kl = 10, $o = 5e3, Cl = 3, Ll = 0;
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
        const p = f.getNode(c), y = p && p.closest ? p.closest("svg") : null;
        if (y) {
          const h = f.getId(y);
          h !== -1 && (u = h);
        }
      } catch {
      }
    return r.size < $o && r.set(c, u), u;
  }
  function s(c) {
    const l = i(c), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= $o)
        return !0;
      f = {
        tokens: Vo,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const p = (u - f.lastRefillMs) / 1e3;
    return p > 0 && (f.tokens = Math.min(
      Vo,
      f.tokens + p * kl
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function a(c) {
    var h, v, k;
    if (c.type !== Cl)
      return { event: c, dropped: 0 };
    const l = c.data;
    if (!l || l.source !== Ll || !l.attributes || l.attributes.length === 0)
      return { event: c, dropped: 0 };
    const u = l.attributes.length, f = l.attributes.filter(
      (C) => s(C.id)
    ), p = u - f.length;
    return p === 0 ? { event: c, dropped: 0 } : (l.attributes = f, {
      event: f.length > 0 || (((h = l.adds) == null ? void 0 : h.length) ?? 0) > 0 || (((v = l.removes) == null ? void 0 : v.length) ?? 0) > 0 || (((k = l.texts) == null ? void 0 : k.length) ?? 0) > 0 ? c : null,
      dropped: p
    });
  }
  return { throttle: a, reset: o };
}
const jo = 1, er = 2;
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
    if (r[a] !== er)
      for (i.push(a); i.length > 0; ) {
        const c = i[i.length - 1];
        if (r[c] === er) {
          i.pop();
          continue;
        }
        if (r[c] === jo) {
          r[c] = er, o.push(e[c]), i.pop();
          continue;
        }
        r[c] = jo;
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
let hn = !1, _e = [], et = null, tt = null, On = !1, tr = !1, Ar = null;
function ud(e) {
  return (t, n) => {
    if (!hn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = _e[_e.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      _e.push({ cb: e, records: t, observer: n });
    Dl();
  };
}
function ft() {
  if (Ps(), !tr) {
    tr = !0;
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
      tr = !1;
    }
  }
}
function Pl() {
  Ps(), _e = [];
}
function xs(e, t) {
  if (Ar = e ? t ?? null : null, e !== hn) {
    if (!e) {
      ft(), Ul(), hn = !1;
      return;
    }
    hn = !0, Nl();
  }
}
function Dl() {
  if (!(et !== null || tt !== null)) {
    if (typeof requestIdleCallback == "function") {
      et = requestIdleCallback(
        () => {
          et = null, ft();
        },
        { timeout: Ol }
      );
      return;
    }
    tt = setTimeout(() => {
      tt = null, ft();
    }, xl);
  }
}
function Ps() {
  et !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(et), et = null), tt !== null && (clearTimeout(tt), tt = null);
}
function Ds(e) {
  if (_e.length !== 0) {
    if (Ar) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && Ar(n)) return;
      } catch {
      }
    }
    ft();
  }
}
const Ns = {
  capture: !0,
  passive: !0
};
function Nl() {
  if (!On && !(typeof window > "u")) {
    for (const e of Os)
      window.addEventListener(
        e,
        Ds,
        Ns
      );
    On = !0;
  }
}
function Ul() {
  if (On) {
    for (const e of Os)
      window.removeEventListener(
        e,
        Ds,
        Ns
      );
    On = !1;
  }
}
const zo = "replay", Hl = 200, Fl = 6e4, Bl = 5e3, ql = 8e6, Us = 2, Vl = 3, $l = 4, jl = 0, Xo = 3e3, Hs = 5e3, zl = 3, Xl = 3e4, Wl = 5e3, Yl = 16, Gl = 100, Kl = 4, Jl = 30, Wo = 32, Yo = 250, Ql = 36e4;
function Zl() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const ef = 3e5, tf = 9e5, nf = 1e3;
let ue = null, z = null, Et = null, dt = [], pt = 0, Ce = "", Fs = "", to = !1, Bs = 0, nr = "", se = 0, Oe = Date.now(), fe = !1, Zt = 0, Le = null, Ne = !1, nt = null, qs = 0, re = [], G = 0, rt = null, ye = null, Ue = 0, en = 0, ot = null;
function be() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const no = Ml(
  () => (ue == null ? void 0 : ue.mirror) ?? null
);
let it = null, Me = null, st = !1, tn = !1, ro = 0, yn = null, V = null;
function rf() {
  rt && (clearTimeout(rt), rt = null), ye && (ye(), ye = null);
}
function Ir(e, t) {
  rf();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    Jl
  ) : null, r = e ? be() + (n ?? Kl) : Number.POSITIVE_INFINITY;
  for (; G < re.length; ) {
    const o = Math.min(
      G + Wo,
      re.length
    );
    for (; G < o; )
      kr(
        re[G++]
      );
    if (be() >= r) break;
  }
  if (G >= re.length) {
    re = [], G = 0;
    return;
  }
  G >= Wo * 8 && (re = re.slice(G), G = 0), Vs();
}
function xn() {
  Ir(!1);
}
function Vs() {
  if (!rt) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ye = null, Ir(!0, t);
        },
        { timeout: Gl }
      );
      ye = () => cancelIdleCallback(e);
    }
    rt = setTimeout(() => {
      rt = null, ye && (ye(), ye = null), Ir(!0);
    }, Yl);
  }
}
function nn(e = !1) {
  if (Ne = !0, nt) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Oe, r = Math.max(
      0,
      Hs - n
    ), o = Date.now() - qs, i = Math.max(
      0,
      Wl - o
    );
    t = Math.max(
      r,
      i
    );
  }
  nt = setTimeout(() => {
    nt = null, of();
  }, t);
}
function of() {
  if (!Ne || !ue || !z || fe) return;
  Zt++;
  const e = Ue > Yo ? 1 : zl;
  if (Zt > e) {
    lf();
    return;
  }
  qs = Date.now(), se = 0, Oe = Date.now();
  try {
    $s(), P("replay_rebases"), Ue > Yo && P(
      "replay_expensive_snapshots"
    );
  } catch {
    ht(), mt();
  }
}
function $s() {
  if (!ue) return;
  ft();
  const e = be();
  ue.takeFullSnapshot(!0), Ue = be() - e, Di(Ue);
}
function sf() {
  ot || en !== 0 && (Date.now() - en <= Ql || (ot = setTimeout(() => {
    if (ot = null, !(!ue || !z) && !(fe || Ne))
      try {
        $s();
      } catch {
        ht(), mt();
      }
  }, 0)));
}
function af() {
  ot && (clearTimeout(ot), ot = null);
}
function Go() {
  P("replay_events_dropped");
}
function js() {
  if (Ce) return !1;
  Ce = ee(), Bs = tc(), Fs = Za() ? "" : Ci();
  const e = nr !== "" && nr !== Ce;
  return nr = Ce, e;
}
function sn() {
  if (uf(), dt.length === 0) return;
  if (Hn(zo)) {
    cf(), zs();
    return;
  }
  js();
  const e = Ce, t = Bs, n = Fs, r = dt.splice(0), o = pt;
  pt = 0, Ce = "", to = !0, zr(
    zo,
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
function cf() {
  pt <= ql || (P(
    "replay_events_dropped",
    dt.length
  ), dt.length = 0, pt = 0, nn());
}
let at = null;
function uf() {
  at && (clearTimeout(at), at = null);
}
function zs() {
  if (at) return;
  const e = x().replayFlushIntervalMs ?? Bl;
  at = setTimeout(() => {
    at = null, sn();
  }, e);
}
function kr(e) {
  !Ce && !ee() || (js() && e.type !== Us && nn(!0), dt.push(e), pt += vn(e), dt.length >= Hl || pt >= Fl ? sn() : zs());
}
function lf() {
  fe = !0, P("replay_overload_pauses"), ht(), Le && clearTimeout(Le), Le = setTimeout(() => {
    Le = null, fe = !1, Zt = 0, se = 0, Oe = Date.now(), !st && !tn && V && mt();
  }, Xl);
}
function ff(e) {
  if (fe) return;
  if (e.type === Us) {
    xn(), Ne = !1, en = Date.now(), se = 0, Oe = Date.now(), kr(e);
    return;
  }
  if (e.type === $l) {
    const o = e.data;
    typeof o.href == "string" && (o.href = Aa(o.href));
  }
  if (e.type !== Vl) {
    xn(), kr(e);
    return;
  }
  if (Ne) {
    Go(), nn();
    return;
  }
  sf();
  const t = e.data;
  t && t.source === jl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = Rl(t.adds));
  const n = Date.now();
  n - Oe > Hs && (se <= Xo && (Zt = 0), se = 0, Oe = n);
  const r = no.throttle(e);
  if (r.dropped > 0 && P(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (se++, se > Xo) {
      Go(), nn();
      return;
    }
    re.push(r.event), Vs();
  }
}
async function mt() {
  if (V && !fe && !z)
    return Et || (Et = df().finally(
      () => {
        Et = null;
      }
    ), Et);
}
async function df() {
  if (!V) return;
  const { record: e } = await import("./rrweb-Cn5wtsLa.js");
  if (!V || fe || z) return;
  ue = e, Ne = !1, se = 0, Oe = Date.now(), no.reset(), en = 0, xs(
    x().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = be();
  z = e({
    sampling: {
      // Recording mousemove on iOS blocks the main
      // thread badly enough that Safari stalls, so it
      // is off rather than merely sampled there.
      mousemove: Zl() ? !1 : 50,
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
          V.privacyLevel === "mask-strict"
        ), ff(r);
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
    ...V.privacyLevel === "mask-strict" ? hl : {
      maskAllInputs: V.maskAllInputs,
      maskInputOptions: V.maskInputOptions,
      maskTextFn: V.maskTextContent ? () => "•••" : void 0,
      blockSelector: _i,
      maskTextSelector: vi
    },
    recordCrossOriginIframes: !1
  }) ?? null, z && t && (Ue = be() - n, Di(Ue)), setTimeout(() => sn(), 200);
}
function ht() {
  af(), xs(!1), z && (z(), z = null), Pl(), nt && (clearTimeout(nt), nt = null), Ne = !1, xn(), sn();
}
function pf() {
  const e = x(), t = e.replayIdlePauseMs ?? ef, n = e.replayIdleExpireMs ?? tf;
  it && clearTimeout(it), Me && (clearTimeout(Me), Me = null), it = setTimeout(() => {
    st = !0, ht();
  }, t), Me = setTimeout(() => {
    tn = !0, ht();
  }, n);
}
function gn() {
  ro = be(), pf();
}
function mf() {
  if (tn) {
    if (!Mi()) return;
    tn = !1, st = !1, mt(), gn();
    return;
  }
  if (st) {
    st = !1, mt(), gn();
    return;
  }
  be() - ro >= nf && gn();
}
function hf() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => mf(), n = { passive: !0, capture: !0 };
  for (const r of e)
    window.addEventListener(r, t, n);
  yn = () => {
    for (const r of e)
      window.removeEventListener(
        r,
        t,
        n
      );
  };
}
function yf() {
  yn && (yn(), yn = null), it && (clearTimeout(it), it = null), Me && (clearTimeout(Me), Me = null);
}
function gf() {
  ft(), xn(), sn();
}
async function _f() {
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
  }, Wc(() => {
    z && nn();
  }), ts(gf), await mt(), hf(), gn();
}
function vf() {
  return z !== null && !fe;
}
function wf() {
  return to;
}
function Sf() {
  ht(), yf(), ts(null), Le && (clearTimeout(Le), Le = null), st = !1, tn = !1, ro = 0, fe = !1, to = !1, Zt = 0, se = 0, Ue = 0, en = 0, re = [], G = 0, no.reset(), V = null, ue = null;
}
let H = [], oe = null;
const Ef = [
  "error",
  "action",
  "console",
  "resource"
];
function Tf(e) {
  return Ef.includes(e) && (Hn(e) || !pl(e)) ? (P("events_rate_limited"), !0) : !1;
}
function Xs(e, t) {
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
function bf() {
  if (!oe) {
    const e = navigator.userAgent;
    oe = {
      device_type: ed(e),
      browser_name: td(e),
      browser_version: nd(e),
      os_name: rd(e),
      os_version: od(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function Af() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function Ws(e) {
  bf();
  const t = ic(), n = nu(), r = x(), o = e ?? ee(), i = {
    event_id: Ae(),
    session_id: o,
    tab_id: Ci(),
    view_id: Qr(),
    action_id: Pu(),
    ...La(
      Pi(),
      ac(),
      cc()
    ),
    user_status: uc(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: Xs(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: ge(window.location.pathname),
    referrer_url: Ia(document.referrer),
    device_type: oe.device_type,
    browser_name: oe.browser_name,
    browser_version: oe.browser_version,
    os_name: oe.os_name,
    os_version: oe.os_version,
    user_agent: Ca() ? oe.user_agent : "",
    language: oe.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: vf() && wf() ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function If(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const Ys = "events", kf = ["session_id", "event_type", "timestamp"];
let Ko = !1;
function Gs(e) {
  const t = x().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of kf) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (oa(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return Ko || (Ko = !0, Mr(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function Ks(e) {
  ec() && (e.session_is_new = 1);
}
function N(e) {
  if (!ee() || !Li() || Hn("events")) return;
  Ru();
  const t = e(), n = t.event_type;
  if (Tf(n)) return;
  n === "resource" && Vf(t), xi(n), Au(t), Du(t);
  const r = { ...Ws(), ...t };
  Ks(r);
  const o = Gs(r);
  o && zr(Ys, o);
}
function oo(e) {
  If(
    () => N(e)
  );
}
function Cf(e, t) {
  if (!Li() || Hn("events")) return;
  e.view_update_seq === 1 && xi("view");
  const n = {
    ...Ws(t),
    ...e,
    action_id: "",
    connection_type: Af(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === ee() && Ks(n);
  const r = Gs(n);
  r && Qc(
    Ys,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, a = o;
      return a.view_is_new === 1 && (s.view_is_new = 1), a.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function Lf(e) {
  N(() => e);
}
function Mf() {
  Mu(
    Cf,
    (e) => Xs(e, x().viewUrlQueryParams)
  ), Ku(Lf), Rf(), Df(), Hf(), Yf(), Gf(), Kf(), Jf();
}
function Rf() {
  const e = (n) => {
    N(() => {
      var i, s, a;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: Wt(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: xr(
          ((a = n.error) == null ? void 0 : a.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => Qs(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), Cr = !0, H.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), Cr = !1;
  });
}
let Cr = !1;
const Jo = /* @__PURE__ */ new WeakSet(), Js = /* @__PURE__ */ new WeakSet();
function Qs(e) {
  e !== null && typeof e == "object" && (Jo.has(e) || (Jo.add(e), Js.has(e))) || N(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: Wt(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: xr((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let Qo = !1;
function ld() {
  const e = globalThis.Zone;
  if (Qo || !e || typeof e.__symbol__ != "function")
    return;
  Qo = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (Cr)
      try {
        Qs(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function Zs(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const ct = 8192;
function Of(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${ct} bytes omitted]`;
}
function xf(e) {
  if (typeof e == "string") return e;
  if (Zs(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (vn(
    e,
    ct + 1
  ) > ct)
    return Of(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function Pf(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= ct) break;
    t && (t += " "), t += xf(n);
  }
  return t.length > ct ? t.slice(0, ct) + "… [truncated]" : t;
}
function Df() {
  for (const e of ka()) {
    const t = console[e], n = (...r) => {
      try {
        const o = Wt(Pf(r)), i = e === "error" ? r.find(Zs) : void 0;
        i && typeof i == "object" && Js.add(i), N(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = Wt(i.message), s.error_stack = xr(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[yi] = t, console[e] = n, H.push(() => {
      console[e] = t;
    });
  }
}
const Lr = "oodle_rum_tab_hidden";
function Zo(e) {
  try {
    e ? sessionStorage.setItem(Lr, "1") : sessionStorage.removeItem(Lr);
  } catch {
  }
}
function Nf() {
  try {
    return sessionStorage.getItem(Lr) === "1";
  } catch {
    return !1;
  }
}
function Uf() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && Nf() && (Zo(!1), N(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, Zo(n), N(() => ({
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
function io(e) {
  const t = x().endpoint;
  return e.startsWith(t);
}
function Hf() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || io(r.name))
          continue;
        const i = Xt(r.name), s = ea(r), a = Ff(o, r.name);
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
function Ff(e, t) {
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
function ea(e) {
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
function ta(e, t) {
  try {
    const n = performance.getEntriesByName(
      na(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...ea(o),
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
function na(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function rr(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function ra(e) {
  const t = na(e), n = x();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = rr(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && rr(
    t,
    e,
    s.urls
  ) && (i = s);
  let a = !1;
  const c = n.forwardNetworkHeaders;
  return c && (a = rr(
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
let ei = null, ti = bs(void 0);
function zt(e) {
  const t = x().redactHeaders;
  return t !== ei && (ei = t, ti = bs(t)), ti(e);
}
function Bf(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    zt(r) || (t[r] = e[n]);
  }
  return t;
}
const ni = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let ri = !1;
function oa(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function oi(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function ii(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let si = null, ai = As(void 0);
function qf() {
  const e = x().redactBodyKeys;
  return e !== si && (si = e, ai = As(e)), ai;
}
function Vf(e) {
  var a;
  if (!ni.some((c) => e[c])) return;
  for (const c of ["request_body", "response_body"])
    typeof e[c] == "string" && e[c] && (e[c] = ul(e[c], qf()));
  const t = x().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: oi(e.request_headers),
    responseHeaders: oi(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const c = t(n);
    if (oa(c))
      throw new Error("it returned a promise; it must be synchronous");
    r = c === void 0 ? n : c;
  } catch (c) {
    ri || (ri = !0, Mr(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(c)}`
    )), r = null;
  }
  for (const c of ni) delete e[c];
  if (!r || typeof r != "object") return;
  const o = ((a = x().forwardNetworkBodies) == null ? void 0 : a.maxBodySize) ?? 65536, i = ii(r.requestHeaders), s = ii(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = ve(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = ve(r.responseBody, o));
}
function ia(e) {
  const t = {};
  if (!e) return t;
  if (typeof e.forEach == "function" && typeof e.get == "function")
    e.forEach((n, r) => {
      const o = r.toLowerCase();
      zt(o) || (t[o] = n);
    });
  else if (Array.isArray(e))
    for (const [n, r] of e) {
      const o = n.toLowerCase();
      zt(o) || (t[o] = r);
    }
  else
    for (const n of Object.keys(
      e
    )) {
      const r = n.toLowerCase();
      zt(r) || (t[r] = e[n]);
    }
  return t;
}
function $f(e) {
  const t = {};
  for (const n of e.split(`\r
`)) {
    if (!n) continue;
    const r = n.indexOf(":");
    if (r < 0) continue;
    const o = n.slice(0, r).trim().toLowerCase();
    zt(o) || (t[o] = n.slice(r + 1).trim());
  }
  return t;
}
function ve(e, t) {
  return e.length <= t ? e : e.slice(0, t);
}
async function jf(e, t) {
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
function zf(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function Xf(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      ia(
        e
      )
    );
  } catch {
    return "";
  }
}
function ci(e) {
  try {
    return JSON.stringify(
      ia(e)
    );
  } catch {
    return "";
  }
}
function sa(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function Wf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: ve(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: ve(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : sa(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => ve(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function aa(e, t, n) {
  const r = function(o, i) {
    const s = zf(o);
    if (io(s))
      return t.apply(e, [
        o,
        i
      ]);
    const a = sa(o), c = ((i == null ? void 0 : i.method) ?? (a ? o.method : "GET")).toUpperCase(), l = performance.now(), u = ra(s), f = ss();
    let p = !1;
    const y = () => {
      p || (p = !0, as(f));
    };
    let h = "", v = "";
    if (n.injectTracing) {
      const b = Is();
      if (b)
        h = b.traceId, v = b.spanId;
      else if (u.trace) {
        h = Pn(16), v = Pn(8);
        const E = new Headers(
          (i == null ? void 0 : i.headers) ?? {}
        );
        E.set(
          "traceparent",
          `00-${h}-${v}-01`
        ), i = { ...i, headers: E };
      }
    }
    let k = "", C = null;
    if (u.bodyCfg) {
      const b = u.bodyCfg.maxBodySize ?? 65536, E = Wf(
        i,
        o,
        b
      );
      k = E.sync, C = E.asyncP;
    }
    let I = "";
    return u.captureHeaders && (i != null && i.headers ? I = Xf(
      i.headers
    ) : a && (I = ci(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      y();
      const E = b.status, L = Math.round(
        performance.now() - l
      );
      let _ = "";
      u.captureHeaders && (_ = ci(
        b.headers
      ));
      const w = (d) => {
        const T = {
          event_type: "resource",
          resource_url: Xt(s),
          resource_method: c,
          resource_status: E,
          resource_duration_ms: L,
          resource_size: 0,
          resource_type: "fetch",
          ...ta(s, l)
        };
        return h && (T.trace_id = h, T.span_id = v), d && (T.request_body = d), I && (T.request_headers = I), _ && (T.response_headers = _), T;
      }, m = C || Promise.resolve(k);
      if (u.bodyCfg) {
        const d = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          m,
          jf(
            b.clone(),
            d
          ).catch(() => "")
        ]).then(([T, te]) => {
          N(() => {
            const R = w(T);
            return te && (R.response_body = te), R;
          });
        }).catch(() => {
          m.then((T) => {
            N(
              () => w(T)
            );
          });
        });
      } else
        m.then((d) => {
          N(() => w(d));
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
            resource_url: Xt(s),
            resource_method: c,
            resource_status: 0,
            resource_duration_ms: E,
            resource_size: 0,
            resource_type: "fetch"
          };
          return h && (w.trace_id = h, w.span_id = v), _ && (w.request_body = _), I && (w.request_headers = I), w;
        });
      }), b;
    });
  };
  return e.fetch = r, () => {
    e.fetch = t;
  };
}
function ca(e, t, n) {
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
    const c = ra(a);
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
      typeof s == "string" ? f = ve(
        s,
        _
      ) : typeof URLSearchParams < "u" && s instanceof URLSearchParams && (f = ve(
        s.toString(),
        _
      ));
    }
    let p = "";
    if (c.captureHeaders)
      try {
        const _ = this.__oodleReqHeaders, w = _ ? Bf(_) : {};
        Object.keys(w).length > 0 && (p = JSON.stringify(w));
      } catch {
      }
    const y = performance.now(), h = this, v = ss(), k = l, C = u, I = f, b = c.bodyCfg, E = p, L = c.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        as(v);
        const _ = Math.round(
          performance.now() - y
        ), w = h.__oodleMethod ?? "GET";
        N(() => {
          const m = {
            event_type: "resource",
            resource_url: Xt(a),
            resource_method: w,
            resource_status: h.status,
            resource_duration_ms: _,
            resource_size: 0,
            resource_type: "xhr",
            ...ta(a, y)
          };
          if (k && (m.trace_id = k, m.span_id = C), I && (m.request_body = I), b)
            try {
              const d = h.responseText ?? "";
              m.response_body = ve(
                d,
                b.maxBodySize ?? 65536
              );
            } catch {
            }
          if (E && (m.request_headers = E), L)
            try {
              const d = h.getAllResponseHeaders();
              d && (m.response_headers = JSON.stringify(
                $f(d)
              ));
            } catch {
            }
          return m;
        });
      }
    ), o.apply(this, [s]);
  }, () => {
    e.open = r, e.send = o, e.setRequestHeader = i;
  };
}
const ua = {
  injectTracing: !0
}, ui = {
  injectTracing: !1
};
function Yf() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = aa(
    window,
    window.fetch,
    ua
  );
  H.push(e);
}
function Gf() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = ca(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    ua
  );
  H.push(e);
}
const li = /* @__PURE__ */ new WeakSet();
function or(e) {
  if (li.has(e)) return;
  li.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (aa(
        n,
        n.fetch,
        ui
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (ca(
        r.prototype,
        r.prototype.setRequestHeader,
        ui
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), H.push(() => {
    e.removeEventListener("load", t);
  });
}
function Kf() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(or);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && or(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              or(o[i]);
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
function Jf() {
  if (!(typeof PerformanceObserver > "u") && !Qf())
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
      }), H.push(
        () => e.disconnect()
      );
    } catch {
    }
}
function Qf() {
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
    }), H.push(
      () => e.disconnect()
    ), !0;
  } catch {
    return !1;
  }
}
function Zf(e, t) {
  N(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function ed(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const la = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function td(e) {
  for (const [t, n] of la) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function nd(e) {
  for (const [, t] of la) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function rd(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function od(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function id() {
  Es(), vs();
  for (const e of H)
    e();
  H = [];
}
let Ie = !1;
const fd = {
  init(e) {
    Ie || Fa(e) && (fc(e.tags), za(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), Ie = !0, Ii(), Uf(), Io(), rc(), gc(), Zc(() => {
      Io();
    }), e.sessionReplay !== !1 && Mi() && _f(), Mf(), e.openTelemetry && import("./tracing-CDSgitjt.js").then(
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
    dc(e);
  },
  identify(e) {
    sc(e);
  },
  trackEvent(e, t) {
    Ie && Zf(e, t);
  },
  addFeatureFlag(e, t) {
    tu(e, t);
  },
  getSessionId() {
    return Ie ? ee() : "";
  },
  getUserId() {
    return Pi();
  },
  flush() {
    Ie && le();
  },
  stop() {
    Ie && (Sf(), id(), _c(), Oi(), le(!0), ru(), eu(), Ie = !1);
  }
};
export {
  fd as O,
  ad as a,
  ld as c,
  sd as r,
  cd as s,
  ud as w
};
