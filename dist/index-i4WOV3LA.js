const _i = "__oodleOriginal";
function Pr(e) {
  try {
    const t = console.warn;
    (t[_i] ?? t).call(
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
function ca() {
  return {
    patterns: [],
    maskFn: null,
    referrer: "path",
    consoleLevels: an,
    messages: "full",
    actionText: "full",
    userAgent: "full",
    queryStrings: "events",
    userInfo: "full",
    keepParams: []
  };
}
let I = ca();
const Yn = "/:redacted", ua = 256, Et = /* @__PURE__ */ new Map();
let cr = !1;
const Oe = Pr;
function Fe(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (Oe(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function la(e) {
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
function fa(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return Oe(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = la(n);
    r ? t.push(r) : Oe(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function da(e) {
  if (e === void 0) return an;
  if (!Array.isArray(e))
    return Oe(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = an.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !an.includes(n)
  ) && Oe(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function pa(e) {
  Et.clear(), cr = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && Oe("maskUrlPath must be a function. It is ignored."), I = {
    patterns: fa(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: Fe(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: da(
      e.consoleLevels
    ),
    messages: Fe(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    // Text the replay masks must not reappear in click events.
    actionText: Fe(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" ? "mask" : "full",
      "mask"
    ),
    userAgent: Fe(
      "userAgent",
      e.userAgent,
      ["full", "none"],
      "full",
      "none"
    ),
    queryStrings: Fe(
      "stripQueryStrings",
      e.stripQueryStrings,
      ["events", "all"],
      "events",
      "all"
    ),
    userInfo: Fe(
      "userInfo",
      e.userInfo,
      ["full", "id", "none"],
      "full",
      "none"
    ),
    keepParams: Array.isArray(e.viewUrlQueryParams) ? e.viewUrlQueryParams : []
  };
}
function Nr() {
  return I.patterns.length > 0 || I.maskFn !== null;
}
function ha(e) {
  const t = e.split("/").slice(1), n = t.length > 0 && t[t.length - 1] === "";
  n && t.pop();
  for (const r of I.patterns) {
    if (r.rest) {
      if (t.length < r.segs.length) continue;
    } else if (t.length !== r.segs.length)
      continue;
    let o = !0;
    for (let s = 0; s < r.segs.length; s++) {
      const c = r.segs[s];
      if (c[0] === ":") {
        if (t[s] === "") {
          o = !1;
          break;
        }
      } else if (c !== t[s]) {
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
function ma(e) {
  let t = I.patterns.length > 0 ? ha(e) : e;
  if (I.maskFn)
    try {
      const n = I.maskFn(t);
      t = typeof n == "string" ? n : Yn;
    } catch (n) {
      cr || (cr = !0, Oe(
        `maskUrlPath threw. Paths are sent as '${Yn}' until it is fixed: ${String(n)}`
      )), t = Yn;
    }
  return t;
}
function ge(e) {
  if (!Nr()) return e;
  const t = Et.get(e);
  if (t !== void 0) return t;
  const n = ma(e);
  return Et.size >= ua && Et.clear(), Et.set(e, n), n;
}
function ya(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function Xt(e, t) {
  if (ya(e)) {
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
function vi(e) {
  return !Nr() || typeof e != "string" ? e : Ur(e, (t) => t.search + t.hash);
}
function Gf() {
  return Nr() || I.queryStrings === "all";
}
function ga(e) {
  return I.queryStrings !== "all" ? vi(e) : typeof e != "string" ? e : Ur(e, (t) => {
    const n = I.keepParams;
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
  return I.queryStrings !== "all" ? vi(e) : typeof e != "string" ? e : Ur(e, () => "");
}
function Ur(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + ge(n.pathname) + t(n);
}
let So = null, Eo = "", To = null;
function _a(e) {
  if (e === So && To === I)
    return Eo;
  let t = "";
  if (e && I.referrer !== "none")
    try {
      const n = new URL(e);
      t = I.referrer === "origin" ? n.origin : n.origin + ge(n.pathname);
    } catch {
      t = I.referrer === "origin" ? "" : e;
    }
  return So = e, Eo = t, To = I, t;
}
function va() {
  return I.consoleLevels;
}
function wa() {
  return I.userAgent === "full";
}
function Sa(e, t, n) {
  switch (I.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const Ea = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], Ta = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, ba = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, Aa = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, Ia = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, ka = /\d{4,}/g, bo = 8192;
function Ca(e) {
  if (!e) return e;
  let t = e.length > bo ? e.slice(0, bo) + "… [truncated]" : e;
  t = t.replace(Ta, (n) => Xt(n)), t.includes("@") && (t = t.replace(ba, "<email>"));
  for (const [n, r] of Ea)
    t = t.replace(n, r);
  return t = t.replace(Aa, "<id>"), t = t.replace(Ia, "<id>"), t = t.replace(ka, "<n>"), t;
}
const Ma = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function Vt(e) {
  switch (I.messages) {
    case "full":
      return e;
    case "scrub":
      return Ca(e);
    default:
      return "";
  }
}
function Hr(e, t) {
  if (I.messages === "full" || !e || !t) return e;
  const n = Ma.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = Vt(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const wi = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden', Si = '[data-oodle-privacy="mask"],.oodle-privacy-mask', Ei = wi + "," + Si + ",.rr-block,.rr-mask";
function ur(e) {
  if (I.actionText === "mask") return !0;
  try {
    return typeof e.closest == "function" && e.closest(Ei) !== null;
  } catch {
    return !0;
  }
}
let lr = null;
function La(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function Ra(e) {
  if (!La(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = Oa(
    e.viewUrlQueryParams
  );
  return pa({ ...e, viewUrlQueryParams: t }), lr = { ...e, viewUrlQueryParams: t }, !0;
}
function Oa(e) {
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
function C() {
  if (!lr)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return lr;
}
const Br = "__oodle_session_v2", Fr = "__oodle_tab", Ao = "__oodle_session", Ti = 900 * 1e3, qr = 14400 * 1e3, $r = 1e3;
function be() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (e) => {
      const t = Math.random() * 16 | 0;
      return (e === "x" ? t : t & 3 | 8).toString(16);
    }
  );
}
let bt = null, j = null;
function jr(e, t) {
  try {
    const n = e == null ? void 0 : e.getItem(t);
    return n ? JSON.parse(n) : null;
  } catch {
    return null;
  }
}
function Xr(e, t, n) {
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
function zt() {
  try {
    return typeof sessionStorage < "u" ? sessionStorage : void 0;
  } catch {
    return;
  }
}
const xa = 1e3;
let we = 0;
function Z() {
  const e = Date.now();
  if (bt && e - we < xa) return bt;
  we = e;
  const t = jr(bi(), Br);
  return t && typeof t.id == "string" && t.id ? Da({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : bt;
}
const $e = /* @__PURE__ */ new Map();
function Ai(e) {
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
  return e && (bt = e, Ai(e)), e;
}
function tn(e) {
  bt = e, Ai(e), we = Date.now(), Xr(bi(), Br, e);
}
function Un() {
  if (j) return j;
  const e = jr(zt(), Fr);
  if (e && typeof e.tabId == "string") {
    const t = {
      tabId: e.tabId,
      sessionId: e.sessionId ?? "",
      viewCount: e.viewCount ?? 0,
      errorCount: e.errorCount ?? 0,
      actionCount: e.actionCount ?? 0,
      replaySegmentSeq: e.replaySegmentSeq ?? 0,
      legacyReplay: e.legacyReplay ?? !1
    };
    return j = t, t;
  }
  return j;
}
function Pa(e) {
  j = e, Xr(zt(), Fr, e);
}
let Xe = null;
function Na(e) {
  j = e, !Xe && (Xe = setTimeout(() => {
    Xe = null, j && Xr(zt(), Fr, j);
  }, 1e3));
}
function pt(e) {
  Xe && (clearTimeout(Xe), Xe = null), Pa(e);
}
let Ii = 100, ki = 100;
function Ua(e, t) {
  Ii = Math.max(0, Math.min(100, e)), ki = Math.max(0, Math.min(100, t));
}
function Io(e) {
  return Math.random() * 100 < e;
}
function at(e, t) {
  return !!e && t - e.lastActivity <= Ti && t - e.createdAt <= qr;
}
function Ha(e) {
  var r;
  const t = jr(zt(), Ao);
  if (!t || typeof t.id != "string") return !1;
  const n = {
    id: t.id,
    createdAt: t.createdAt ?? e,
    lastActivity: t.lastActivity ?? e,
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: !0
  };
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > qr)
    return !1;
  tn(n), pt({
    tabId: be(),
    sessionId: n.id,
    viewCount: t.viewCount ?? 0,
    errorCount: t.errorCount ?? 0,
    actionCount: t.actionCount ?? 0,
    replaySegmentSeq: t.replaySegmentSeq ?? 0,
    legacyReplay: !0
  });
  try {
    (r = zt()) == null || r.removeItem(Ao);
  } catch {
  }
  return !0;
}
function Ba(e) {
  const t = Io(Ii), n = {
    id: be(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && Io(ki),
    started: !1
  };
  return tn(n), n;
}
const fr = /* @__PURE__ */ new Set();
function Fa(e) {
  return fr.add(e), () => fr.delete(e);
}
function xe() {
  let e = Un();
  return e || (e = {
    tabId: be(),
    sessionId: "",
    viewCount: 0,
    errorCount: 0,
    actionCount: 0,
    replaySegmentSeq: 0,
    legacyReplay: !1
  }, pt(e)), e;
}
function Hn(e) {
  const t = xe();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, pt(t), n)
    for (const r of fr)
      try {
        r(n, e);
      } catch {
      }
}
let At = 0;
function ko() {
  const e = Date.now();
  we = 0;
  const t = Z();
  at(t, e) && (e - At >= $r && (t.lastActivity = Math.max(t.lastActivity, e), tn(t), At = e), Hn(t.id));
}
const qa = 6e4;
function Ci() {
  const e = Date.now();
  let t = Z();
  at(t, e) || (we = 0, t = Z()), at(t, e) ? e - At >= $r && (t.lastActivity = Math.max(t.lastActivity, e), tn(t), At = e) : (Ha(e) ? t = Z() : (t = Ba(e), Xa(t)), At = e), t && Hn(t.id);
}
const $a = 100, ja = 2e3;
function Xa(e) {
  setTimeout(() => {
    var n;
    we = 0;
    const t = Z();
    t && t.id !== e.id && at(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= ja && ((n = Un()) == null ? void 0 : n.sessionId) === e.id && Hn(t.id);
  }, $a);
}
function ee() {
  var r;
  const e = Date.now(), t = Z();
  if (!at(t, e)) return "";
  const n = (r = Un()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (Hn(t.id), t.id);
}
function Va(e) {
  we = 0;
  const t = Z(), n = t && t.id === e ? t : $e.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + Ti,
    n.createdAt + qr
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function Mi() {
  return xe().tabId;
}
function za() {
  return xe().legacyReplay;
}
function Ya() {
  const e = Date.now(), t = Z();
  return !at(t, e) || t.started ? !1 : (t.started = !0, tn(t), !0);
}
function Wa() {
  if (!ee()) return 0;
  const e = xe(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, pt(e), t;
}
function Li() {
  const e = Z();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function Ri() {
  const e = Z();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let It = null, kt = null, cn = null, Ct = null;
const Oi = ["click", "keydown", "touchstart", "scroll"];
let J = null;
function Ka() {
  if (typeof BroadcastChannel > "u") return;
  try {
    J = new BroadcastChannel("oodle_rum_tabs");
  } catch {
    J = null;
    return;
  }
  const e = xe().tabId, t = Date.now();
  J.onmessage = (n) => {
    const r = n.data, o = xe();
    !r || r.tabId !== o.tabId || (r.type === "hello" ? J == null || J.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = be(), o.replaySegmentSeq = 0, pt(o)));
  }, J.postMessage({ type: "hello", tabId: e });
}
function Ja() {
  if (typeof document > "u") return;
  xi(), Ka();
  let e = 0;
  It = () => {
    const t = Date.now();
    t - e < $r || (e = t, Ci());
  };
  for (const t of Oi)
    document.addEventListener(t, It, {
      capture: !0,
      passive: !0
    });
  Ct = (t) => {
    t.key === Br && (we = 0);
  }, window.addEventListener("storage", Ct), kt = () => {
    document.visibilityState === "visible" ? ko() : j && pt(j);
  }, document.addEventListener("visibilitychange", kt), cn = setInterval(() => {
    document.visibilityState === "visible" && ko();
  }, qa);
}
function xi() {
  if (!(typeof document > "u")) {
    if (It) {
      for (const e of Oi)
        document.removeEventListener(e, It, {
          capture: !0
        });
      It = null;
    }
    kt && (document.removeEventListener("visibilitychange", kt), kt = null), cn && (clearInterval(cn), cn = null), J && (J.close(), J = null), Ct && (window.removeEventListener("storage", Ct), Ct = null);
  }
}
function Di(e) {
  if (!ee()) return;
  const t = xe();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, Na(t);
}
function Ga() {
  const e = j ?? Un();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let X = null;
function Qa(e) {
  X = e;
}
function Pi() {
  return (X == null ? void 0 : X.id) ?? "";
}
function Za() {
  return (X == null ? void 0 : X.name) ?? "";
}
function ec() {
  return (X == null ? void 0 : X.email) ?? "";
}
function tc() {
  return X ? "identified" : "anonymous";
}
const nc = 14400 * 1e3, rc = 2e7, oc = 5, ic = 6e4, sc = 1e6, Vr = "oodle-rum-outbox:", ac = "oodle-rum", dr = "replay-outbox", _n = be();
function cc(e) {
  return new Promise((t, n) => {
    e.onsuccess = () => t(e.result), e.onerror = () => n(e.error);
  });
}
let yt = null;
function uc() {
  return yt || (yt = new Promise((e, t) => {
    const n = indexedDB.open(ac, 1);
    n.onupgradeneeded = () => {
      n.result.createObjectStore(dr, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error), n.onblocked = () => t(new Error("outbox open blocked"));
  }), yt.catch(() => {
    yt = null;
  })), yt;
}
async function Wn(e, t) {
  const n = await uc();
  return cc(t(n.transaction(dr, e).objectStore(dr)));
}
const lc = {
  put: (e) => Wn("readwrite", (t) => t.put(e)).then(() => {
  }),
  delete: (e) => Wn("readwrite", (t) => t.delete(e)).then(() => {
  }),
  getAll: () => Wn("readonly", (e) => e.getAll())
};
function fc() {
  try {
    return typeof indexedDB < "u" ? lc : null;
  } catch {
    return null;
  }
}
let Kn, Ni = !0;
function Bn() {
  return Ni ? (Kn === void 0 && (Kn = fc()), Kn) : null;
}
function dc(e) {
  Ni = e;
}
function Ui(e, t, n, r) {
  const o = Bn();
  o && o.put({
    key: e,
    envelope: t,
    endpoint: n,
    instanceId: r,
    createdAt: Date.now(),
    pageId: _n,
    attempts: 0
  }).catch(() => {
  });
}
function zr() {
  try {
    return typeof sessionStorage < "u" ? sessionStorage : null;
  } catch {
    return null;
  }
}
function pc(e, t, n, r) {
  var i;
  if (!Bn() || (Ui(e, t, n, r), t.length > sc)) return;
  const o = {
    key: e,
    envelope: t,
    endpoint: n,
    instanceId: r,
    createdAt: Date.now(),
    pageId: _n,
    attempts: 0
  };
  try {
    (i = zr()) == null || i.setItem(Vr + e, JSON.stringify(o));
  } catch {
  }
}
function Hi(e) {
  var t, n;
  if (e) {
    (t = Bn()) == null || t.delete(e).catch(() => {
    });
    try {
      (n = zr()) == null || n.removeItem(Vr + e);
    } catch {
    }
  }
}
function hc() {
  const e = zr();
  if (!e) return [];
  const t = [];
  try {
    const n = [];
    for (let r = 0; r < e.length; r++) {
      const o = e.key(r);
      o != null && o.startsWith(Vr) && n.push(o);
    }
    for (const r of n) {
      const o = e.getItem(r);
      e.removeItem(r);
      try {
        const i = JSON.parse(o ?? "");
        i && typeof i.envelope == "string" && t.push(i);
      } catch {
      }
    }
  } catch {
  }
  return t;
}
async function mc(e, t, n) {
  const r = Bn();
  if (!r) return 0;
  for (const a of hc())
    a.pageId !== _n && await r.put(a).catch(() => {
    });
  let o;
  try {
    o = await r.getAll();
  } catch {
    return 0;
  }
  const i = Date.now();
  o.sort((a, l) => a.createdAt - l.createdAt);
  let s = o.reduce((a, l) => a + l.envelope.length, 0), c = 0;
  for (const a of o) {
    if (i - a.createdAt > nc || a.attempts >= oc || a.endpoint !== e || a.instanceId !== t || s > rc) {
      s -= a.envelope.length, await r.delete(a.key).catch(() => {
      });
      continue;
    }
    if (a.pageId === _n || i - a.createdAt < ic) continue;
    await r.put({ ...a, attempts: a.attempts + 1 }).catch(() => {
    });
    const u = await n(a.envelope).catch(
      () => "failed"
    );
    u !== "failed" && (s -= a.envelope.length, await r.delete(a.key).catch(() => {
    }), u === "sent" && c++);
  }
  return c;
}
const yc = 5e5;
function vn(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > yc) return n;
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
let Yt = {};
function gc(e) {
  e && (Yt = { ...e, ...Yt });
}
function _c(e) {
  Yt = { ...Yt, ...e };
}
function vc() {
  return Yt;
}
const wc = 6e4, Sc = "sdk_telemetry", Q = {
  events_rate_limited: 0,
  events_should_send_dropped: 0,
  send_failures: 0,
  compression_failures: 0,
  retry_drops: 0,
  transport_drops: 0,
  exit_send_failures: 0,
  replay_outbox_resent: 0,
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
function O(e, t = 1) {
  Q[e] += t;
}
function Bi(e) {
  const t = Math.round(e);
  Q.replay_full_snapshots += 1, Q.replay_snapshot_ms_total += t, t > Q.replay_snapshot_ms_max && (Q.replay_snapshot_ms_max = t);
}
function Ec() {
  for (const e in Q)
    if (Q[e] > 0)
      return !0;
  return !1;
}
function pr() {
  if (!Ec()) return;
  const e = { ...Q };
  for (const t in Q)
    Q[t] = 0;
  to(Sc, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Mt = null, Lt = null;
function Tc() {
  Mt || (Mt = setInterval(
    pr,
    wc
  ), typeof document < "u" && (Lt = () => {
    document.visibilityState === "hidden" && pr();
  }, document.addEventListener(
    "visibilitychange",
    Lt
  )));
}
function bc() {
  Mt && (clearInterval(Mt), Mt = null), Lt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Lt
  ), Lt = null), pr();
}
var H = Uint8Array, N = Uint16Array, Yr = Int32Array, Wr = new H([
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
]), Kr = new H([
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
]), Co = new H([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Fi = function(e, t) {
  for (var n = new N(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new Yr(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, qi = Fi(Wr, 2), Ac = qi.b, hr = qi.r;
Ac[28] = 258, hr[258] = 28;
var Ic = Fi(Kr, 0), Mo = Ic.r, mr = new N(32768);
for (var S = 0; S < 32768; ++S) {
  var pe = (S & 43690) >> 1 | (S & 21845) << 1;
  pe = (pe & 52428) >> 2 | (pe & 13107) << 2, pe = (pe & 61680) >> 4 | (pe & 3855) << 4, mr[S] = ((pe & 65280) >> 8 | (pe & 255) << 8) >> 1;
}
var Rt = (function(e, t, n) {
  for (var r = e.length, o = 0, i = new N(t); o < r; ++o)
    e[o] && ++i[e[o] - 1];
  var s = new N(t);
  for (o = 1; o < t; ++o)
    s[o] = s[o - 1] + i[o - 1] << 1;
  var c;
  if (n) {
    c = new N(1 << t);
    var a = 15 - t;
    for (o = 0; o < r; ++o)
      if (e[o])
        for (var l = o << 4 | e[o], u = t - e[o], f = s[e[o] - 1]++ << u, d = f | (1 << u) - 1; f <= d; ++f)
          c[mr[f] >> a] = l;
  } else
    for (c = new N(r), o = 0; o < r; ++o)
      e[o] && (c[o] = mr[s[e[o] - 1]++] >> 15 - e[o]);
  return c;
}), De = new H(288);
for (var S = 0; S < 144; ++S)
  De[S] = 8;
for (var S = 144; S < 256; ++S)
  De[S] = 9;
for (var S = 256; S < 280; ++S)
  De[S] = 7;
for (var S = 280; S < 288; ++S)
  De[S] = 8;
var wn = new H(32);
for (var S = 0; S < 32; ++S)
  wn[S] = 5;
var kc = /* @__PURE__ */ Rt(De, 9, 0), Cc = /* @__PURE__ */ Rt(wn, 5, 0), $i = function(e) {
  return (e + 7) / 8 | 0;
}, ji = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new H(e.subarray(t, n));
}, ne = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, gt = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, Jn = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: Vi, l: 0 };
  if (o == 1) {
    var s = new H(n[0].s + 1);
    return s[n[0].s] = 1, { t: s, l: 1 };
  }
  n.sort(function(L, v) {
    return L.f - v.f;
  }), n.push({ s: -1, f: 25001 });
  var c = n[0], a = n[1], l = 0, u = 1, f = 2;
  for (n[0] = { s: -1, f: c.f + a.f, l: c, r: a }; u != o - 1; )
    c = n[n[l].f < n[f].f ? l++ : f++], a = n[l != u && n[l].f < n[f].f ? l++ : f++], n[u++] = { s: -1, f: c.f + a.f, l: c, r: a };
  for (var d = i[0].s, r = 1; r < o; ++r)
    i[r].s > d && (d = i[r].s);
  var p = new N(d + 1), m = yr(n[u - 1], p, 0);
  if (m > t) {
    var r = 0, g = 0, A = m - t, M = 1 << A;
    for (i.sort(function(v, w) {
      return p[w.s] - p[v.s] || v.f - w.f;
    }); r < o; ++r) {
      var k = i[r].s;
      if (p[k] > t)
        g += M - (1 << m - p[k]), p[k] = t;
      else
        break;
    }
    for (g >>= A; g > 0; ) {
      var b = i[r].s;
      p[b] < t ? g -= 1 << t - p[b]++ - 1 : ++r;
    }
    for (; r >= 0 && g; --r) {
      var E = i[r].s;
      p[E] == t && (--p[E], ++g);
    }
    m = t;
  }
  return { t: new H(p), l: m };
}, yr = function(e, t, n) {
  return e.s == -1 ? Math.max(yr(e.l, t, n + 1), yr(e.r, t, n + 1)) : t[e.s] = n;
}, Lo = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new N(++t), r = 0, o = e[0], i = 1, s = function(a) {
    n[r++] = a;
  }, c = 1; c <= t; ++c)
    if (e[c] == o && c != t)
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
      i = 1, o = e[c];
    }
  return { c: n.subarray(0, r), n: t };
}, _t = function(e, t) {
  for (var n = 0, r = 0; r < t.length; ++r)
    n += e[r] * t[r];
  return n;
}, Xi = function(e, t, n) {
  var r = n.length, o = $i(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, Ro = function(e, t, n, r, o, i, s, c, a, l, u) {
  ne(t, u++, n), ++o[256];
  for (var f = Jn(o, 15), d = f.t, p = f.l, m = Jn(i, 15), g = m.t, A = m.l, M = Lo(d), k = M.c, b = M.n, E = Lo(g), L = E.c, v = E.n, w = new N(19), y = 0; y < k.length; ++y)
    ++w[k[y] & 31];
  for (var y = 0; y < L.length; ++y)
    ++w[L[y] & 31];
  for (var h = Jn(w, 7), T = h.t, te = h.l, x = 19; x > 4 && !T[Co[x - 1]]; --x)
    ;
  var Ue = l + 5 << 3, F = _t(o, De) + _t(i, wn) + s, q = _t(o, d) + _t(i, g) + s + 14 + 3 * x + _t(w, T) + 2 * w[16] + 3 * w[17] + 7 * w[18];
  if (a >= 0 && Ue <= F && Ue <= q)
    return Xi(t, u, e.subarray(a, a + l));
  var z, R, $, de;
  if (ne(t, u, 1 + (q < F)), u += 2, q < F) {
    z = Rt(d, p, 0), R = d, $ = Rt(g, A, 0), de = g;
    var jn = Rt(T, te, 0);
    ne(t, u, b - 257), ne(t, u + 5, v - 1), ne(t, u + 10, x - 4), u += 14;
    for (var y = 0; y < x; ++y)
      ne(t, u + 3 * y, T[Co[y]]);
    u += 3 * x;
    for (var Y = [k, L], mt = 0; mt < 2; ++mt)
      for (var He = Y[mt], y = 0; y < He.length; ++y) {
        var W = He[y] & 31;
        ne(t, u, jn[W]), u += T[W], W > 15 && (ne(t, u, He[y] >> 5 & 127), u += He[y] >> 12);
      }
  } else
    z = kc, R = De, $ = Cc, de = wn;
  for (var y = 0; y < c; ++y) {
    var D = r[y];
    if (D > 255) {
      var W = D >> 18 & 31;
      gt(t, u, z[W + 257]), u += R[W + 257], W > 7 && (ne(t, u, D >> 23 & 31), u += Wr[W]);
      var Be = D & 31;
      gt(t, u, $[Be]), u += de[Be], Be > 3 && (gt(t, u, D >> 5 & 8191), u += Kr[Be]);
    } else
      gt(t, u, z[D]), u += R[D];
  }
  return gt(t, u, z[256]), u + R[256];
}, Mc = /* @__PURE__ */ new Yr([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Vi = /* @__PURE__ */ new H(0), Lc = function(e, t, n, r, o, i) {
  var s = i.z || e.length, c = new H(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), a = c.subarray(r, c.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (a[0] = i.r >> 3);
    for (var f = Mc[t - 1], d = f >> 13, p = f & 8191, m = (1 << n) - 1, g = i.p || new N(32768), A = i.h || new N(m + 1), M = Math.ceil(n / 3), k = 2 * M, b = function(zn) {
      return (e[zn] ^ e[zn + 1] << M ^ e[zn + 2] << k) & m;
    }, E = new Yr(25e3), L = new N(288), v = new N(32), w = 0, y = 0, h = i.i || 0, T = 0, te = i.w || 0, x = 0; h + 2 < s; ++h) {
      var Ue = b(h), F = h & 32767, q = A[Ue];
      if (g[F] = q, A[Ue] = F, te <= h) {
        var z = s - h;
        if ((w > 7e3 || T > 24576) && (z > 423 || !l)) {
          u = Ro(e, a, 0, E, L, v, y, T, x, h - x, u), T = w = y = 0, x = h;
          for (var R = 0; R < 286; ++R)
            L[R] = 0;
          for (var R = 0; R < 30; ++R)
            v[R] = 0;
        }
        var $ = 2, de = 0, jn = p, Y = F - q & 32767;
        if (z > 2 && Ue == b(h - Y))
          for (var mt = Math.min(d, z) - 1, He = Math.min(32767, h), W = Math.min(258, z); Y <= He && --jn && F != q; ) {
            if (e[h + $] == e[h + $ - Y]) {
              for (var D = 0; D < W && e[h + D] == e[h + D - Y]; ++D)
                ;
              if (D > $) {
                if ($ = D, de = Y, D > mt)
                  break;
                for (var Be = Math.min(Y, D - 2), go = 0, R = 0; R < Be; ++R) {
                  var Xn = h - Y + R & 32767, aa = g[Xn], _o = Xn - aa & 32767;
                  _o > go && (go = _o, q = Xn);
                }
              }
            }
            F = q, q = g[F], Y += F - q & 32767;
          }
        if (de) {
          E[T++] = 268435456 | hr[$] << 18 | Mo[de];
          var vo = hr[$] & 31, wo = Mo[de] & 31;
          y += Wr[vo] + Kr[wo], ++L[257 + vo], ++v[wo], te = h + $, ++w;
        } else
          E[T++] = e[h], ++L[e[h]];
      }
    }
    for (h = Math.max(h, te); h < s; ++h)
      E[T++] = e[h], ++L[e[h]];
    u = Ro(e, a, l, E, L, v, y, T, x, h - x, u), l || (i.r = u & 7 | a[u / 8 | 0] << 3, u -= 7, i.h = A, i.p = g, i.i = h, i.w = te);
  } else {
    for (var h = i.w || 0; h < s + l; h += 65535) {
      var Vn = h + 65535;
      Vn >= s && (a[u / 8 | 0] = l, Vn = s), u = Xi(a, u + 1, e.subarray(h, Vn));
    }
    i.i = s;
  }
  return ji(c, 0, r + $i(u) + o);
}, Rc = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), Oc = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = Rc[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, xc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new H(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return Lc(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, gr = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, Dc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && gr(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, Pc = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function Nc(e, t) {
  t || (t = {});
  var n = Oc(), r = e.length;
  n.p(e);
  var o = xc(e, t, Pc(t), 8), i = o.length;
  return Dc(o, t), gr(o, i - 8, n.d()), gr(o, i - 4, r), o;
}
var Oo = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), Uc = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), Hc = 0;
try {
  Uc.decode(Vi, { stream: !0 }), Hc = 1;
} catch {
}
function Bc(e, t) {
  var n;
  if (Oo)
    return Oo.encode(e);
  for (var r = e.length, o = new H(e.length + (e.length >> 1)), i = 0, s = function(l) {
    o[i++] = l;
  }, n = 0; n < r; ++n) {
    if (i + 5 > o.length) {
      var c = new H(i + 8 + (r - n << 1));
      c.set(o), o = c;
    }
    var a = e.charCodeAt(n);
    a < 128 || t ? s(a) : a < 2048 ? (s(192 | a >> 6), s(128 | a & 63)) : a > 55295 && a < 57344 ? (a = 65536 + (a & 1047552) | e.charCodeAt(++n) & 1023, s(240 | a >> 18), s(128 | a >> 12 & 63), s(128 | a >> 6 & 63), s(128 | a & 63)) : (s(224 | a >> 12), s(128 | a >> 6 & 63), s(128 | a & 63));
  }
  return ji(o, 0, i);
}
function un(e) {
  try {
    return Nc(Bc(e));
  } catch {
    return null;
  }
}
const Fc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function qc(e) {
  if (!Fc)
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
const $c = "0.8.0", xo = 5e3, zi = 50, Yi = 5e5, Do = 256e3, P = "replay", Wi = 8e4, Ki = 32, jc = 2e7, Xc = 5, Vc = 1e3, zc = 6e4, Yc = 500, Jr = 63e3;
let Wt = 0;
function Ji() {
  return Jr - Wt;
}
function Fn(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
async function Gr(e, t, n, r) {
  const o = r < Ji();
  o && (Wt += r);
  try {
    return await fetch(e, {
      method: "POST",
      headers: t,
      body: n,
      keepalive: o,
      credentials: "omit"
    });
  } finally {
    o && (Wt -= r);
  }
}
function Ot(e) {
  var t;
  Hi(e == null ? void 0 : e.outboxKey);
  try {
    (t = e == null ? void 0 : e.onDelivered) == null || t.call(e);
  } catch {
  }
}
function Gi(e, t) {
  Hi(t == null ? void 0 : t.outboxKey), e === P && nn(e);
}
function Qr(e) {
  return e === 429 || e >= 500;
}
function Qi(e) {
  const t = e.filter((n) => !!n);
  if (t.length !== 0)
    return () => {
      for (const n of t) n();
    };
}
function Zi(e) {
  const t = e[0] ?? {}, n = e[e.length - 1] ?? {};
  return [
    t.session_id ?? "",
    t.tab_id ?? "",
    `${t.segment_index ?? ""}-${n.segment_index ?? ""}`
  ].join("|");
}
let Ve = 0, ze = 0, he = [], xt = 0, Gn = null;
const Sn = /* @__PURE__ */ new Map();
let Ye = null, We = null, _r = null;
const vr = /* @__PURE__ */ new Set();
function Wc(e) {
  return vr.add(e), () => vr.delete(e);
}
let Dt = !1;
function Kc() {
  try {
    return C().flushIntervalMs ?? xo;
  } catch {
    return xo;
  }
}
function es(e) {
  let t = Sn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    onDelivered: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, Sn.set(e, t)), t;
}
function ts(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (O("compression_failures"), { body: t, encoding: "" });
}
async function Zr(e) {
  return ts(await qc(e), e);
}
function Jc(e) {
  return ts(un(e), e);
}
const Gc = 64e3;
function wr(e, t, n) {
  if (e === P)
    return {
      bytes: n ?? vn(
        t,
        Gc
      ),
      oversized: !1
    };
  const r = vn(
    t,
    Do + 1
  );
  return {
    bytes: r,
    oversized: r > Do
  };
}
let Sr = null;
function Qc(e) {
  Sr = e;
}
function nn(e) {
  O("transport_drops"), e === P && Sr && Sr();
}
const ns = "/v1/rum/ingest";
function ln(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: $c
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
function Zc(e, t, n) {
  const r = [
    ...n.filter(
      (i) => i.type !== P
    ),
    ...n.filter(
      (i) => i.type === P
    )
  ], o = { room: Ji() };
  for (const i of r)
    Er(e, t, i, o);
}
function Er(e, t, n, r) {
  var f, d;
  const o = ln([n]), i = Qi(n.onDelivered ?? []);
  if (o.length < r.room && eu(e, o)) {
    r.room -= o.length, Ot({ onDelivered: i });
    return;
  }
  const { body: s, encoding: c } = Jc(o), a = { ...t };
  c ? a["Content-Encoding"] = c : delete a["Content-Encoding"];
  const l = Fn(s, o);
  if (l < r.room) {
    r.room -= l, Wt += l, fetch(e, {
      method: "POST",
      headers: a,
      body: s,
      keepalive: !0,
      credentials: "omit"
    }).catch(
      () => (
        // Refused because something outside this
        // module's count (an earlier beacon) still
        // holds quota. Still worth a plain try.
        fetch(e, {
          method: "POST",
          headers: a,
          body: s,
          credentials: "omit"
        })
      )
    ).then((p) => {
      p.ok && Ot({ onDelivered: i });
    }).catch(() => {
      O("exit_send_failures");
    }).finally(() => {
      Wt -= l;
    });
    return;
  }
  if (n.items.length > 1) {
    const p = Math.ceil(
      n.items.length / 2
    );
    Er(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, p),
        onDelivered: (f = n.onDelivered) == null ? void 0 : f.slice(0, p)
      },
      r
    ), Er(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(p),
        onDelivered: (d = n.onDelivered) == null ? void 0 : d.slice(p)
      },
      r
    );
    return;
  }
  let u;
  if (n.type === P) {
    const p = C();
    u = Zi(n.items), pc(u, o, p.endpoint, p.instanceId);
  }
  fetch(e, {
    method: "POST",
    headers: a,
    body: s,
    credentials: "omit"
  }).then((p) => {
    p.ok && Ot({ onDelivered: i, outboxKey: u });
  }).catch(() => {
    O("exit_send_failures");
  });
}
function eu(e, t) {
  if (typeof navigator > "u" || !navigator.sendBeacon)
    return !1;
  const n = e + `?api_key=${encodeURIComponent(
    C().apiKey
  )}`;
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
function Qn(e, t, n, r, o) {
  const i = n.length;
  if (xt + i > jc) {
    O("retry_drops"), r && nn(r);
    return;
  }
  const s = { ...t };
  delete s["Content-Encoding"], he.push({
    url: e,
    headers: s,
    body: n,
    bytes: i,
    attempts: 0,
    batchKey: r,
    outcome: o
  }), xt += i, rs();
}
function rs() {
  if (Gn || he.length === 0)
    return;
  const e = he[0], t = Math.min(
    Vc * Math.pow(2, e.attempts),
    zc
  );
  Gn = setTimeout(() => {
    Gn = null, os();
  }, t);
}
async function os() {
  for (; he.length > 0 && Ve < Wi && ze < Ki; ) {
    const e = he.shift();
    if (xt -= e.bytes, e.attempts++, e.attempts > Xc) {
      O("retry_drops"), e.batchKey && nn(e.batchKey);
      continue;
    }
    const t = e.bytes;
    Ve += t, ze++;
    try {
      const { body: n, encoding: r } = await Zr(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await Gr(
        e.url,
        o,
        n,
        Fn(n, e.body)
      );
      if (no(i), Qr(i.status)) {
        he.unshift(e), xt += e.bytes;
        break;
      }
      i.ok ? Ot(e.outcome) : Gi(e.batchKey, e.outcome);
    } catch {
      he.unshift(e), xt += e.bytes;
      break;
    } finally {
      Ve -= t, ze--;
    }
  }
  he.length > 0 && rs();
}
function tu() {
  Ye && (clearTimeout(Ye), Ye = null), We && (clearTimeout(We), We = null);
}
function eo() {
  const e = Kc();
  Ye && clearTimeout(Ye), Ye = setTimeout(
    () => le(),
    e
  ), We || (We = setTimeout(
    () => {
      We = null, le();
    },
    e + Yc
  ));
}
function to(e, t, n, r) {
  const { bytes: o, oversized: i } = wr(
    e,
    t,
    n
  );
  if (i) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${o} bytes)`
    ), nn(e);
    return;
  }
  const s = es(e);
  if (s.items.push(t), s.onDelivered.push(r), s.bytesEstimate += o, !Dt && (s.items.length >= zi || s.bytesEstimate >= Yi || e === P && o >= Jr)) {
    le();
    return;
  }
  eo();
}
function nu(e, t, n, r) {
  const { bytes: o, oversized: i } = wr(
    e,
    n
  );
  if (i) {
    nn(e);
    return;
  }
  const s = es(e), c = s.upsertMap.get(t);
  if (c !== void 0) {
    const a = wr(
      e,
      s.items[c]
    ).bytes;
    s.items[c] = r ? r(s.items[c], n) : n, s.bytesEstimate += o - a;
  } else {
    const a = s.items.length;
    s.items.push(n), s.onDelivered.push(void 0), s.upsertMap.set(t, a), s.bytesEstimate += o;
  }
  if (!Dt && (s.items.length >= zi || s.bytesEstimate >= Yi)) {
    le();
    return;
  }
  eo();
}
function is(e) {
  _r = e;
}
const Po = ["events", "replay"];
function le(e = !1) {
  const t = C();
  if (e && _r && !Dt) {
    Dt = !0;
    try {
      _r();
    } catch {
    } finally {
      Dt = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    eo();
    return;
  }
  tu();
  const n = vc(), r = [], o = Array.from(
    Sn.keys()
  ).sort((f, d) => {
    const p = Po.indexOf(f), m = Po.indexOf(d), g = p >= 0 ? p : 999, A = m >= 0 ? m : 999;
    return g - A;
  });
  let i = 0;
  for (const f of o) {
    const d = Sn.get(f);
    if (!d || d.items.length === 0) continue;
    f === P && (i = d.bytesEstimate);
    const p = d.items.splice(0), m = d.onDelivered.splice(0);
    d.upsertMap.clear(), d.bytesEstimate = 0;
    const g = p.map((A) => ({
      ...A,
      tags: n
    }));
    r.push({
      type: d.batchKey,
      items: g,
      onDelivered: m
    });
  }
  if (r.length === 0) return;
  const s = `${t.endpoint}${ns}`, c = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    Zc(s, c, r);
    return;
  }
  const a = r.filter(
    (f) => f.type === P
  ), l = r.filter(
    (f) => f.type !== P
  ), u = (f) => Qi(f.flatMap((d) => d.onDelivered ?? []));
  if (a.length > 0 && i >= Jr) {
    l.length > 0 && Zn(s, c, ln(l), void 0, {
      onDelivered: u(l)
    });
    const f = ln(a), d = Zi(a[0].items);
    Ui(d, f, t.endpoint, t.instanceId), Zn(s, c, f, P, {
      onDelivered: u(a),
      outboxKey: d
    });
    return;
  }
  Zn(
    s,
    c,
    ln(r),
    a.length > 0 ? P : void 0,
    { onDelivered: u(r) }
  );
}
async function Zn(e, t, n, r, o) {
  const i = n.length;
  if (Ve >= Wi || ze >= Ki) {
    Qn(e, t, n, r, o);
    return;
  }
  Ve += i, ze++;
  try {
    const { body: s, encoding: c } = await Zr(n), a = { ...t };
    c && (a["Content-Encoding"] = c);
    const l = await Gr(
      e,
      a,
      s,
      Fn(s, n)
    );
    no(l), Qr(l.status) ? Qn(e, t, n, r, o) : l.ok ? Ot(o) : Gi(r, o);
  } catch {
    O("send_failures"), Qn(e, t, n, r, o);
  } finally {
    Ve -= i, ze--, os();
  }
}
async function ru() {
  if (rn(P)) return 0;
  const e = C(), t = `${e.endpoint}${ns}`, n = await mc(
    e.endpoint,
    e.instanceId,
    async (r) => {
      const { body: o, encoding: i } = await Zr(r), s = {
        "X-OODLE-INSTANCE": e.instanceId,
        "X-API-KEY": e.apiKey,
        "Content-Type": "application/json"
      };
      i && (s["Content-Encoding"] = i);
      const c = await Gr(t, s, o, Fn(o, r));
      return no(c), c.ok ? "sent" : Qr(c.status) ? "failed" : "refused";
    }
  );
  return n > 0 && O("replay_outbox_resent", n), n;
}
const Tr = /* @__PURE__ */ new Map();
function no(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && Tr.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function rn(e) {
  const t = Tr.get(e);
  return t ? Date.now() >= t ? (Tr.delete(e), !1) : !0 : !1;
}
let Pt = null, Nt = null, Ut = null, br = null;
function ou(e) {
  br = e;
}
const ss = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function No() {
  typeof document > "u" || (Pt = () => {
    document.visibilityState === "hidden" && le(!0);
  }, Nt = () => {
    for (const e of vr)
      try {
        e();
      } catch {
      }
    le(!0);
  }, Ut = (e) => {
    e.persisted && br && br();
  }, document.addEventListener(
    "visibilitychange",
    Pt
  ), window.addEventListener(
    ss,
    Nt
  ), window.addEventListener(
    "pageshow",
    Ut
  ));
}
function iu() {
  Pt && (document.removeEventListener(
    "visibilitychange",
    Pt
  ), Pt = null), Nt && (window.removeEventListener(
    ss,
    Nt
  ), Nt = null), Ut && (window.removeEventListener(
    "pageshow",
    Ut
  ), Ut = null);
}
const En = /* @__PURE__ */ new Map();
function su(e, t) {
  En.set(e, t);
}
function au() {
  return En.size === 0 ? {} : Object.fromEntries(En);
}
function cu() {
  En.clear();
}
const uu = 100, lu = 1e4, Le = /* @__PURE__ */ new Set();
let as = 0, Ke = null;
function ro(e) {
  for (const t of Le)
    try {
      t(e);
    } catch {
    }
}
const fu = { kind: "dom" }, du = () => ro(fu);
function cs() {
  Ke || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Ke = new MutationObserver(du), Ke.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function Ar() {
  Le.size > 0 || !Ke || (Ke.disconnect(), Ke = null);
}
function us() {
  const e = as++;
  return ro({ kind: "start", index: e }), e;
}
function ls(e) {
  ro({ kind: "end", index: e });
}
function pu(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Le.add(t), cs(), () => {
    Le.delete(t), Ar();
  };
}
function fs(e, t, n = lu) {
  let r = null;
  const o = as;
  let i = 0, s = null, c = null, a = !1;
  const l = (d) => {
    a || (a = !0, s && clearTimeout(s), c && clearTimeout(c), Le.delete(f), Ar(), t(d));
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
    }, uu);
  };
  function f(d) {
    if (d.kind !== "dom") {
      if (d.index < o) return;
      i = Math.max(0, i + (d.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Le.add(f), cs(), u(), Number.isFinite(n) && (c = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    a = !0, s && clearTimeout(s), c && clearTimeout(c), Le.delete(f), Ar();
  };
}
var me, Ht, ds, Tn, ps = -1, on = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (ps = t.timeStamp, e(t));
  }), !0);
}, oo = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, qn = function() {
  var e = oo();
  return e && e.activationStart || 0;
}, Se = function(e, t) {
  var n = oo(), r = "navigate";
  return ps >= 0 ? r = "back-forward-cache" : n && (document.prerendering || qn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, io = function(e, t, n) {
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
}, Ee = function(e, t, n, r) {
  var o, i;
  return function(s) {
    t.value >= 0 && (s || r) && ((i = t.value - (o || 0)) || o === void 0) && (o = t.value, t.delta = i, t.rating = (function(c, a) {
      return c > a[1] ? "poor" : c > a[0] ? "needs-improvement" : "good";
    })(t.value, n), e(t));
  };
}, hs = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, so = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, ao = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, je = -1, Uo = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, bn = function(e) {
  document.visibilityState === "hidden" && je > -1 && (je = e.type === "visibilitychange" ? e.timeStamp : 0, hu());
}, Ho = function() {
  addEventListener("visibilitychange", bn, !0), addEventListener("prerenderingchange", bn, !0);
}, hu = function() {
  removeEventListener("visibilitychange", bn, !0), removeEventListener("prerenderingchange", bn, !0);
}, co = function() {
  return je < 0 && (je = Uo(), Ho(), on((function() {
    setTimeout((function() {
      je = Uo(), Ho();
    }), 0);
  }))), { get firstHiddenTime() {
    return je;
  } };
}, $n = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, Bo = [1800, 3e3], mu = function(e, t) {
  t = t || {}, $n((function() {
    var n, r = co(), o = Se("FCP"), i = io("paint", (function(s) {
      s.forEach((function(c) {
        c.name === "first-contentful-paint" && (i.disconnect(), c.startTime < r.firstHiddenTime && (o.value = Math.max(c.startTime - qn(), 0), o.entries.push(c), n(!0)));
      }));
    }));
    i && (n = Ee(e, o, Bo, t.reportAllChanges), on((function(s) {
      o = Se("FCP"), n = Ee(e, o, Bo, t.reportAllChanges), hs((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, yu = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = ao(e), document.visibilityState === "hidden" ? e() : (n = t(e), so(e)), n;
}, Fo = [2500, 4e3], er = {}, gu = function(e, t) {
  t = t || {}, $n((function() {
    var n, r = co(), o = Se("LCP"), i = function(a) {
      t.reportAllChanges || (a = a.slice(-1)), a.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - qn(), 0), o.entries = [l], n());
      }));
    }, s = io("largest-contentful-paint", i);
    if (s) {
      n = Ee(e, o, Fo, t.reportAllChanges);
      var c = ao((function() {
        er[o.id] || (i(s.takeRecords()), s.disconnect(), er[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(a) {
        addEventListener(a, (function() {
          return yu(c);
        }), { once: !0, capture: !0 });
      })), so(c), on((function(a) {
        o = Se("LCP"), n = Ee(e, o, Fo, t.reportAllChanges), hs((function() {
          o.value = performance.now() - a.timeStamp, er[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, qo = [800, 1800], _u = function e(t) {
  document.prerendering ? $n((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, vu = function(e, t) {
  t = t || {};
  var n = Se("TTFB"), r = Ee(e, n, qo, t.reportAllChanges);
  _u((function() {
    var o = oo();
    o && (n.value = Math.max(o.responseStart - qn(), 0), n.entries = [o], r(!0), on((function() {
      n = Se("TTFB", 0), (r = Ee(e, n, qo, t.reportAllChanges))(!0);
    })));
  }));
}, Tt = { passive: !0, capture: !0 }, wu = /* @__PURE__ */ new Date(), $o = function(e, t) {
  me || (me = t, Ht = e, ds = /* @__PURE__ */ new Date(), ys(removeEventListener), ms());
}, ms = function() {
  if (Ht >= 0 && Ht < ds - wu) {
    var e = { entryType: "first-input", name: me.type, target: me.target, cancelable: me.cancelable, startTime: me.timeStamp, processingStart: me.timeStamp + Ht };
    Tn.forEach((function(t) {
      t(e);
    })), Tn = [];
  }
}, Su = function(e) {
  if (e.cancelable) {
    var t = (e.timeStamp > 1e12 ? /* @__PURE__ */ new Date() : performance.now()) - e.timeStamp;
    e.type == "pointerdown" ? (function(n, r) {
      var o = function() {
        $o(n, r), s();
      }, i = function() {
        s();
      }, s = function() {
        removeEventListener("pointerup", o, Tt), removeEventListener("pointercancel", i, Tt);
      };
      addEventListener("pointerup", o, Tt), addEventListener("pointercancel", i, Tt);
    })(t, e) : $o(t, e);
  }
}, ys = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, Su, Tt);
  }));
}, jo = [100, 300], Eu = function(e, t) {
  t = t || {}, $n((function() {
    var n, r = co(), o = Se("FID"), i = function(a) {
      a.startTime < r.firstHiddenTime && (o.value = a.processingStart - a.startTime, o.entries.push(a), n(!0));
    }, s = function(a) {
      a.forEach(i);
    }, c = io("first-input", s);
    n = Ee(e, o, jo, t.reportAllChanges), c && (so(ao((function() {
      s(c.takeRecords()), c.disconnect();
    }))), on((function() {
      var a;
      o = Se("FID"), n = Ee(e, o, jo, t.reportAllChanges), Tn = [], Ht = -1, me = null, ys(addEventListener), a = i, Tn.push(a), ms();
    })));
  }));
};
const Tu = 3e3;
let Kt = null, gs = (e) => e.href, _ = null, ae = null, An = [];
function In() {
  return typeof performance < "u" ? performance.now() : 0;
}
function bu() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Bt(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function _s(e, t, n) {
  return {
    id: be(),
    sessionId: ee(),
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: gs(window.location),
    urlPath: ge(window.location.pathname),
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
    cancelIdle: null
  };
}
function Au(e) {
  const t = Array.from(e.interactions.values()).sort((r, o) => o - r);
  if (t.length === 0) return 0;
  const n = Math.min(t.length - 1, Math.floor(t.length / 50));
  return t[n];
}
function Iu(e) {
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
    page_load_ms: Math.round(e.loadingTimeMs),
    lcp_ms: n.lcp ?? 0,
    fcp_ms: n.fcp ?? 0,
    ttfb_ms: n.ttfb ?? 0,
    fid_ms: n.fid ?? 0,
    inp_ms: Au(e),
    cls: Math.round(e.cls.value * 1e4) / 1e4,
    dns_ms: n.dns_ms ?? 0,
    connect_ms: n.connect_ms ?? 0,
    tls_ms: n.tls_ms ?? 0,
    download_ms: n.download_ms ?? 0,
    dom_interactive_ms: n.dom_interactive_ms ?? 0,
    dom_complete_ms: n.dom_complete_ms ?? 0
  };
}
function ht(e) {
  if (!(!Kt || !e.sessionId)) {
    if (e.endEpoch !== void 0) {
      if (e.expirySent) return;
      e.expirySent = !0;
    } else if (e.active) {
      const t = Va(e.sessionId);
      t !== null && (e.active = !1, e.endEpoch = Math.max(e.startEpoch, t), e.expirySent = !0, e.cancelIdle && e.cancelIdle(), _ === e && (_ = null));
    }
    e.seq++, Kt(Iu(e), e.sessionId);
  }
}
function vs() {
  ae && (clearTimeout(ae), ae = null), _ && ht(_);
}
function Jt() {
  ae || !_ || (ae = setTimeout(() => {
    ae = null, _ && ht(_);
  }, Tu));
}
const ku = 5 * 6e4, Ft = /* @__PURE__ */ new Map();
function Cu(e) {
  const t = Date.now();
  for (const [n, r] of Ft) r.until <= t && Ft.delete(n);
  Ft.set(e.id, { v: e, until: t + ku });
}
function kn() {
  const e = _;
  e && (Cu(e), e.cancelIdle && e.cancelIdle(), ae && (clearTimeout(ae), ae = null), e.active = !1, ht(e), _ = null);
}
function ws(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = fs(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, _ !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), vs());
    },
    1 / 0
  );
}
function Cn(e, t, n) {
  kn();
  const r = _s(e, t, n);
  r.sessionId && (_ = r, ht(r), ws(r));
}
function Ss() {
  return (_ == null ? void 0 : _.id) ?? "";
}
function Mu() {
  return (_ == null ? void 0 : _.urlPath) ?? "";
}
function Lu(e) {
  const t = typeof e.view_id == "string" ? e.view_id : "";
  let n = _, r = !1;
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
    r ? ht(n) : Jt();
  }
}
function Ru(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function tr(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), An.push(() => r.disconnect());
    } catch {
    }
}
function Ou(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function xu() {
  tr("layout-shift", (t) => {
    const n = _;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (Ou(n, o.value, o.startTime), r = !0);
    r && Jt();
  });
  const e = (t) => {
    const n = _;
    if (!n) return;
    let r = !1;
    for (const o of t) {
      if (!o.interactionId || o.startTime < n.startPerf) continue;
      const i = n.interactions.get(o.interactionId) ?? 0;
      o.duration > i && (n.interactions.set(o.interactionId, o.duration), r = !0);
    }
    r && Jt();
  };
  tr("event", e, { durationThreshold: 40 }), tr("first-input", e);
}
function Du(e) {
  const t = (o, i) => {
    _ !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, _ === e && Jt());
  };
  try {
    gu((o) => t("lcp", o.value)), mu((o) => t("fcp", o.value)), vu((o) => t("ttfb", o.value)), Eu((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    Ru(e) ? _ === e && Jt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Je = "", fn = !1;
function qe() {
  const e = Bt(window.location);
  e !== Je && (Je = e, Cn("route_change", Date.now(), In()));
}
function Pu(e, t) {
  if (typeof window > "u") return;
  Es(), fn = !1, Kt = e, gs = t, Je = Bt(window.location);
  const n = bu(), r = _s("initial_load", n, 0);
  r.sessionId && (_ = r, ht(r), ws(r), Du(r)), xu();
  const o = history.pushState, i = history.replaceState;
  history.pushState = function(...u) {
    o.apply(this, u), qe();
  }, history.replaceState = function(...u) {
    i.apply(this, u), qe();
  }, window.addEventListener("popstate", qe), window.addEventListener("hashchange", qe);
  const s = () => {
    document.visibilityState === "hidden" && (_ && _.hiddenAt === void 0 && (_.hiddenAt = Date.now()), vs());
  };
  document.addEventListener("visibilitychange", s);
  const c = () => {
    kn(), fn = !0;
  };
  window.addEventListener("pagehide", c);
  const a = (u) => {
    u.persisted && (fn = !1, Je = Bt(window.location), Cn("bf_cache", Date.now(), In()));
  };
  window.addEventListener("pageshow", a);
  const l = Fa((u) => {
    _ && _.sessionId === u && kn(), Je = Bt(window.location), Cn("route_change", Date.now(), In());
  });
  An.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", qe), window.removeEventListener("hashchange", qe), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", c), window.removeEventListener("pageshow", a), l();
  });
}
function Nu() {
  _ || fn || !Kt || typeof window > "u" || (Je = Bt(window.location), Cn("route_change", Date.now(), In()));
}
function Es() {
  kn(), Ft.clear();
  for (const e of An) e();
  An = [], Kt = null, _ = null;
}
const Uu = 3, Hu = 1e3;
let Mn = null, G = null;
const ce = [], uo = [];
let dn = null;
function Bu() {
  for (let e = ce.length - 1; e >= 0; e--)
    if (!ce[e].done) return ce[e].id;
  return "";
}
function Fu(e) {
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
function Ts(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function qu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : Ts(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Xo(e, t, n = 1, r = !1) {
  if (!Mn) return;
  const o = qu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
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
    view_url_path: e.viewPath,
    click_x: e.x,
    click_y: e.y,
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight
  };
  Mn(s);
}
function Ln() {
  const e = G;
  if (G = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= Uu && !o) {
      const i = e.clicks[0], s = e.clicks.some(Ts);
      for (const c of e.clicks.slice(1))
        i.errorCount += c.errorCount, i.resourceCount += c.resourceCount, i.longTaskCount += c.longTaskCount, i.hadActivity = i.hadActivity || c.hadActivity;
      Xo(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Xo(i, !1);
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
  qt.add(r), r.poll = setInterval(() => {
    t() && (clearInterval(r.poll), qt.delete(r), n());
  }, 50), uo.push(() => {
    clearInterval(r.poll), qt.delete(r);
  });
}
const qt = /* @__PURE__ */ new Set();
function $u() {
  const e = Date.now();
  for (const t of ce)
    t.done || (t.hadActivity = !0, t.userInput = lo >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  G && Ln();
  for (const t of [...qt])
    t.poll && clearInterval(t.poll), qt.delete(t), t.flush();
}
function ju(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function Xu() {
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
), zu = 10;
function Ie(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function vt(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function Yu(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!ur(i)) return Ie($t(i));
  }
  if (e.tagName === "INPUT") {
    const i = vt(e, "type");
    if (i === "button" || i === "submit" || i === "reset")
      return Ie(e.value ?? "");
  }
  const n = vt(e, "role");
  if (["BUTTON", "LABEL", "A"].includes(e.tagName) || n === "button" || n === "link") {
    const i = Ie($t(e));
    if (i) return i;
  }
  const r = vt(e, "aria-label");
  if (r) return Ie(r);
  const o = vt(e, "aria-labelledby");
  if (o) {
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !ur(s)).map((s) => $t(s)).join(" ");
    if (i.trim()) return Ie(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = vt(e, i);
    if (s) return Ie(s);
  }
  return "";
}
function Wu(e) {
  for (const t of [Yu, (n) => Ie($t(n))]) {
    let n = e;
    for (let r = 0; n && r <= zu && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const Ku = Ei + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", Ju = /* @__PURE__ */ new Set([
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
    for (let c = s.firstChild; c; c = c.nextSibling) {
      if (n.length + r.length >= t) return !1;
      if (c.nodeType === 3)
        r += c.nodeValue ?? "";
      else if (c.nodeType === 1) {
        let a = !0;
        try {
          a = c.matches(Ku);
        } catch {
          a = !0;
        }
        if (a) {
          o();
          continue;
        }
        const l = Ju.has(c.tagName);
        if (l && o(), !i(c)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let lo = 0, Rn = !1, pn = null, hn = null;
function On() {
  pn && pn(), pn = null, hn && clearTimeout(hn), hn = null;
}
function Vo() {
  On(), Rn = !1, pn = pu(() => {
    Rn = !0;
  }), hn = setTimeout(On, 1e3);
}
let wt = null;
function Gu(e) {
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
  const r = Rn;
  Rn = !1, On();
  const o = nl(t), i = Zu(t), s = i === null && ur(t), c = i === null && !s ? Wu(t) : null, a = (c == null ? void 0 : c.el) ?? t, l = a.tagName.toLowerCase(), u = i ?? (c ? $t(a).slice(0, 200) : ""), f = i !== null ? `${l}[${i}]` : c ? `${l}[${c.name}]` : tl(t, l), d = {
    id: be(),
    startMs: Date.now(),
    viewId: Ss(),
    viewPath: Mu(),
    target: f,
    selector: o,
    text: u,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !el(ju(t), Vu),
    selected: Xu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  ce.push(d), uo.push(
    fs(d.startMs, (m) => {
      d.hadActivity = m.hadActivity || r, d.userInput = lo >= d.startMs, d.loadingTimeMs = m.endMs !== null && !m.timedOut ? Math.max(0, m.endMs - d.startMs) : 0, d.done = !0;
    })
  ), G && G.selector === o ? G.clicks.push(d) : (Ln(), G = { selector: o, clicks: [d], timer: null });
  const p = G;
  p.timer && clearTimeout(p.timer), p.timer = setTimeout(() => {
    G === p && Ln();
  }, Hu);
}
function Qu(e) {
  if (typeof document > "u") return;
  bs(), Mn = e;
  const t = (o) => Gu(o), n = () => {
    lo = Date.now();
  }, r = Wc($u);
  document.addEventListener("pointerdown", Vo, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), dn = () => {
    r(), On(), document.removeEventListener("pointerdown", Vo, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function bs() {
  G && Ln();
  for (const e of uo.splice(0)) e();
  ce.splice(0), dn && dn(), dn = null, Mn = null;
}
const zo = "data-oodle-action-name";
function Zu(e) {
  var t;
  try {
    const n = typeof e.closest == "function" ? e.closest(`[${zo}]`) : null, r = (t = n == null ? void 0 : n.getAttribute(zo)) == null ? void 0 : t.trim();
    return r ? r.slice(0, 200) : null;
  } catch {
    return null;
  }
}
function el(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function tl(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function nl(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const Ge = "[REDACTED]", rl = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, ol = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function As(e, t, n) {
  const r = /* @__PURE__ */ new Set(), o = [];
  if (Array.isArray(n))
    for (const i of n)
      typeof i == "string" ? r.add(t(i)) : i instanceof RegExp && o.push(i);
  return (i) => {
    const s = t(i);
    if (e.test(s) || r.has(s)) return !0;
    for (const c of o)
      if (c.lastIndex = 0, c.test(i)) return !0;
    return !1;
  };
}
function Is(e) {
  return As(
    rl,
    (t) => t.toLowerCase(),
    e
  );
}
function ks(e) {
  return As(
    ol,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function il(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const sl = /\b\d(?:[ -]?\d){12,18}\b/g;
function al(e) {
  return e.replace(sl, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && il(n) ? Ge : t;
  });
}
function Ir(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const c = Ir(s, t, n + 1);
      return c === void 0 ? s : (r = !0, c);
    });
    return r ? i : void 0;
  }
  const o = /* @__PURE__ */ Object.create(null);
  for (const [i, s] of Object.entries(e)) {
    if (t(i) && s !== null && s !== "") {
      o[i] = Ge, r = !0;
      continue;
    }
    const c = Ir(s, t, n + 1);
    c === void 0 ? o[i] = s : (o[i] = c, r = !0);
  }
  return r ? o : void 0;
}
const nr = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, cl = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function ul(e, t) {
  let n = "", r = 0;
  nr.lastIndex = 0;
  let o;
  for (; (o = nr.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${Ge}"`;
    const c = cl.exec(s);
    if (!c)
      return s[0] === '"' ? n + e.slice(r, i) + `"${Ge}"` : n + e.slice(r);
    c[1] === '""' || c[1] === "null" || (n += e.slice(r, i) + `"${Ge}"`, r = i + c[1].length, nr.lastIndex = r);
  }
  return n + e.slice(r);
}
function ll(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function fl(e, t) {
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
      const s = Ir(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = ul(e, t);
  } else if (ll(n))
    try {
      const o = new URLSearchParams(e);
      let i = !1;
      if (o.forEach((s, c) => {
        t(c) && s && (i = !0);
      }), i) {
        const s = new URLSearchParams();
        o.forEach((c, a) => {
          s.append(a, t(a) && c ? Ge : c);
        }), r = s.toString();
      }
    } catch {
    }
  return al(r);
}
const dl = 50, Yo = 200, Wo = /* @__PURE__ */ new Map();
function pl(e) {
  let t = Wo.get(e);
  return t || (t = {
    tokens: Yo,
    lastRefill: Date.now(),
    rate: dl,
    burst: Yo
  }, Wo.set(e, t)), t;
}
function hl(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function ml(e) {
  const t = pl(e);
  return hl(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let kr = null, Cr = null;
function Zf(e, t) {
  kr = e, Cr = t;
}
const yl = "00000000000000000000000000000000";
function Cs() {
  if (!kr || !Cr) return null;
  try {
    const e = kr.getSpan(
      Cr.active()
    );
    if (!e) return null;
    const t = e.spanContext();
    return !t.traceId || t.traceId === yl ? null : {
      traceId: t.traceId,
      spanId: t.spanId
    };
  } catch {
    return null;
  }
}
const Ko = 100, gl = 10, Jo = 5e3, _l = 3, vl = 0;
function wl(e, t = () => Date.now()) {
  const n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  function o() {
    n.clear(), r.clear();
  }
  function i(a) {
    const l = r.get(a);
    if (l !== void 0) return l;
    let u = a;
    const f = e();
    if (f)
      try {
        const d = f.getNode(a), p = d && d.closest ? d.closest("svg") : null;
        if (p) {
          const m = f.getId(p);
          m !== -1 && (u = m);
        }
      } catch {
      }
    return r.size < Jo && r.set(a, u), u;
  }
  function s(a) {
    const l = i(a), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= Jo)
        return !0;
      f = {
        tokens: Ko,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const d = (u - f.lastRefillMs) / 1e3;
    return d > 0 && (f.tokens = Math.min(
      Ko,
      f.tokens + d * gl
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function c(a) {
    var m, g, A;
    if (a.type !== _l)
      return { event: a, dropped: 0 };
    const l = a.data;
    if (!l || l.source !== vl || !l.attributes || l.attributes.length === 0)
      return { event: a, dropped: 0 };
    const u = l.attributes.length, f = l.attributes.filter(
      (M) => s(M.id)
    ), d = u - f.length;
    return d === 0 ? { event: a, dropped: 0 } : (l.attributes = f, {
      event: f.length > 0 || (((m = l.adds) == null ? void 0 : m.length) ?? 0) > 0 || (((g = l.removes) == null ? void 0 : g.length) ?? 0) > 0 || (((A = l.texts) == null ? void 0 : A.length) ?? 0) > 0 ? a : null,
      dropped: d
    });
  }
  return { throttle: c, reset: o };
}
const Go = 1, rr = 2;
function Sl(e) {
  if (e.length < 2) return e;
  const t = /* @__PURE__ */ new Map();
  for (let c = 0; c < e.length; c++)
    t.set(e[c].node.id, c);
  let n = !1;
  for (let c = 0; c < e.length && !n; c++) {
    const a = e[c], l = t.get(a.parentId), u = a.nextId != null ? t.get(a.nextId) : void 0;
    (l !== void 0 && l > c || u !== void 0 && u > c) && (n = !0);
  }
  if (!n) return e;
  const r = new Uint8Array(e.length), o = [], i = [], s = (c) => {
    const a = e[c], l = [], u = t.get(a.parentId);
    if (u !== void 0 && u !== c && l.push(u), a.nextId != null) {
      const f = t.get(a.nextId);
      f !== void 0 && f !== c && l.push(f);
    }
    return l;
  };
  for (let c = 0; c < e.length; c++)
    if (r[c] !== rr)
      for (i.push(c); i.length > 0; ) {
        const a = i[i.length - 1];
        if (r[a] === rr) {
          i.pop();
          continue;
        }
        if (r[a] === Go) {
          r[a] = rr, o.push(e[a]), i.pop();
          continue;
        }
        r[a] = Go;
        const l = s(a);
        for (let u = l.length - 1; u >= 0; u--)
          r[l[u]] === 0 && i.push(l[u]);
      }
  return o;
}
const El = 100, Tl = 16, Ms = [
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
let mn = !1, _e = [], Qe = null, Ze = null, xn = !1, or = !1, Mr = null;
function ed(e) {
  return (t, n) => {
    if (!mn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = _e[_e.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      _e.push({ cb: e, records: t, observer: n });
    Al();
  };
}
function ct() {
  if (Rs(), !or) {
    or = !0;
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
      or = !1;
    }
  }
}
function bl() {
  Rs(), _e = [];
}
function Ls(e, t) {
  if (Mr = e ? t ?? null : null, e !== mn) {
    if (!e) {
      ct(), kl(), mn = !1;
      return;
    }
    mn = !0, Il();
  }
}
function Al() {
  if (!(Qe !== null || Ze !== null)) {
    if (typeof requestIdleCallback == "function") {
      Qe = requestIdleCallback(
        () => {
          Qe = null, ct();
        },
        { timeout: El }
      );
      return;
    }
    Ze = setTimeout(() => {
      Ze = null, ct();
    }, Tl);
  }
}
function Rs() {
  Qe !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(Qe), Qe = null), Ze !== null && (clearTimeout(Ze), Ze = null);
}
function Os(e) {
  if (_e.length !== 0) {
    if (Mr) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && Mr(n)) return;
      } catch {
      }
    }
    ct();
  }
}
const xs = {
  capture: !0,
  passive: !0
};
function Il() {
  if (!xn && !(typeof window > "u")) {
    for (const e of Ms)
      window.addEventListener(
        e,
        Os,
        xs
      );
    xn = !0;
  }
}
function kl() {
  if (xn) {
    for (const e of Ms)
      window.removeEventListener(
        e,
        Os,
        xs
      );
    xn = !1;
  }
}
const Qo = "replay", Cl = 200, Ml = 6e4, Ll = 5e3, Rl = 8e6, fo = 2, Ol = 3, xl = 4, Dl = 0, Zo = 3e3, Ds = 5e3, Pl = 3, Nl = 3e4, Ul = 5e3, Hl = 16, Bl = 100, Fl = 4, ql = 30, ei = 32, ti = 250, $l = 36e4;
function jl() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const Xl = 3e5, Vl = 9e5, zl = 1e3;
let ue = null, V = null, St = null, ut = [], lt = 0, ke = "", Ps = "", Dn = "", Lr = 0, Ns = 0, ir = "", ie = 0, Re = Date.now(), fe = !1, Gt = 0, Ce = null, Pe = !1, et = null, Us = 0, re = [], K = 0, tt = null, ye = null, Ne = 0, Qt = 0, nt = null;
function Te() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const po = wl(
  () => (ue == null ? void 0 : ue.mirror) ?? null
);
let rt = null, Me = null, ot = !1, Zt = !1, ho = 0, yn = null, se = null;
function Yl() {
  tt && (clearTimeout(tt), tt = null), ye && (ye(), ye = null);
}
function Rr(e, t) {
  Yl();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    ql
  ) : null, r = e ? Te() + (n ?? Fl) : Number.POSITIVE_INFINITY;
  for (; K < re.length; ) {
    const o = Math.min(
      K + ei,
      re.length
    );
    for (; K < o; )
      Or(
        re[K++]
      );
    if (Te() >= r) break;
  }
  if (K >= re.length) {
    re = [], K = 0;
    return;
  }
  K >= ei * 8 && (re = re.slice(K), K = 0), Hs();
}
function Pn() {
  Rr(!1);
}
function Hs() {
  if (!tt) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ye = null, Rr(!0, t);
        },
        { timeout: Bl }
      );
      ye = () => cancelIdleCallback(e);
    }
    tt = setTimeout(() => {
      tt = null, ye && (ye(), ye = null), Rr(!0);
    }, Hl);
  }
}
function en(e = !1) {
  if (Pe = !0, et) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Re, r = Math.max(
      0,
      Ds - n
    ), o = Date.now() - Us, i = Math.max(
      0,
      Ul - o
    );
    t = Math.max(
      r,
      i
    );
  }
  et = setTimeout(() => {
    et = null, Wl();
  }, t);
}
function Wl() {
  if (!Pe || !ue || !V || fe) return;
  Gt++;
  const e = Ne > ti ? 1 : Pl;
  if (Gt > e) {
    Zl();
    return;
  }
  Us = Date.now(), ie = 0, Re = Date.now();
  try {
    Bs(), O("replay_rebases"), Ne > ti && O(
      "replay_expensive_snapshots"
    );
  } catch {
    dt(), ft();
  }
}
function Bs() {
  if (!ue) return;
  ct();
  const e = Te();
  ue.takeFullSnapshot(!0), Ne = Te() - e, Bi(Ne);
}
function Kl() {
  nt || Qt !== 0 && (Date.now() - Qt <= $l || (nt = setTimeout(() => {
    if (nt = null, !(!ue || !V) && !(fe || Pe))
      try {
        Bs();
      } catch {
        dt(), ft();
      }
  }, 0)));
}
function Jl() {
  nt && (clearTimeout(nt), nt = null);
}
function ni() {
  O("replay_events_dropped");
}
function Fs() {
  if (ke) return !1;
  ke = ee(), Ns = Wa(), Ps = za() ? "" : Mi();
  const e = ir !== "" && ir !== ke;
  return ir = ke, e;
}
function sn() {
  if (Ql(), ut.length === 0) return;
  if (rn(Qo)) {
    Gl(), qs();
    return;
  }
  Fs();
  const e = ke, t = Ns, n = Ps, r = ut.splice(0), o = lt;
  lt = 0, ke = "";
  const i = Lr, s = r.some((c) => c.type === fo) ? () => {
    i === Lr && (Dn = e);
  } : void 0;
  to(
    Qo,
    {
      session_id: e,
      // Segments are keyed by tab: tabs share a session. A tab
      // that adopted a session from an older SDK sends none, so
      // its segments stay where the old ones are.
      ...n ? { tab_id: n } : {},
      segment_index: t,
      events: r
    },
    o,
    s
  );
}
function Gl() {
  lt <= Rl || (O(
    "replay_events_dropped",
    ut.length
  ), ut.length = 0, lt = 0, en());
}
let it = null;
function Ql() {
  it && (clearTimeout(it), it = null);
}
function qs() {
  if (it) return;
  const e = C().replayFlushIntervalMs ?? Ll;
  it = setTimeout(() => {
    it = null, sn();
  }, e);
}
function Or(e) {
  !ke && !ee() || (Fs() && e.type !== fo && en(!0), ut.push(e), lt += vn(e), ut.length >= Cl || lt >= Ml ? sn() : qs());
}
function Zl() {
  fe = !0, O("replay_overload_pauses"), dt(), Ce && clearTimeout(Ce), Ce = setTimeout(() => {
    Ce = null, fe = !1, Gt = 0, ie = 0, Re = Date.now(), !ot && !Zt && se && ft();
  }, Nl);
}
function ef(e) {
  if (fe) return;
  if (e.type === fo) {
    Pn(), Pe = !1, Qt = Date.now(), ie = 0, Re = Date.now(), Or(e);
    return;
  }
  if (e.type === xl) {
    const o = e.data;
    typeof o.href == "string" && (o.href = ga(o.href));
  }
  if (e.type !== Ol) {
    Pn(), Or(e);
    return;
  }
  if (Pe) {
    ni(), en();
    return;
  }
  Kl();
  const t = e.data;
  t && t.source === Dl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = Sl(t.adds));
  const n = Date.now();
  n - Re > Ds && (ie <= Zo && (Gt = 0), ie = 0, Re = n);
  const r = po.throttle(e);
  if (r.dropped > 0 && O(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (ie++, ie > Zo) {
      ni(), en();
      return;
    }
    re.push(r.event), Hs();
  }
}
async function ft() {
  if (se && !fe && !V)
    return St || (St = tf().finally(
      () => {
        St = null;
      }
    ), St);
}
async function tf() {
  if (!se) return;
  const { record: e } = await import("./rrweb-CsYe77Rq.js");
  if (!se || fe || V) return;
  ue = e, Pe = !1, ie = 0, Re = Date.now(), po.reset(), Qt = 0, Ls(
    C().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = Te();
  V = e({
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
        ef(r);
      } catch {
        O("replay_emit_errors");
      }
    },
    /**
     * Applies the same containment to rrweb's own
     * observers, which are otherwise wrapped only when
     * a handler is supplied.
     */
    errorHandler: () => !0,
    maskAllInputs: se.maskAllInputs,
    maskInputOptions: se.maskInputOptions,
    maskTextFn: se.maskTextContent ? () => "•••" : void 0,
    blockSelector: wi,
    maskTextSelector: Si,
    recordCrossOriginIframes: !1
  }) ?? null, V && t && (Ne = Te() - n, Bi(Ne)), setTimeout(() => sn(), 200);
}
function dt() {
  Jl(), Ls(!1), V && (V(), V = null), bl(), et && (clearTimeout(et), et = null), Pe = !1, Pn(), sn();
}
function nf() {
  const e = C(), t = e.replayIdlePauseMs ?? Xl, n = e.replayIdleExpireMs ?? Vl;
  rt && clearTimeout(rt), Me && (clearTimeout(Me), Me = null), rt = setTimeout(() => {
    ot = !0, dt();
  }, t), Me = setTimeout(() => {
    Zt = !0, dt();
  }, n);
}
function gn() {
  ho = Te(), nf();
}
function rf() {
  if (Zt) {
    if (!Ri()) return;
    Zt = !1, ot = !1, ft(), gn();
    return;
  }
  if (ot) {
    ot = !1, ft(), gn();
    return;
  }
  Te() - ho >= zl && gn();
}
function of() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => rf(), n = { passive: !0, capture: !0 };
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
function sf() {
  yn && (yn(), yn = null), rt && (clearTimeout(rt), rt = null), Me && (clearTimeout(Me), Me = null);
}
function af() {
  ct(), Pn(), sn();
}
async function cf() {
  const t = C().privacyLevel ?? "mask-user-input";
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
  } : o = !1, se = {
    privacyLevel: t,
    maskAllInputs: o,
    maskInputOptions: n,
    maskTextContent: r
  }, Qc(() => {
    V && en();
  }), is(af), await ft(), of(), gn();
}
function uf() {
  return V !== null && !fe;
}
function lf(e = ee()) {
  return Dn !== "" && Dn === e;
}
function ff() {
  dt(), sf(), is(null), Ce && (clearTimeout(Ce), Ce = null), ot = !1, Zt = !1, ho = 0, fe = !1, Dn = "", Lr++, Gt = 0, ie = 0, Ne = 0, Qt = 0, re = [], K = 0, po.reset(), se = null, ue = null;
}
let B = [], oe = null;
const df = [
  "error",
  "action",
  "console",
  "resource"
];
function pf(e) {
  return df.includes(e) && (rn(e) || !ml(e)) ? (O("events_rate_limited"), !0) : !1;
}
function $s(e, t) {
  const n = e.origin + ge(e.pathname);
  if (!Array.isArray(t) || t.length === 0 || !e.search)
    return n;
  const r = new URLSearchParams(e.search), o = new URLSearchParams();
  r.forEach((s, c) => {
    t.includes(c) && o.append(c, s);
  });
  const i = o.toString();
  return i ? n + "?" + i : n;
}
function hf() {
  if (!oe) {
    const e = navigator.userAgent;
    oe = {
      device_type: Xf(e),
      browser_name: Vf(e),
      browser_version: zf(e),
      os_name: Yf(e),
      os_version: Wf(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function mf() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function js(e) {
  hf();
  const t = Ga(), n = au(), r = C(), o = e ?? ee(), i = {
    event_id: be(),
    session_id: o,
    tab_id: Mi(),
    view_id: Ss(),
    action_id: Bu(),
    ...Sa(
      Pi(),
      Za(),
      ec()
    ),
    user_status: tc(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: $s(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: ge(window.location.pathname),
    referrer_url: _a(document.referrer),
    device_type: oe.device_type,
    browser_name: oe.browser_name,
    browser_version: oe.browser_version,
    os_name: oe.os_name,
    os_version: oe.os_version,
    user_agent: wa() ? oe.user_agent : "",
    language: oe.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: uf() && lf(o) ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function yf(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const Xs = "events", gf = ["session_id", "event_type", "timestamp"];
let ri = !1;
function Vs(e) {
  const t = C().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of gf) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (ea(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return ri || (ri = !0, Pr(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function zs(e) {
  Ya() && (e.session_is_new = 1);
}
function U(e) {
  if (!ee() || !Li() || rn("events")) return;
  Nu();
  const t = e(), n = t.event_type;
  if (pf(n)) return;
  n === "resource" && Of(t), Di(n), Lu(t), Fu(t);
  const r = { ...js(), ...t };
  zs(r);
  const o = Vs(r);
  o && to(Xs, o);
}
function mo(e) {
  yf(
    () => U(e)
  );
}
function _f(e, t) {
  if (!Li() || rn("events")) return;
  e.view_update_seq === 1 && Di("view");
  const n = {
    ...js(t),
    ...e,
    action_id: "",
    connection_type: mf(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === ee() && zs(n);
  const r = Vs(n);
  r && nu(
    Xs,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, c = o;
      return c.view_is_new === 1 && (s.view_is_new = 1), c.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function vf(e) {
  U(() => e);
}
function wf() {
  Pu(
    _f,
    (e) => $s(e, C().viewUrlQueryParams)
  ), Qu(vf), Sf(), Af(), Cf(), Hf(), Bf(), Ff(), qf();
}
function Sf() {
  const e = (n) => {
    U(() => {
      var i, s, c;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: Vt(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: Hr(
          ((c = n.error) == null ? void 0 : c.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => Ws(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), xr = !0, B.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), xr = !1;
  });
}
let xr = !1;
const oi = /* @__PURE__ */ new WeakSet(), Ys = /* @__PURE__ */ new WeakSet();
function Ws(e) {
  e !== null && typeof e == "object" && (oi.has(e) || (oi.add(e), Ys.has(e))) || U(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: Vt(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: Hr((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let ii = !1;
function td() {
  const e = globalThis.Zone;
  if (ii || !e || typeof e.__symbol__ != "function")
    return;
  ii = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (xr)
      try {
        Ws(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function Ks(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const st = 8192;
function Ef(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${st} bytes omitted]`;
}
function Tf(e) {
  if (typeof e == "string") return e;
  if (Ks(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (vn(
    e,
    st + 1
  ) > st)
    return Ef(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function bf(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= st) break;
    t && (t += " "), t += Tf(n);
  }
  return t.length > st ? t.slice(0, st) + "… [truncated]" : t;
}
function Af() {
  for (const e of va()) {
    const t = console[e], n = (...r) => {
      try {
        const o = Vt(bf(r)), i = e === "error" ? r.find(Ks) : void 0;
        i && typeof i == "object" && Ys.add(i), U(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = Vt(i.message), s.error_stack = Hr(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[_i] = t, console[e] = n, B.push(() => {
      console[e] = t;
    });
  }
}
const Dr = "oodle_rum_tab_hidden";
function si(e) {
  try {
    e ? sessionStorage.setItem(Dr, "1") : sessionStorage.removeItem(Dr);
  } catch {
  }
}
function If() {
  try {
    return sessionStorage.getItem(Dr) === "1";
  } catch {
    return !1;
  }
}
function kf() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && If() && (si(!1), U(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, si(n), U(() => ({
      event_type: "visibility",
      action_type: n ? "tab_hidden" : "tab_visible"
    })), n || le());
  };
  document.addEventListener(
    "visibilitychange",
    t
  ), B.push(() => {
    document.removeEventListener(
      "visibilitychange",
      t
    );
  });
}
function yo(e) {
  const t = C().endpoint;
  return e.startsWith(t);
}
function Cf() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || yo(r.name))
          continue;
        const i = Xt(r.name), s = Js(r), c = Mf(o, r.name);
        mo(
          () => ({
            event_type: "resource",
            resource_url: i,
            resource_method: "",
            resource_duration_ms: Math.round(r.duration),
            resource_size: r.transferSize ?? 0,
            resource_type: c,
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
  }), B.push(() => e.disconnect()), typeof performance < "u") {
    const t = () => {
      performance.clearResourceTimings();
    };
    performance.addEventListener(
      "resourcetimingbufferfull",
      t
    ), B.push(() => {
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
function Js(e) {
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
function Gs(e, t) {
  try {
    const n = performance.getEntriesByName(
      Qs(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...Js(o),
          resource_size: o.transferSize ?? 0
        };
    }
  } catch {
  }
  return {};
}
function Nn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), Array.from(t).map(
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function Qs(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function sr(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function Zs(e) {
  const t = Qs(e), n = C();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = sr(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && sr(
    t,
    e,
    s.urls
  ) && (i = s);
  let c = !1;
  const a = n.forwardNetworkHeaders;
  return a && (c = sr(
    t,
    e,
    a.urls
  )), {
    resolved: t,
    trace: r,
    bodyCfg: i,
    captureHeaders: c
  };
}
let ai = null, ci = Is(void 0);
function jt(e) {
  const t = C().redactHeaders;
  return t !== ai && (ai = t, ci = Is(t)), ci(e);
}
function Lf(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    jt(r) || (t[r] = e[n]);
  }
  return t;
}
const ui = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let li = !1;
function ea(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function fi(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function di(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let pi = null, hi = ks(void 0);
function Rf() {
  const e = C().redactBodyKeys;
  return e !== pi && (pi = e, hi = ks(e)), hi;
}
function Of(e) {
  var c;
  if (!ui.some((a) => e[a])) return;
  for (const a of ["request_body", "response_body"])
    typeof e[a] == "string" && e[a] && (e[a] = fl(e[a], Rf()));
  const t = C().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: fi(e.request_headers),
    responseHeaders: fi(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const a = t(n);
    if (ea(a))
      throw new Error("it returned a promise; it must be synchronous");
    r = a === void 0 ? n : a;
  } catch (a) {
    li || (li = !0, Pr(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(a)}`
    )), r = null;
  }
  for (const a of ui) delete e[a];
  if (!r || typeof r != "object") return;
  const o = ((c = C().forwardNetworkBodies) == null ? void 0 : c.maxBodySize) ?? 65536, i = di(r.requestHeaders), s = di(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = ve(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = ve(r.responseBody, o));
}
function ta(e) {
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
function xf(e) {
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
    const { done: s, value: c } = await n.read();
    if (s) break;
    o += r.decode(c, {
      stream: !0
    });
  }
  return n.cancel(), o.slice(0, t);
}
function Pf(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function Nf(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      ta(
        e
      )
    );
  } catch {
    return "";
  }
}
function mi(e) {
  try {
    return JSON.stringify(
      ta(e)
    );
  } catch {
    return "";
  }
}
function na(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function Uf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: ve(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: ve(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : na(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => ve(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function ra(e, t, n) {
  const r = function(o, i) {
    const s = Pf(o);
    if (yo(s))
      return t.apply(e, [
        o,
        i
      ]);
    const c = na(o), a = ((i == null ? void 0 : i.method) ?? (c ? o.method : "GET")).toUpperCase(), l = performance.now(), u = Zs(s), f = us();
    let d = !1;
    const p = () => {
      d || (d = !0, ls(f));
    };
    let m = "", g = "";
    if (n.injectTracing) {
      const b = Cs();
      if (b)
        m = b.traceId, g = b.spanId;
      else if (u.trace) {
        m = Nn(16), g = Nn(8);
        const E = new Headers(
          (i == null ? void 0 : i.headers) ?? {}
        );
        E.set(
          "traceparent",
          `00-${m}-${g}-01`
        ), i = { ...i, headers: E };
      }
    }
    let A = "", M = null;
    if (u.bodyCfg) {
      const b = u.bodyCfg.maxBodySize ?? 65536, E = Uf(
        i,
        o,
        b
      );
      A = E.sync, M = E.asyncP;
    }
    let k = "";
    return u.captureHeaders && (i != null && i.headers ? k = Nf(
      i.headers
    ) : c && (k = mi(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      p();
      const E = b.status, L = Math.round(
        performance.now() - l
      );
      let v = "";
      u.captureHeaders && (v = mi(
        b.headers
      ));
      const w = (h) => {
        const T = {
          event_type: "resource",
          resource_url: Xt(s),
          resource_method: a,
          resource_status: E,
          resource_duration_ms: L,
          resource_size: 0,
          resource_type: "fetch",
          ...Gs(s, l)
        };
        return m && (T.trace_id = m, T.span_id = g), h && (T.request_body = h), k && (T.request_headers = k), v && (T.response_headers = v), T;
      }, y = M || Promise.resolve(A);
      if (u.bodyCfg) {
        const h = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          y,
          Df(
            b.clone(),
            h
          ).catch(() => "")
        ]).then(([T, te]) => {
          U(() => {
            const x = w(T);
            return te && (x.response_body = te), x;
          });
        }).catch(() => {
          y.then((T) => {
            U(
              () => w(T)
            );
          });
        });
      } else
        y.then((h) => {
          U(() => w(h));
        });
      return b;
    }).catch((b) => {
      p();
      const E = Math.round(
        performance.now() - l
      );
      throw (M || Promise.resolve(A)).then((v) => {
        U(() => {
          const w = {
            event_type: "resource",
            resource_url: Xt(s),
            resource_method: a,
            resource_status: 0,
            resource_duration_ms: E,
            resource_size: 0,
            resource_type: "fetch"
          };
          return m && (w.trace_id = m, w.span_id = g), v && (w.request_body = v), k && (w.request_headers = k), w;
        });
      }), b;
    });
  };
  return e.fetch = r, () => {
    e.fetch = t;
  };
}
function oa(e, t, n) {
  const r = e.open, o = e.send, i = t;
  return e.open = function(s, c, a, l, u) {
    return this.__oodleMethod = s.toUpperCase(), this.__oodleUrl = typeof c == "string" ? c : c.href, this.__oodleReqHeaders = {}, r.call(
      this,
      s,
      c,
      a ?? !0,
      l,
      u
    );
  }, e.setRequestHeader = function(s, c) {
    const a = this.__oodleReqHeaders;
    return a && (a[s.toLowerCase()] = c), i.call(this, s, c);
  }, e.send = function(s) {
    const c = this.__oodleUrl ?? "";
    if (yo(c))
      return o.apply(this, [s]);
    this.__oodleMethod;
    const a = Zs(c);
    let l = "", u = "";
    if (n.injectTracing) {
      const v = Cs();
      v ? (l = v.traceId, u = v.spanId) : a.trace && (l = Nn(16), u = Nn(8), i.call(
        this,
        "traceparent",
        `00-${l}-${u}-01`
      ));
    }
    let f = "";
    if (a.bodyCfg && s) {
      const v = a.bodyCfg.maxBodySize ?? 65536;
      typeof s == "string" ? f = ve(
        s,
        v
      ) : typeof URLSearchParams < "u" && s instanceof URLSearchParams && (f = ve(
        s.toString(),
        v
      ));
    }
    let d = "";
    if (a.captureHeaders)
      try {
        const v = this.__oodleReqHeaders, w = v ? Lf(v) : {};
        Object.keys(w).length > 0 && (d = JSON.stringify(w));
      } catch {
      }
    const p = performance.now(), m = this, g = us(), A = l, M = u, k = f, b = a.bodyCfg, E = d, L = a.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        ls(g);
        const v = Math.round(
          performance.now() - p
        ), w = m.__oodleMethod ?? "GET";
        U(() => {
          const y = {
            event_type: "resource",
            resource_url: Xt(c),
            resource_method: w,
            resource_status: m.status,
            resource_duration_ms: v,
            resource_size: 0,
            resource_type: "xhr",
            ...Gs(c, p)
          };
          if (A && (y.trace_id = A, y.span_id = M), k && (y.request_body = k), b)
            try {
              const h = m.responseText ?? "";
              y.response_body = ve(
                h,
                b.maxBodySize ?? 65536
              );
            } catch {
            }
          if (E && (y.request_headers = E), L)
            try {
              const h = m.getAllResponseHeaders();
              h && (y.response_headers = JSON.stringify(
                xf(h)
              ));
            } catch {
            }
          return y;
        });
      }
    ), o.apply(this, [s]);
  }, () => {
    e.open = r, e.send = o, e.setRequestHeader = i;
  };
}
const ia = {
  injectTracing: !0
}, yi = {
  injectTracing: !1
};
function Hf() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = ra(
    window,
    window.fetch,
    ia
  );
  B.push(e);
}
function Bf() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = oa(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    ia
  );
  B.push(e);
}
const gi = /* @__PURE__ */ new WeakSet();
function ar(e) {
  if (gi.has(e)) return;
  gi.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (ra(
        n,
        n.fetch,
        yi
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (oa(
        r.prototype,
        r.prototype.setRequestHeader,
        yi
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), B.push(() => {
    e.removeEventListener("load", t);
  });
}
function Ff() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(ar);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && ar(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              ar(o[i]);
          }
    }
  );
  e.observe(document, {
    childList: !0,
    subtree: !0
  }), B.push(() => {
    e.disconnect();
  });
}
function qf() {
  if (!(typeof PerformanceObserver > "u") && !$f())
    try {
      const e = new PerformanceObserver(
        (t) => {
          for (const n of t.getEntries()) {
            if (n.duration < 50) continue;
            const r = Math.round(
              n.duration
            );
            mo(() => ({
              event_type: "long_task",
              long_task_duration_ms: r
            }));
          }
        }
      );
      e.observe({
        type: "longtask",
        buffered: !0
      }), B.push(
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
          ), c = Math.round(
            r.blockingDuration ?? 0
          ), a = (i == null ? void 0 : i.sourceURL) ?? "", l = (i == null ? void 0 : i.sourceFunctionName) ?? "", u = (i == null ? void 0 : i.invokerType) ?? "";
          mo(() => ({
            event_type: "long_task",
            long_task_duration_ms: s,
            long_task_blocking_ms: c,
            long_task_script_url: a,
            long_task_script_fn: l,
            long_task_invoker: u
          }));
        }
      }
    );
    return e.observe({
      type: "long-animation-frame",
      buffered: !0
    }), B.push(
      () => e.disconnect()
    ), !0;
  } catch {
    return !1;
  }
}
function jf(e, t) {
  U(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function Xf(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const sa = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function Vf(e) {
  for (const [t, n] of sa) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function zf(e) {
  for (const [, t] of sa) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function Yf(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function Wf(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function Kf() {
  bs(), Es();
  for (const e of B)
    e();
  B = [];
}
const Jf = 3e3;
let Ae = !1;
const nd = {
  init(e) {
    Ae || Ra(e) && (gc(e.tags), Ua(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), Ae = !0, Ci(), kf(), No(), Ja(), Tc(), ou(() => {
      No();
    }), e.replayOutbox === !1 ? dc(!1) : setTimeout(() => {
      ru().catch(() => {
      });
    }, Jf), e.sessionReplay !== !1 && Ri() && cf(), wf(), e.openTelemetry && import("./tracing-D0g1iRmP.js").then(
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
    _c(e);
  },
  identify(e) {
    Qa(e);
  },
  trackEvent(e, t) {
    Ae && jf(e, t);
  },
  addFeatureFlag(e, t) {
    su(e, t);
  },
  getSessionId() {
    return Ae ? ee() : "";
  },
  getUserId() {
    return Pi();
  },
  flush() {
    Ae && le();
  },
  stop() {
    Ae && (ff(), Kf(), bc(), xi(), le(!0), cu(), iu(), Ae = !1);
  }
};
export {
  nd as O,
  Qf as a,
  td as c,
  Gf as r,
  Zf as s,
  ed as w
};
