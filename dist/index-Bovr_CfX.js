const oi = "__oodleOriginal";
function kr(e) {
  try {
    const t = console.warn;
    (t[oi] ?? t).call(
      console,
      "[@oodle-ai/rum] " + e
    );
  } catch {
  }
}
const rn = [
  "error",
  "warn"
];
function Xs() {
  return {
    patterns: [],
    maskFn: null,
    referrer: "path",
    consoleLevels: rn,
    messages: "full",
    actionText: "full",
    userAgent: "full",
    queryStrings: "events",
    userInfo: "full",
    keepParams: []
  };
}
let A = Xs();
const Vn = "/:redacted", Ys = 256, St = /* @__PURE__ */ new Map();
let tr = !1;
const Oe = kr;
function qe(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (Oe(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function Ws(e) {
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
function Ks(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return Oe(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = Ws(n);
    r ? t.push(r) : Oe(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function Js(e) {
  if (e === void 0) return rn;
  if (!Array.isArray(e))
    return Oe(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = rn.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !rn.includes(n)
  ) && Oe(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function Gs(e) {
  St.clear(), tr = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && Oe("maskUrlPath must be a function. It is ignored."), A = {
    patterns: Ks(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: qe(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: Js(
      e.consoleLevels
    ),
    messages: qe(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    // Text the replay masks must not reappear in click events.
    actionText: qe(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" ? "mask" : "full",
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
function Cr() {
  return A.patterns.length > 0 || A.maskFn !== null;
}
function Qs(e) {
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
function Zs(e) {
  let t = A.patterns.length > 0 ? Qs(e) : e;
  if (A.maskFn)
    try {
      const n = A.maskFn(t);
      t = typeof n == "string" ? n : Vn;
    } catch (n) {
      tr || (tr = !0, Oe(
        `maskUrlPath threw. Paths are sent as '${Vn}' until it is fixed: ${String(n)}`
      )), t = Vn;
    }
  return t;
}
function ge(e) {
  if (!Cr()) return e;
  const t = St.get(e);
  if (t !== void 0) return t;
  const n = Zs(e);
  return St.size >= Ys && St.clear(), St.set(e, n), n;
}
function ea(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function $t(e, t) {
  if (ea(e)) {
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
function ii(e) {
  return !Cr() || typeof e != "string" ? e : Mr(e, (t) => t.search + t.hash);
}
function Ef() {
  return Cr() || A.queryStrings === "all";
}
function ta(e) {
  return A.queryStrings !== "all" ? ii(e) : typeof e != "string" ? e : Mr(e, (t) => {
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
function Tf(e) {
  return A.queryStrings !== "all" ? ii(e) : typeof e != "string" ? e : Mr(e, () => "");
}
function Mr(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + ge(n.pathname) + t(n);
}
let so = null, ao = "", co = null;
function na(e) {
  if (e === so && co === A)
    return ao;
  let t = "";
  if (e && A.referrer !== "none")
    try {
      const n = new URL(e);
      t = A.referrer === "origin" ? n.origin : n.origin + ge(n.pathname);
    } catch {
      t = A.referrer === "origin" ? "" : e;
    }
  return so = e, ao = t, co = A, t;
}
function ra() {
  return A.consoleLevels;
}
function oa() {
  return A.userAgent === "full";
}
function ia(e, t, n) {
  switch (A.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const sa = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], aa = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, ca = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, ua = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, la = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, fa = /\d{4,}/g, uo = 8192;
function da(e) {
  if (!e) return e;
  let t = e.length > uo ? e.slice(0, uo) + "… [truncated]" : e;
  t = t.replace(aa, (n) => $t(n)), t.includes("@") && (t = t.replace(ca, "<email>"));
  for (const [n, r] of sa)
    t = t.replace(n, r);
  return t = t.replace(ua, "<id>"), t = t.replace(la, "<id>"), t = t.replace(fa, "<n>"), t;
}
const pa = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function jt(e) {
  switch (A.messages) {
    case "full":
      return e;
    case "scrub":
      return da(e);
    default:
      return "";
  }
}
function Lr(e, t) {
  if (A.messages === "full" || !e || !t) return e;
  const n = pa.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = jt(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const si = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden,[data-dd-privacy="hidden"],.dd-privacy-hidden', ai = '[data-oodle-privacy="mask"],.oodle-privacy-mask,[data-dd-privacy="mask"],.dd-privacy-mask', ci = si + "," + ai + ",.rr-block,.rr-mask";
function nr(e) {
  if (A.actionText === "mask") return !0;
  try {
    return typeof e.closest == "function" && e.closest(ci) !== null;
  } catch {
    return !0;
  }
}
let rr = null;
function ma(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function ha(e) {
  if (!ma(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = ya(
    e.viewUrlQueryParams
  );
  return Gs({ ...e, viewUrlQueryParams: t }), rr = { ...e, viewUrlQueryParams: t }, !0;
}
function ya(e) {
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
  if (!rr)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return rr;
}
const Rr = "__oodle_session_v2", Or = "__oodle_tab", lo = "__oodle_session", ui = 900 * 1e3, xr = 14400 * 1e3, Pr = 1e3;
function Ne() {
  return typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    (e) => {
      const t = Math.random() * 16 | 0;
      return (e === "x" ? t : t & 3 | 8).toString(16);
    }
  );
}
let Tt = null, V = null;
function Dr(e, t) {
  try {
    const n = e == null ? void 0 : e.getItem(t);
    return n ? JSON.parse(n) : null;
  } catch {
    return null;
  }
}
function Nr(e, t, n) {
  try {
    e == null || e.setItem(t, JSON.stringify(n));
  } catch {
  }
}
function li() {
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
const ga = 1e3;
let we = 0;
function Q() {
  const e = Date.now();
  if (Tt && e - we < ga) return Tt;
  we = e;
  const t = Dr(li(), Rr);
  return t && typeof t.id == "string" && t.id ? _a({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : Tt;
}
const $e = /* @__PURE__ */ new Map();
function fi(e) {
  const t = $e.get(e.id);
  if ($e.set(e.id, {
    lastActivity: Math.max((t == null ? void 0 : t.lastActivity) ?? 0, e.lastActivity),
    createdAt: e.createdAt
  }), $e.size > 20) {
    const n = $e.keys().next().value;
    n !== void 0 && $e.delete(n);
  }
}
function _a(e) {
  return e && (Tt = e, fi(e)), e;
}
function en(e) {
  Tt = e, fi(e), we = Date.now(), Nr(li(), Rr, e);
}
function On() {
  if (V) return V;
  const e = Dr(zt(), Or);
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
    return V = t, t;
  }
  return V;
}
function va(e) {
  V = e, Nr(zt(), Or, e);
}
let ze = null;
function wa(e) {
  V = e, !ze && (ze = setTimeout(() => {
    ze = null, V && Nr(zt(), Or, V);
  }, 1e3));
}
function Ue(e) {
  ze && (clearTimeout(ze), ze = null), va(e);
}
let di = 100, pi = 100;
function Sa(e, t) {
  di = Math.max(0, Math.min(100, e)), pi = Math.max(0, Math.min(100, t));
}
function fo(e) {
  return Math.random() * 100 < e;
}
function ct(e, t) {
  return !!e && t - e.lastActivity <= ui && t - e.createdAt <= xr;
}
function Ea(e) {
  var r;
  const t = Dr(zt(), lo);
  if (!t || typeof t.id != "string") return !1;
  const n = {
    id: t.id,
    createdAt: t.createdAt ?? e,
    lastActivity: t.lastActivity ?? e,
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: !0
  };
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > xr)
    return !1;
  en(n), Ue({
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
    (r = zt()) == null || r.removeItem(lo);
  } catch {
  }
  return !0;
}
function Ta(e) {
  const t = fo(di), n = {
    id: Ne(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && fo(pi),
    started: !1
  };
  return en(n), n;
}
const or = /* @__PURE__ */ new Set();
function ba(e) {
  return or.add(e), () => or.delete(e);
}
function Se() {
  let e = On();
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
function xn(e) {
  const t = Se();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, Ue(t), n)
    for (const r of or)
      try {
        r(n, e);
      } catch {
      }
}
let bt = 0;
function po() {
  const e = Date.now();
  we = 0;
  const t = Q();
  ct(t, e) && (e - bt >= Pr && (t.lastActivity = Math.max(t.lastActivity, e), en(t), bt = e), xn(t.id));
}
const Aa = 6e4;
function mi() {
  const e = Date.now();
  let t = Q();
  ct(t, e) || (we = 0, t = Q()), ct(t, e) ? e - bt >= Pr && (t.lastActivity = Math.max(t.lastActivity, e), en(t), bt = e) : (Ea(e) ? t = Q() : (t = Ta(e), Ca(t)), bt = e), t && xn(t.id);
}
const Ia = 100, ka = 2e3;
function Ca(e) {
  setTimeout(() => {
    var n;
    we = 0;
    const t = Q();
    t && t.id !== e.id && ct(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= ka && ((n = On()) == null ? void 0 : n.sessionId) === e.id && xn(t.id);
  }, Ia);
}
function Z() {
  var r;
  const e = Date.now(), t = Q();
  if (!ct(t, e)) return "";
  const n = (r = On()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (xn(t.id), t.id);
}
function hi(e) {
  we = 0;
  const t = Q(), n = t && t.id === e ? t : $e.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + ui,
    n.createdAt + xr
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function yi() {
  return Se().tabId;
}
function Ma() {
  return Se().legacyReplay;
}
function La() {
  const e = Date.now(), t = Q();
  return !ct(t, e) || t.started ? !1 : (t.started = !0, en(t), !0);
}
function Ra() {
  if (!Z()) return 0;
  const e = Se(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, Ue(e), t;
}
function gi() {
  const e = Q();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function _i() {
  const e = Q();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let At = null, It = null, on = null, kt = null;
const vi = ["click", "keydown", "touchstart", "scroll"];
let K = null;
function Oa() {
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
    !r || r.tabId !== o.tabId || (r.type === "hello" ? K == null || K.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = Ne(), o.replaySegmentSeq = 0, Ue(o)));
  }, K.postMessage({ type: "hello", tabId: e });
}
function xa() {
  if (typeof document > "u") return;
  wi(), Oa();
  let e = 0;
  At = () => {
    const t = Date.now();
    t - e < Pr || (e = t, mi());
  };
  for (const t of vi)
    document.addEventListener(t, At, {
      capture: !0,
      passive: !0
    });
  kt = (t) => {
    t.key === Rr && (we = 0);
  }, window.addEventListener("storage", kt), It = () => {
    document.visibilityState === "visible" ? po() : V && Ue(V);
  }, document.addEventListener("visibilitychange", It), on = setInterval(() => {
    document.visibilityState === "visible" && po();
  }, Aa);
}
function wi() {
  if (!(typeof document > "u")) {
    if (At) {
      for (const e of vi)
        document.removeEventListener(e, At, {
          capture: !0
        });
      At = null;
    }
    It && (document.removeEventListener("visibilitychange", It), It = null), on && (clearInterval(on), on = null), K && (K.close(), K = null), kt && (window.removeEventListener("storage", kt), kt = null);
  }
}
function Si(e) {
  if (!Z()) return;
  const t = Se();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, wa(t);
}
function Pa(e) {
  const t = Z();
  if (!t) return "";
  const n = Se(), r = n.lastViewSession === t ? n.lastViewPath : "";
  return n.lastViewPath = e, n.lastViewSession = t, Ue(n), r;
}
function Da() {
  const e = V ?? On();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let $ = null;
function Na(e) {
  $ = e;
}
function Ei() {
  return ($ == null ? void 0 : $.id) ?? "";
}
function Ua() {
  return ($ == null ? void 0 : $.name) ?? "";
}
function Ha() {
  return ($ == null ? void 0 : $.email) ?? "";
}
function Fa() {
  return $ ? "identified" : "anonymous";
}
const Ba = 5e5;
function hn(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > Ba) return n;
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
let Xt = {};
function qa(e) {
  e && (Xt = { ...e, ...Xt });
}
function Va(e) {
  Xt = { ...Xt, ...e };
}
function $a() {
  return Xt;
}
const ja = 6e4, za = "sdk_telemetry", G = {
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
  G[e] += t;
}
function Ti(e) {
  const t = Math.round(e);
  G.replay_full_snapshots += 1, G.replay_snapshot_ms_total += t, t > G.replay_snapshot_ms_max && (G.replay_snapshot_ms_max = t);
}
function Xa() {
  for (const e in G)
    if (G[e] > 0)
      return !0;
  return !1;
}
function ir() {
  if (!Xa()) return;
  const e = { ...G };
  for (const t in G)
    G[t] = 0;
  Vr(za, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Ct = null, Mt = null;
function Ya() {
  Ct || (Ct = setInterval(
    ir,
    ja
  ), typeof document < "u" && (Mt = () => {
    document.visibilityState === "hidden" && ir();
  }, document.addEventListener(
    "visibilitychange",
    Mt
  )));
}
function Wa() {
  Ct && (clearInterval(Ct), Ct = null), Mt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Mt
  ), Mt = null), ir();
}
var U = Uint8Array, D = Uint16Array, Ur = Int32Array, Hr = new U([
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
]), Fr = new U([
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
]), mo = new U([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), bi = function(e, t) {
  for (var n = new D(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new Ur(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, Ai = bi(Hr, 2), Ka = Ai.b, sr = Ai.r;
Ka[28] = 258, sr[258] = 28;
var Ja = bi(Fr, 0), ho = Ja.r, ar = new D(32768);
for (var S = 0; S < 32768; ++S) {
  var pe = (S & 43690) >> 1 | (S & 21845) << 1;
  pe = (pe & 52428) >> 2 | (pe & 13107) << 2, pe = (pe & 61680) >> 4 | (pe & 3855) << 4, ar[S] = ((pe & 65280) >> 8 | (pe & 255) << 8) >> 1;
}
var Lt = (function(e, t, n) {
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
          a[ar[f] >> c] = l;
  } else
    for (a = new D(r), o = 0; o < r; ++o)
      e[o] && (a[o] = ar[s[e[o] - 1]++] >> 15 - e[o]);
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
var yn = new U(32);
for (var S = 0; S < 32; ++S)
  yn[S] = 5;
var Ga = /* @__PURE__ */ Lt(xe, 9, 0), Qa = /* @__PURE__ */ Lt(yn, 5, 0), Ii = function(e) {
  return (e + 7) / 8 | 0;
}, ki = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new U(e.subarray(t, n));
}, te = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, yt = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, $n = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: Mi, l: 0 };
  if (o == 1) {
    var s = new U(n[0].s + 1);
    return s[n[0].s] = 1, { t: s, l: 1 };
  }
  n.sort(function(M, _) {
    return M.f - _.f;
  }), n.push({ s: -1, f: 25001 });
  var a = n[0], c = n[1], l = 0, u = 1, f = 2;
  for (n[0] = { s: -1, f: a.f + c.f, l: a, r: c }; u != o - 1; )
    a = n[n[l].f < n[f].f ? l++ : f++], c = n[l != u && n[l].f < n[f].f ? l++ : f++], n[u++] = { s: -1, f: a.f + c.f, l: a, r: c };
  for (var d = i[0].s, r = 1; r < o; ++r)
    i[r].s > d && (d = i[r].s);
  var y = new D(d + 1), m = cr(n[u - 1], y, 0);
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
}, cr = function(e, t, n) {
  return e.s == -1 ? Math.max(cr(e.l, t, n + 1), cr(e.r, t, n + 1)) : t[e.s] = n;
}, yo = function(e) {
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
}, Ci = function(e, t, n) {
  var r = n.length, o = Ii(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, go = function(e, t, n, r, o, i, s, a, c, l, u) {
  te(t, u++, n), ++o[256];
  for (var f = $n(o, 15), d = f.t, y = f.l, m = $n(i, 15), v = m.t, k = m.l, C = yo(d), I = C.c, b = C.n, E = yo(v), M = E.c, _ = E.n, w = new D(19), h = 0; h < I.length; ++h)
    ++w[I[h] & 31];
  for (var h = 0; h < M.length; ++h)
    ++w[M[h] & 31];
  for (var p = $n(w, 7), T = p.t, ee = p.l, R = 19; R > 4 && !T[mo[R - 1]]; --R)
    ;
  var He = l + 5 << 3, F = gt(o, xe) + gt(i, yn) + s, B = gt(o, d) + gt(i, v) + s + 14 + 3 * R + gt(w, T) + 2 * w[16] + 3 * w[17] + 7 * w[18];
  if (c >= 0 && He <= F && He <= B)
    return Ci(t, u, e.subarray(c, c + l));
  var z, L, q, de;
  if (te(t, u, 1 + (B < F)), u += 2, B < F) {
    z = Lt(d, y, 0), L = d, q = Lt(v, k, 0), de = v;
    var Hn = Lt(T, ee, 0);
    te(t, u, b - 257), te(t, u + 5, _ - 1), te(t, u + 10, R - 4), u += 14;
    for (var h = 0; h < R; ++h)
      te(t, u + 3 * h, T[mo[h]]);
    u += 3 * R;
    for (var X = [I, M], ht = 0; ht < 2; ++ht)
      for (var Fe = X[ht], h = 0; h < Fe.length; ++h) {
        var Y = Fe[h] & 31;
        te(t, u, Hn[Y]), u += T[Y], Y > 15 && (te(t, u, Fe[h] >> 5 & 127), u += Fe[h] >> 12);
      }
  } else
    z = Ga, L = xe, q = Qa, de = yn;
  for (var h = 0; h < a; ++h) {
    var O = r[h];
    if (O > 255) {
      var Y = O >> 18 & 31;
      yt(t, u, z[Y + 257]), u += L[Y + 257], Y > 7 && (te(t, u, O >> 23 & 31), u += Hr[Y]);
      var Be = O & 31;
      yt(t, u, q[Be]), u += de[Be], Be > 3 && (yt(t, u, O >> 5 & 8191), u += Fr[Be]);
    } else
      yt(t, u, z[O]), u += L[O];
  }
  return yt(t, u, z[256]), u + L[256];
}, Za = /* @__PURE__ */ new Ur([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Mi = /* @__PURE__ */ new U(0), ec = function(e, t, n, r, o, i) {
  var s = i.z || e.length, a = new U(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), c = a.subarray(r, a.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var f = Za[t - 1], d = f >> 13, y = f & 8191, m = (1 << n) - 1, v = i.p || new D(32768), k = i.h || new D(m + 1), C = Math.ceil(n / 3), I = 2 * C, b = function(qn) {
      return (e[qn] ^ e[qn + 1] << C ^ e[qn + 2] << I) & m;
    }, E = new Ur(25e3), M = new D(288), _ = new D(32), w = 0, h = 0, p = i.i || 0, T = 0, ee = i.w || 0, R = 0; p + 2 < s; ++p) {
      var He = b(p), F = p & 32767, B = k[He];
      if (v[F] = B, k[He] = F, ee <= p) {
        var z = s - p;
        if ((w > 7e3 || T > 24576) && (z > 423 || !l)) {
          u = go(e, c, 0, E, M, _, h, T, R, p - R, u), T = w = h = 0, R = p;
          for (var L = 0; L < 286; ++L)
            M[L] = 0;
          for (var L = 0; L < 30; ++L)
            _[L] = 0;
        }
        var q = 2, de = 0, Hn = y, X = F - B & 32767;
        if (z > 2 && He == b(p - X))
          for (var ht = Math.min(d, z) - 1, Fe = Math.min(32767, p), Y = Math.min(258, z); X <= Fe && --Hn && F != B; ) {
            if (e[p + q] == e[p + q - X]) {
              for (var O = 0; O < Y && e[p + O] == e[p + O - X]; ++O)
                ;
              if (O > q) {
                if (q = O, de = X, O > ht)
                  break;
                for (var Be = Math.min(X, O - 2), no = 0, L = 0; L < Be; ++L) {
                  var Fn = p - X + L & 32767, zs = v[Fn], ro = Fn - zs & 32767;
                  ro > no && (no = ro, B = Fn);
                }
              }
            }
            F = B, B = v[F], X += F - B & 32767;
          }
        if (de) {
          E[T++] = 268435456 | sr[q] << 18 | ho[de];
          var oo = sr[q] & 31, io = ho[de] & 31;
          h += Hr[oo] + Fr[io], ++M[257 + oo], ++_[io], ee = p + q, ++w;
        } else
          E[T++] = e[p], ++M[e[p]];
      }
    }
    for (p = Math.max(p, ee); p < s; ++p)
      E[T++] = e[p], ++M[e[p]];
    u = go(e, c, l, E, M, _, h, T, R, p - R, u), l || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = v, i.i = p, i.w = ee);
  } else {
    for (var p = i.w || 0; p < s + l; p += 65535) {
      var Bn = p + 65535;
      Bn >= s && (c[u / 8 | 0] = l, Bn = s), u = Ci(c, u + 1, e.subarray(p, Bn));
    }
    i.i = s;
  }
  return ki(a, 0, r + Ii(u) + o);
}, tc = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), nc = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = tc[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, rc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new U(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return ec(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, ur = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, oc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && ur(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, ic = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function sc(e, t) {
  t || (t = {});
  var n = nc(), r = e.length;
  n.p(e);
  var o = rc(e, t, ic(t), 8), i = o.length;
  return oc(o, t), ur(o, i - 8, n.d()), ur(o, i - 4, r), o;
}
var _o = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), ac = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), cc = 0;
try {
  ac.decode(Mi, { stream: !0 }), cc = 1;
} catch {
}
function uc(e, t) {
  var n;
  if (_o)
    return _o.encode(e);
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
  return ki(o, 0, i);
}
function sn(e) {
  try {
    return sc(uc(e));
  } catch {
    return null;
  }
}
const lc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function fc(e) {
  if (!lc)
    return sn(e);
  try {
    const t = new Response(e).body;
    if (!t) return sn(e);
    const n = t.pipeThrough(
      new CompressionStream("gzip")
    ), r = await new Response(
      n
    ).arrayBuffer();
    return new Uint8Array(r);
  } catch {
    return sn(e);
  }
}
const dc = "0.9.0", vo = 5e3, Li = 50, Ri = 5e5, wo = 256e3, oe = "replay", Oi = 8e4, xi = 32, pc = 2e7, mc = 5, hc = 1e3, yc = 6e4, gc = 500, Pi = 63e3;
let Yt = 0;
function Di() {
  return Pi - Yt;
}
function Br(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
function Rt(e) {
  return `${e}${e.includes("?") ? "&" : "?"}sent_at=${Date.now()}`;
}
async function Ni(e, t, n, r) {
  const o = r < Di();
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
let Xe = 0, Ye = 0, me = [], Ot = 0, jn = null;
const gn = /* @__PURE__ */ new Map();
let We = null, Ke = null, lr = null;
const fr = /* @__PURE__ */ new Set();
function _c(e) {
  return fr.add(e), () => fr.delete(e);
}
let xt = !1;
function vc() {
  try {
    return x().flushIntervalMs ?? vo;
  } catch {
    return vo;
  }
}
function Ui(e) {
  let t = gn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, gn.set(e, t)), t;
}
function Hi(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (P("compression_failures"), { body: t, encoding: "" });
}
async function Fi(e) {
  return Hi(await fc(e), e);
}
function wc(e) {
  return Hi(sn(e), e);
}
const Sc = 64e3;
function dr(e, t, n) {
  if (e === oe)
    return {
      bytes: n ?? hn(
        t,
        Sc
      ),
      oversized: !1
    };
  const r = hn(
    t,
    wo + 1
  );
  return {
    bytes: r,
    oversized: r > wo
  };
}
let pr = null;
function Ec(e) {
  pr = e;
}
function Pn(e) {
  P("transport_drops"), e === oe && pr && pr();
}
const Tc = "/v1/rum/ingest";
function an(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: dc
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
function bc(e, t, n) {
  const r = [
    ...n.filter(
      (i) => i.type !== oe
    ),
    ...n.filter(
      (i) => i.type === oe
    )
  ], o = { room: Di() };
  for (const i of r)
    mr(e, t, i, o);
}
function mr(e, t, n, r) {
  const o = an([n]);
  if (o.length < r.room && Ac(e, o)) {
    r.room -= o.length;
    return;
  }
  const { body: i, encoding: s } = wc(o), a = { ...t };
  s ? a["Content-Encoding"] = s : delete a["Content-Encoding"];
  const c = Br(i, o);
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
    mr(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, l)
      },
      r
    ), mr(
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
function Ac(e, t) {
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
function zn(e, t, n, r) {
  const o = n.length;
  if (Ot + o > pc) {
    P("retry_drops"), r && Pn(r);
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
  }), Ot += o, Bi();
}
function Bi() {
  if (jn || me.length === 0)
    return;
  const e = me[0], t = Math.min(
    hc * Math.pow(2, e.attempts),
    yc
  );
  jn = setTimeout(() => {
    jn = null, qi();
  }, t);
}
async function qi() {
  for (; me.length > 0 && Xe < Oi && Ye < xi; ) {
    const e = me.shift();
    if (Ot -= e.bytes, e.attempts++, e.attempts > mc) {
      P("retry_drops"), e.batchKey && Pn(e.batchKey);
      continue;
    }
    const t = e.bytes;
    Xe += t, Ye++;
    try {
      const { body: n, encoding: r } = await Fi(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await Ni(
        e.url,
        o,
        n,
        Br(n, e.body)
      );
      if ($i(i), i.status === 429 || i.status >= 500) {
        me.unshift(e), Ot += e.bytes;
        break;
      }
    } catch {
      me.unshift(e), Ot += e.bytes;
      break;
    } finally {
      Xe -= t, Ye--;
    }
  }
  me.length > 0 && Bi();
}
function Ic() {
  We && (clearTimeout(We), We = null), Ke && (clearTimeout(Ke), Ke = null);
}
function qr() {
  const e = vc();
  We && clearTimeout(We), We = setTimeout(
    () => le(),
    e
  ), Ke || (Ke = setTimeout(
    () => {
      Ke = null, le();
    },
    e + gc
  ));
}
function Vr(e, t, n) {
  const { bytes: r, oversized: o } = dr(
    e,
    t,
    n
  );
  if (o) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${r} bytes)`
    ), Pn(e);
    return;
  }
  const i = Ui(e);
  if (i.items.push(t), i.bytesEstimate += r, !xt && (i.items.length >= Li || i.bytesEstimate >= Ri)) {
    le();
    return;
  }
  qr();
}
function kc(e, t, n, r) {
  const { bytes: o, oversized: i } = dr(
    e,
    n
  );
  if (i) {
    Pn(e);
    return;
  }
  const s = Ui(e), a = s.upsertMap.get(t);
  if (a !== void 0) {
    const c = dr(
      e,
      s.items[a]
    ).bytes;
    s.items[a] = r ? r(s.items[a], n) : n, s.bytesEstimate += o - c;
  } else {
    const c = s.items.length;
    s.items.push(n), s.upsertMap.set(t, c), s.bytesEstimate += o;
  }
  if (!xt && (s.items.length >= Li || s.bytesEstimate >= Ri)) {
    le();
    return;
  }
  qr();
}
function Vi(e) {
  lr = e;
}
const So = ["events", "replay"];
function le(e = !1) {
  const t = x();
  if (e && lr && !xt) {
    xt = !0;
    try {
      lr();
    } catch {
    } finally {
      xt = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    qr();
    return;
  }
  Ic();
  const n = $a(), r = [], o = Array.from(
    gn.keys()
  ).sort((u, f) => {
    const d = So.indexOf(u), y = So.indexOf(f), m = d >= 0 ? d : 999, v = y >= 0 ? y : 999;
    return m - v;
  });
  let i = 0;
  for (const u of o) {
    const f = gn.get(u);
    if (!f || f.items.length === 0) continue;
    u === oe && (i = f.bytesEstimate);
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
  const s = `${t.endpoint}${Tc}`, a = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    bc(s, a, r);
    return;
  }
  const c = r.filter(
    (u) => u.type === oe
  ), l = r.filter(
    (u) => u.type !== oe
  );
  if (c.length > 0 && l.length > 0 && i >= Pi) {
    Xn(s, a, an(l)), Xn(
      s,
      a,
      an(c),
      oe
    );
    return;
  }
  Xn(
    s,
    a,
    an(r),
    c.length > 0 ? oe : void 0
  );
}
async function Xn(e, t, n, r) {
  const o = n.length;
  if (Xe >= Oi || Ye >= xi) {
    zn(e, t, n, r);
    return;
  }
  Xe += o, Ye++;
  try {
    const { body: i, encoding: s } = await Fi(n), a = { ...t };
    s && (a["Content-Encoding"] = s);
    const c = await Ni(
      e,
      a,
      i,
      Br(i, n)
    );
    $i(c), (c.status === 429 || c.status >= 500) && zn(e, t, n, r);
  } catch {
    P("send_failures"), zn(e, t, n, r);
  } finally {
    Xe -= o, Ye--, qi();
  }
}
const hr = /* @__PURE__ */ new Map();
function $i(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && hr.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function Dn(e) {
  const t = hr.get(e);
  return t ? Date.now() >= t ? (hr.delete(e), !1) : !0 : !1;
}
let Pt = null, Dt = null, Nt = null, yr = null;
function Cc(e) {
  yr = e;
}
const ji = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function Eo() {
  typeof document > "u" || (Pt = () => {
    document.visibilityState === "hidden" && le(!0);
  }, Dt = () => {
    for (const e of fr)
      try {
        e();
      } catch {
      }
    le(!0);
  }, Nt = (e) => {
    e.persisted && yr && yr();
  }, document.addEventListener(
    "visibilitychange",
    Pt
  ), window.addEventListener(
    ji,
    Dt
  ), window.addEventListener(
    "pageshow",
    Nt
  ));
}
function Mc() {
  Pt && (document.removeEventListener(
    "visibilitychange",
    Pt
  ), Pt = null), Dt && (window.removeEventListener(
    ji,
    Dt
  ), Dt = null), Nt && (window.removeEventListener(
    "pageshow",
    Nt
  ), Nt = null);
}
const _n = /* @__PURE__ */ new Map();
function Lc(e, t) {
  _n.set(e, t);
}
function Rc() {
  return _n.size === 0 ? {} : Object.fromEntries(_n);
}
function Oc() {
  _n.clear();
}
const xc = 100, Pc = 1e4, Le = /* @__PURE__ */ new Set();
let zi = 0, Je = null;
function $r(e) {
  for (const t of Le)
    try {
      t(e);
    } catch {
    }
}
const Dc = { kind: "dom" }, Nc = () => $r(Dc);
function Xi() {
  Je || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Je = new MutationObserver(Nc), Je.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function gr() {
  Le.size > 0 || !Je || (Je.disconnect(), Je = null);
}
function Yi() {
  const e = zi++;
  return $r({ kind: "start", index: e }), e;
}
function Wi(e) {
  $r({ kind: "end", index: e });
}
function Uc(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Le.add(t), Xi(), () => {
    Le.delete(t), gr();
  };
}
function Ki(e, t, n = Pc) {
  let r = null;
  const o = zi;
  let i = 0, s = null, a = null, c = !1;
  const l = (d) => {
    c || (c = !0, s && clearTimeout(s), a && clearTimeout(a), Le.delete(f), gr(), t(d));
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
    }, xc);
  };
  function f(d) {
    if (d.kind !== "dom") {
      if (d.index < o) return;
      i = Math.max(0, i + (d.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Le.add(f), Xi(), u(), Number.isFinite(n) && (a = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    c = !0, s && clearTimeout(s), a && clearTimeout(a), Le.delete(f), gr();
  };
}
var he, Ut, Ji, vn, Gi = -1, tn = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (Gi = t.timeStamp, e(t));
  }), !0);
}, jr = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, Nn = function() {
  var e = jr();
  return e && e.activationStart || 0;
}, Ee = function(e, t) {
  var n = jr(), r = "navigate";
  return Gi >= 0 ? r = "back-forward-cache" : n && (document.prerendering || Nn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, zr = function(e, t, n) {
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
}, Qi = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, Xr = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, Yr = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, je = -1, To = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, wn = function(e) {
  document.visibilityState === "hidden" && je > -1 && (je = e.type === "visibilitychange" ? e.timeStamp : 0, Hc());
}, bo = function() {
  addEventListener("visibilitychange", wn, !0), addEventListener("prerenderingchange", wn, !0);
}, Hc = function() {
  removeEventListener("visibilitychange", wn, !0), removeEventListener("prerenderingchange", wn, !0);
}, Wr = function() {
  return je < 0 && (je = To(), bo(), tn((function() {
    setTimeout((function() {
      je = To(), bo();
    }), 0);
  }))), { get firstHiddenTime() {
    return je;
  } };
}, Un = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, Ao = [1800, 3e3], Fc = function(e, t) {
  t = t || {}, Un((function() {
    var n, r = Wr(), o = Ee("FCP"), i = zr("paint", (function(s) {
      s.forEach((function(a) {
        a.name === "first-contentful-paint" && (i.disconnect(), a.startTime < r.firstHiddenTime && (o.value = Math.max(a.startTime - Nn(), 0), o.entries.push(a), n(!0)));
      }));
    }));
    i && (n = Te(e, o, Ao, t.reportAllChanges), tn((function(s) {
      o = Ee("FCP"), n = Te(e, o, Ao, t.reportAllChanges), Qi((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, Bc = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = Yr(e), document.visibilityState === "hidden" ? e() : (n = t(e), Xr(e)), n;
}, Io = [2500, 4e3], Yn = {}, qc = function(e, t) {
  t = t || {}, Un((function() {
    var n, r = Wr(), o = Ee("LCP"), i = function(c) {
      t.reportAllChanges || (c = c.slice(-1)), c.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - Nn(), 0), o.entries = [l], n());
      }));
    }, s = zr("largest-contentful-paint", i);
    if (s) {
      n = Te(e, o, Io, t.reportAllChanges);
      var a = Yr((function() {
        Yn[o.id] || (i(s.takeRecords()), s.disconnect(), Yn[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(c) {
        addEventListener(c, (function() {
          return Bc(a);
        }), { once: !0, capture: !0 });
      })), Xr(a), tn((function(c) {
        o = Ee("LCP"), n = Te(e, o, Io, t.reportAllChanges), Qi((function() {
          o.value = performance.now() - c.timeStamp, Yn[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, ko = [800, 1800], Vc = function e(t) {
  document.prerendering ? Un((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, $c = function(e, t) {
  t = t || {};
  var n = Ee("TTFB"), r = Te(e, n, ko, t.reportAllChanges);
  Vc((function() {
    var o = jr();
    o && (n.value = Math.max(o.responseStart - Nn(), 0), n.entries = [o], r(!0), tn((function() {
      n = Ee("TTFB", 0), (r = Te(e, n, ko, t.reportAllChanges))(!0);
    })));
  }));
}, Et = { passive: !0, capture: !0 }, jc = /* @__PURE__ */ new Date(), Co = function(e, t) {
  he || (he = t, Ut = e, Ji = /* @__PURE__ */ new Date(), es(removeEventListener), Zi());
}, Zi = function() {
  if (Ut >= 0 && Ut < Ji - jc) {
    var e = { entryType: "first-input", name: he.type, target: he.target, cancelable: he.cancelable, startTime: he.timeStamp, processingStart: he.timeStamp + Ut };
    vn.forEach((function(t) {
      t(e);
    })), vn = [];
  }
}, zc = function(e) {
  if (e.cancelable) {
    var t = (e.timeStamp > 1e12 ? /* @__PURE__ */ new Date() : performance.now()) - e.timeStamp;
    e.type == "pointerdown" ? (function(n, r) {
      var o = function() {
        Co(n, r), s();
      }, i = function() {
        s();
      }, s = function() {
        removeEventListener("pointerup", o, Et), removeEventListener("pointercancel", i, Et);
      };
      addEventListener("pointerup", o, Et), addEventListener("pointercancel", i, Et);
    })(t, e) : Co(t, e);
  }
}, es = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, zc, Et);
  }));
}, Mo = [100, 300], Xc = function(e, t) {
  t = t || {}, Un((function() {
    var n, r = Wr(), o = Ee("FID"), i = function(c) {
      c.startTime < r.firstHiddenTime && (o.value = c.processingStart - c.startTime, o.entries.push(c), n(!0));
    }, s = function(c) {
      c.forEach(i);
    }, a = zr("first-input", s);
    n = Te(e, o, Mo, t.reportAllChanges), a && (Xr(Yr((function() {
      s(a.takeRecords()), a.disconnect();
    }))), tn((function() {
      var c;
      o = Ee("FID"), n = Te(e, o, Mo, t.reportAllChanges), vn = [], Ut = -1, he = null, es(addEventListener), c = i, vn.push(c), Zi();
    })));
  }));
};
const Yc = 3e3;
let Wt = null, ts = (e) => e.href, g = null, ae = null, Sn = [];
function En() {
  return typeof performance < "u" ? performance.now() : 0;
}
function Wc() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Ht(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function ns(e, t, n) {
  const r = Z(), o = ge(window.location.pathname);
  return {
    id: Ne(),
    sessionId: r,
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: ts(window.location),
    urlPath: o,
    // Every view of the tab starts here, the first of a page load too.
    previousPath: r ? Pa(o) : "",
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
function Kc(e) {
  const t = Array.from(e.interactions.values()).sort((r, o) => o - r);
  if (t.length === 0) return 0;
  const n = Math.min(t.length - 1, Math.floor(t.length / 50));
  return t[n];
}
function Jc(e) {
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
    inp_ms: Kc(e),
    cls: Math.round(e.cls.value * 1e4) / 1e4,
    dns_ms: n.dns_ms ?? 0,
    connect_ms: n.connect_ms ?? 0,
    tls_ms: n.tls_ms ?? 0,
    download_ms: n.download_ms ?? 0,
    dom_interactive_ms: n.dom_interactive_ms ?? 0,
    dom_complete_ms: n.dom_complete_ms ?? 0
  };
}
function Gc(e, t) {
  const n = e.hiddenSince, r = n !== void 0 && n < t ? n : t;
  return Math.max(e.startEpoch, r);
}
function mt(e) {
  if (!Wt || !e.sessionId || e.closed) return;
  const t = hi(e.sessionId);
  t !== null && (e.endEpoch = Math.min(e.endEpoch ?? 1 / 0, Gc(e, t)), e.active = !1, e.closed = !0, e.cancelIdle && (e.cancelIdle(), e.cancelIdle = null), g === e && (g = null)), e.seq++, Wt(Jc(e), e.sessionId);
}
function _r() {
  ae && (clearTimeout(ae), ae = null), g && mt(g);
}
function Kt() {
  ae || !g || (ae = setTimeout(() => {
    ae = null, g && mt(g);
  }, Yc));
}
const Qc = 5 * 6e4, Ft = /* @__PURE__ */ new Map();
function Zc(e) {
  const t = Date.now();
  for (const [n, r] of Ft) r.until <= t && Ft.delete(n);
  Ft.set(e.id, { v: e, until: t + Qc });
}
function Tn() {
  const e = g;
  e && (Zc(e), e.cancelIdle && e.cancelIdle(), ae && (clearTimeout(ae), ae = null), e.active = !1, e.endEpoch = Date.now(), mt(e), g = null);
}
function rs(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = Ki(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, g !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), _r());
    },
    1 / 0
  );
}
function bn(e, t, n) {
  Tn();
  const r = ns(e, t, n);
  r.sessionId && (g = r, mt(r), rs(r));
}
function os() {
  return (g == null ? void 0 : g.id) ?? "";
}
function eu() {
  return (g == null ? void 0 : g.url) ?? "";
}
function tu() {
  return (g == null ? void 0 : g.urlPath) ?? "";
}
function nu(e) {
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
    r ? mt(n) : Kt();
  }
}
function ru(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function Wn(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), Sn.push(() => r.disconnect());
    } catch {
    }
}
function ou(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function iu() {
  Wn("layout-shift", (t) => {
    const n = g;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (ou(n, o.value, o.startTime), r = !0);
    r && Kt();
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
    r && Kt();
  };
  Wn("event", e, { durationThreshold: 40 }), Wn("first-input", e);
}
function su(e) {
  const t = (o, i) => {
    g !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, g === e && Kt());
  };
  try {
    qc((o) => t("lcp", o.value)), Fc((o) => t("fcp", o.value)), $c((o) => t("ttfb", o.value)), Xc((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    ru(e) ? g === e && Kt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Ge = "", cn = !1;
function Ve() {
  const e = Ht(window.location);
  e !== Ge && (Ge = e, bn("route_change", Date.now(), En()));
}
function au(e, t) {
  if (typeof window > "u") return;
  is(), cn = !1, Wt = e, ts = t, Ge = Ht(window.location);
  const n = Wc(), r = ns("initial_load", n, 0);
  r.sessionId && (g = r, mt(r), rs(r), su(r)), iu();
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
      _r();
      return;
    }
    !u || u.hiddenSince === void 0 || (hi(u.sessionId) !== null && _r(), u.hiddenSince = void 0);
  };
  document.addEventListener("visibilitychange", s);
  const a = () => {
    Tn(), cn = !0;
  };
  window.addEventListener("pagehide", a);
  const c = (u) => {
    u.persisted && (cn = !1, Ge = Ht(window.location), bn("bf_cache", Date.now(), En()));
  };
  window.addEventListener("pageshow", c);
  const l = ba((u) => {
    g && g.sessionId === u && Tn(), Ge = Ht(window.location), bn("route_change", Date.now(), En());
  });
  Sn.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", Ve), window.removeEventListener("hashchange", Ve), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", a), window.removeEventListener("pageshow", c), l();
  });
}
function cu() {
  g || cn || !Wt || typeof window > "u" || (Ge = Ht(window.location), bn("route_change", Date.now(), En()));
}
function is() {
  Tn(), Ft.clear();
  for (const e of Sn) e();
  Sn = [], Wt = null, g = null;
}
const uu = 3, lu = 1e3;
let An = null, J = null;
const ce = [], Kr = [];
let un = null;
function fu() {
  for (let e = ce.length - 1; e >= 0; e--)
    if (!ce[e].done) return ce[e].id;
  return "";
}
function du(e) {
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
function ss(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function pu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : ss(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Lo(e, t, n = 1, r = !1) {
  if (!An) return;
  const o = pu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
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
  An(s);
}
function In() {
  const e = J;
  if (J = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= uu && !o) {
      const i = e.clicks[0], s = e.clicks.some(ss);
      for (const a of e.clicks.slice(1))
        i.errorCount += a.errorCount, i.resourceCount += a.resourceCount, i.longTaskCount += a.longTaskCount, i.hadActivity = i.hadActivity || a.hadActivity;
      Lo(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Lo(i, !1);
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
  }, 50), Kr.push(() => {
    clearInterval(r.poll), Bt.delete(r);
  });
}
const Bt = /* @__PURE__ */ new Set();
function mu() {
  const e = Date.now();
  for (const t of ce)
    t.done || (t.hadActivity = !0, t.userInput = Jr >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  J && In();
  for (const t of [...Bt])
    t.poll && clearInterval(t.poll), Bt.delete(t), t.flush();
}
function hu(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function yu() {
  var e;
  try {
    const t = (e = window.getSelection) == null ? void 0 : e.call(window);
    return !!t && !t.isCollapsed && t.toString().length > 0;
  } catch {
    return !1;
  }
}
const gu = (
  // Text fields take the caret without changing the page; checkboxes,
  // radios and buttons must change something, so they stay candidates.
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]),textarea,select,[contenteditable],[contenteditable] *,canvas,a[href],a[href] *'
), _u = 10;
function Ie(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function _t(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function vu(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!nr(i)) return Ie(qt(i));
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
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !nr(s)).map((s) => qt(s)).join(" ");
    if (i.trim()) return Ie(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = _t(e, i);
    if (s) return Ie(s);
  }
  return "";
}
function wu(e) {
  for (const t of [vu, (n) => Ie(qt(n))]) {
    let n = e;
    for (let r = 0; n && r <= _u && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const Su = ci + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", Eu = /* @__PURE__ */ new Set([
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
          c = a.matches(Su);
        } catch {
          c = !0;
        }
        if (c) {
          o();
          continue;
        }
        const l = Eu.has(a.tagName);
        if (l && o(), !i(a)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let Jr = 0, kn = !1, ln = null, fn = null;
function Cn() {
  ln && ln(), ln = null, fn && clearTimeout(fn), fn = null;
}
function Ro() {
  Cn(), kn = !1, ln = Uc(() => {
    kn = !0;
  }), fn = setTimeout(Cn, 1e3);
}
let vt = null;
function Tu(e) {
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
  const r = kn;
  kn = !1, Cn();
  const o = Cu(t), i = Au(t), s = i === null && nr(t), a = i === null && !s ? wu(t) : null, c = (a == null ? void 0 : a.el) ?? t, l = c.tagName.toLowerCase(), u = i ?? (a ? qt(c).slice(0, 200) : ""), f = i !== null ? `${l}[${i}]` : a ? `${l}[${a.name}]` : ku(t, l), d = {
    id: Ne(),
    startMs: Date.now(),
    viewId: os(),
    viewUrl: eu(),
    viewPath: tu(),
    target: f,
    selector: o,
    text: u,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !Iu(hu(t), gu),
    selected: yu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  ce.push(d), Kr.push(
    Ki(d.startMs, (m) => {
      d.hadActivity = m.hadActivity || r, d.userInput = Jr >= d.startMs, d.loadingTimeMs = m.endMs !== null && !m.timedOut ? Math.max(0, m.endMs - d.startMs) : 0, d.done = !0;
    })
  ), J && J.selector === o ? J.clicks.push(d) : (In(), J = { selector: o, clicks: [d], timer: null });
  const y = J;
  y.timer && clearTimeout(y.timer), y.timer = setTimeout(() => {
    J === y && In();
  }, lu);
}
function bu(e) {
  if (typeof document > "u") return;
  as(), An = e;
  const t = (o) => Tu(o), n = () => {
    Jr = Date.now();
  }, r = _c(mu);
  document.addEventListener("pointerdown", Ro, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), un = () => {
    r(), Cn(), document.removeEventListener("pointerdown", Ro, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function as() {
  J && In();
  for (const e of Kr.splice(0)) e();
  ce.splice(0), un && un(), un = null, An = null;
}
const Oo = ["data-oodle-action-name", "data-dd-action-name"];
function Au(e) {
  try {
    const t = Oo.map((o) => `[${o}]`).join(","), n = typeof e.closest == "function" ? e.closest(t) : null, r = Oo.map((o) => {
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
function Iu(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function ku(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function Cu(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const Qe = "[REDACTED]", Mu = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, Lu = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function cs(e, t, n) {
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
function us(e) {
  return cs(
    Mu,
    (t) => t.toLowerCase(),
    e
  );
}
function ls(e) {
  return cs(
    Lu,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function Ru(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const Ou = /\b\d(?:[ -]?\d){12,18}\b/g;
function xu(e) {
  return e.replace(Ou, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && Ru(n) ? Qe : t;
  });
}
function vr(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const a = vr(s, t, n + 1);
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
    const a = vr(s, t, n + 1);
    a === void 0 ? o[i] = s : (o[i] = a, r = !0);
  }
  return r ? o : void 0;
}
const Kn = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, Pu = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function Du(e, t) {
  let n = "", r = 0;
  Kn.lastIndex = 0;
  let o;
  for (; (o = Kn.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${Qe}"`;
    const a = Pu.exec(s);
    if (!a)
      return s[0] === '"' ? n + e.slice(r, i) + `"${Qe}"` : n + e.slice(r);
    a[1] === '""' || a[1] === "null" || (n += e.slice(r, i) + `"${Qe}"`, r = i + a[1].length, Kn.lastIndex = r);
  }
  return n + e.slice(r);
}
function Nu(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function Uu(e, t) {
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
      const s = vr(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = Du(e, t);
  } else if (Nu(n))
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
  return xu(r);
}
const Hu = 50, xo = 200, Po = /* @__PURE__ */ new Map();
function Fu(e) {
  let t = Po.get(e);
  return t || (t = {
    tokens: xo,
    lastRefill: Date.now(),
    rate: Hu,
    burst: xo
  }, Po.set(e, t)), t;
}
function Bu(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function qu(e) {
  const t = Fu(e);
  return Bu(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let wr = null, Sr = null;
function bf(e, t) {
  wr = e, Sr = t;
}
const Vu = "00000000000000000000000000000000";
function fs() {
  if (!wr || !Sr) return null;
  try {
    const e = wr.getSpan(
      Sr.active()
    );
    if (!e) return null;
    const t = e.spanContext();
    return !t.traceId || t.traceId === Vu ? null : {
      traceId: t.traceId,
      spanId: t.spanId
    };
  } catch {
    return null;
  }
}
const Do = 100, $u = 10, No = 5e3, ju = 3, zu = 0;
function Xu(e, t = () => Date.now()) {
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
    return r.size < No && r.set(c, u), u;
  }
  function s(c) {
    const l = i(c), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= No)
        return !0;
      f = {
        tokens: Do,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const d = (u - f.lastRefillMs) / 1e3;
    return d > 0 && (f.tokens = Math.min(
      Do,
      f.tokens + d * $u
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function a(c) {
    var m, v, k;
    if (c.type !== ju)
      return { event: c, dropped: 0 };
    const l = c.data;
    if (!l || l.source !== zu || !l.attributes || l.attributes.length === 0)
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
const Uo = 1, Jn = 2;
function Yu(e) {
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
    if (r[a] !== Jn)
      for (i.push(a); i.length > 0; ) {
        const c = i[i.length - 1];
        if (r[c] === Jn) {
          i.pop();
          continue;
        }
        if (r[c] === Uo) {
          r[c] = Jn, o.push(e[c]), i.pop();
          continue;
        }
        r[c] = Uo;
        const l = s(c);
        for (let u = l.length - 1; u >= 0; u--)
          r[l[u]] === 0 && i.push(l[u]);
      }
  return o;
}
const Wu = 100, Ku = 16, ds = [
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
let dn = !1, _e = [], Ze = null, et = null, Mn = !1, Gn = !1, Er = null;
function Af(e) {
  return (t, n) => {
    if (!dn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = _e[_e.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      _e.push({ cb: e, records: t, observer: n });
    Gu();
  };
}
function ut() {
  if (ms(), !Gn) {
    Gn = !0;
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
      Gn = !1;
    }
  }
}
function Ju() {
  ms(), _e = [];
}
function ps(e, t) {
  if (Er = e ? t ?? null : null, e !== dn) {
    if (!e) {
      ut(), Zu(), dn = !1;
      return;
    }
    dn = !0, Qu();
  }
}
function Gu() {
  if (!(Ze !== null || et !== null)) {
    if (typeof requestIdleCallback == "function") {
      Ze = requestIdleCallback(
        () => {
          Ze = null, ut();
        },
        { timeout: Wu }
      );
      return;
    }
    et = setTimeout(() => {
      et = null, ut();
    }, Ku);
  }
}
function ms() {
  Ze !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(Ze), Ze = null), et !== null && (clearTimeout(et), et = null);
}
function hs(e) {
  if (_e.length !== 0) {
    if (Er) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && Er(n)) return;
      } catch {
      }
    }
    ut();
  }
}
const ys = {
  capture: !0,
  passive: !0
};
function Qu() {
  if (!Mn && !(typeof window > "u")) {
    for (const e of ds)
      window.addEventListener(
        e,
        hs,
        ys
      );
    Mn = !0;
  }
}
function Zu() {
  if (Mn) {
    for (const e of ds)
      window.removeEventListener(
        e,
        hs,
        ys
      );
    Mn = !1;
  }
}
const Ho = "replay", el = 200, tl = 6e4, nl = 5e3, rl = 8e6, gs = 2, ol = 3, il = 4, sl = 0, Fo = 3e3, _s = 5e3, al = 3, cl = 3e4, ul = 5e3, ll = 16, fl = 100, dl = 4, pl = 30, Bo = 32, qo = 250, ml = 36e4;
function hl() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const yl = 3e5, gl = 9e5, _l = 1e3;
let ue = null, j = null, wt = null, lt = [], ft = 0, ke = "", vs = "", Gr = !1, ws = 0, Qn = "", ie = 0, Re = Date.now(), fe = !1, Jt = 0, Ce = null, Pe = !1, tt = null, Ss = 0, ne = [], W = 0, nt = null, ye = null, De = 0, Gt = 0, rt = null;
function be() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const Qr = Xu(
  () => (ue == null ? void 0 : ue.mirror) ?? null
);
let ot = null, Me = null, it = !1, Qt = !1, Zr = 0, pn = null, se = null;
function vl() {
  nt && (clearTimeout(nt), nt = null), ye && (ye(), ye = null);
}
function Tr(e, t) {
  vl();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    pl
  ) : null, r = e ? be() + (n ?? dl) : Number.POSITIVE_INFINITY;
  for (; W < ne.length; ) {
    const o = Math.min(
      W + Bo,
      ne.length
    );
    for (; W < o; )
      br(
        ne[W++]
      );
    if (be() >= r) break;
  }
  if (W >= ne.length) {
    ne = [], W = 0;
    return;
  }
  W >= Bo * 8 && (ne = ne.slice(W), W = 0), Es();
}
function Ln() {
  Tr(!1);
}
function Es() {
  if (!nt) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ye = null, Tr(!0, t);
        },
        { timeout: fl }
      );
      ye = () => cancelIdleCallback(e);
    }
    nt = setTimeout(() => {
      nt = null, ye && (ye(), ye = null), Tr(!0);
    }, ll);
  }
}
function Zt(e = !1) {
  if (Pe = !0, tt) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Re, r = Math.max(
      0,
      _s - n
    ), o = Date.now() - Ss, i = Math.max(
      0,
      ul - o
    );
    t = Math.max(
      r,
      i
    );
  }
  tt = setTimeout(() => {
    tt = null, wl();
  }, t);
}
function wl() {
  if (!Pe || !ue || !j || fe) return;
  Jt++;
  const e = De > qo ? 1 : al;
  if (Jt > e) {
    Al();
    return;
  }
  Ss = Date.now(), ie = 0, Re = Date.now();
  try {
    Ts(), P("replay_rebases"), De > qo && P(
      "replay_expensive_snapshots"
    );
  } catch {
    pt(), dt();
  }
}
function Ts() {
  if (!ue) return;
  ut();
  const e = be();
  ue.takeFullSnapshot(!0), De = be() - e, Ti(De);
}
function Sl() {
  rt || Gt !== 0 && (Date.now() - Gt <= ml || (rt = setTimeout(() => {
    if (rt = null, !(!ue || !j) && !(fe || Pe))
      try {
        Ts();
      } catch {
        pt(), dt();
      }
  }, 0)));
}
function El() {
  rt && (clearTimeout(rt), rt = null);
}
function Vo() {
  P("replay_events_dropped");
}
function bs() {
  if (ke) return !1;
  ke = Z(), ws = Ra(), vs = Ma() ? "" : yi();
  const e = Qn !== "" && Qn !== ke;
  return Qn = ke, e;
}
function nn() {
  if (bl(), lt.length === 0) return;
  if (Dn(Ho)) {
    Tl(), As();
    return;
  }
  bs();
  const e = ke, t = ws, n = vs, r = lt.splice(0), o = ft;
  ft = 0, ke = "", Gr = !0, Vr(
    Ho,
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
function Tl() {
  ft <= rl || (P(
    "replay_events_dropped",
    lt.length
  ), lt.length = 0, ft = 0, Zt());
}
let st = null;
function bl() {
  st && (clearTimeout(st), st = null);
}
function As() {
  if (st) return;
  const e = x().replayFlushIntervalMs ?? nl;
  st = setTimeout(() => {
    st = null, nn();
  }, e);
}
function br(e) {
  !ke && !Z() || (bs() && e.type !== gs && Zt(!0), lt.push(e), ft += hn(e), lt.length >= el || ft >= tl ? nn() : As());
}
function Al() {
  fe = !0, P("replay_overload_pauses"), pt(), Ce && clearTimeout(Ce), Ce = setTimeout(() => {
    Ce = null, fe = !1, Jt = 0, ie = 0, Re = Date.now(), !it && !Qt && se && dt();
  }, cl);
}
function Il(e) {
  if (fe) return;
  if (e.type === gs) {
    Ln(), Pe = !1, Gt = Date.now(), ie = 0, Re = Date.now(), br(e);
    return;
  }
  if (e.type === il) {
    const o = e.data;
    typeof o.href == "string" && (o.href = ta(o.href));
  }
  if (e.type !== ol) {
    Ln(), br(e);
    return;
  }
  if (Pe) {
    Vo(), Zt();
    return;
  }
  Sl();
  const t = e.data;
  t && t.source === sl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = Yu(t.adds));
  const n = Date.now();
  n - Re > _s && (ie <= Fo && (Jt = 0), ie = 0, Re = n);
  const r = Qr.throttle(e);
  if (r.dropped > 0 && P(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (ie++, ie > Fo) {
      Vo(), Zt();
      return;
    }
    ne.push(r.event), Es();
  }
}
async function dt() {
  if (se && !fe && !j)
    return wt || (wt = kl().finally(
      () => {
        wt = null;
      }
    ), wt);
}
async function kl() {
  if (!se) return;
  const { record: e } = await import("./rrweb-6dI-Yy7m.js");
  if (!se || fe || j) return;
  ue = e, Pe = !1, ie = 0, Re = Date.now(), Qr.reset(), Gt = 0, ps(
    x().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = be();
  j = e({
    sampling: {
      // Recording mousemove on iOS blocks the main
      // thread badly enough that Safari stalls, so it
      // is off rather than merely sampled there.
      mousemove: hl() ? !1 : 50,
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
        Il(r);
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
    maskAllInputs: se.maskAllInputs,
    maskInputOptions: se.maskInputOptions,
    maskTextFn: se.maskTextContent ? () => "•••" : void 0,
    blockSelector: si,
    maskTextSelector: ai,
    recordCrossOriginIframes: !1
  }) ?? null, j && t && (De = be() - n, Ti(De)), setTimeout(() => nn(), 200);
}
function pt() {
  El(), ps(!1), j && (j(), j = null), Ju(), tt && (clearTimeout(tt), tt = null), Pe = !1, Ln(), nn();
}
function Cl() {
  const e = x(), t = e.replayIdlePauseMs ?? yl, n = e.replayIdleExpireMs ?? gl;
  ot && clearTimeout(ot), Me && (clearTimeout(Me), Me = null), ot = setTimeout(() => {
    it = !0, pt();
  }, t), Me = setTimeout(() => {
    Qt = !0, pt();
  }, n);
}
function mn() {
  Zr = be(), Cl();
}
function Ml() {
  if (Qt) {
    if (!_i()) return;
    Qt = !1, it = !1, dt(), mn();
    return;
  }
  if (it) {
    it = !1, dt(), mn();
    return;
  }
  be() - Zr >= _l && mn();
}
function Ll() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => Ml(), n = { passive: !0, capture: !0 };
  for (const r of e)
    window.addEventListener(r, t, n);
  pn = () => {
    for (const r of e)
      window.removeEventListener(
        r,
        t,
        n
      );
  };
}
function Rl() {
  pn && (pn(), pn = null), ot && (clearTimeout(ot), ot = null), Me && (clearTimeout(Me), Me = null);
}
function Ol() {
  ut(), Ln(), nn();
}
async function xl() {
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
  } : o = !1, se = {
    privacyLevel: t,
    maskAllInputs: o,
    maskInputOptions: n,
    maskTextContent: r
  }, Ec(() => {
    j && Zt();
  }), Vi(Ol), await dt(), Ll(), mn();
}
function Pl() {
  return j !== null && !fe;
}
function Dl() {
  return Gr;
}
function Nl() {
  pt(), Rl(), Vi(null), Ce && (clearTimeout(Ce), Ce = null), it = !1, Qt = !1, Zr = 0, fe = !1, Gr = !1, Jt = 0, ie = 0, De = 0, Gt = 0, ne = [], W = 0, Qr.reset(), se = null, ue = null;
}
let H = [], re = null;
const Ul = [
  "error",
  "action",
  "console",
  "resource"
];
function Hl(e) {
  return Ul.includes(e) && (Dn(e) || !qu(e)) ? (P("events_rate_limited"), !0) : !1;
}
function Is(e, t) {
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
function Fl() {
  if (!re) {
    const e = navigator.userAgent;
    re = {
      device_type: yf(e),
      browser_name: gf(e),
      browser_version: _f(e),
      os_name: vf(e),
      os_version: wf(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function Bl() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function ks(e) {
  Fl();
  const t = Da(), n = Rc(), r = x(), o = e ?? Z(), i = {
    event_id: Ne(),
    session_id: o,
    tab_id: yi(),
    view_id: os(),
    action_id: fu(),
    ...ia(
      Ei(),
      Ua(),
      Ha()
    ),
    user_status: Fa(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: Is(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: ge(window.location.pathname),
    referrer_url: na(document.referrer),
    device_type: re.device_type,
    browser_name: re.browser_name,
    browser_version: re.browser_version,
    os_name: re.os_name,
    os_version: re.os_version,
    user_agent: oa() ? re.user_agent : "",
    language: re.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: Pl() && Dl() ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function ql(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const Cs = "events", Vl = ["session_id", "event_type", "timestamp"];
let $o = !1;
function Ms(e) {
  const t = x().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of Vl) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (Hs(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return $o || ($o = !0, kr(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function Ls(e) {
  La() && (e.session_is_new = 1);
}
function N(e) {
  if (!Z() || !gi() || Dn("events")) return;
  cu();
  const t = e(), n = t.event_type;
  if (Hl(n)) return;
  n === "resource" && rf(t), Si(n), nu(t), du(t);
  const r = { ...ks(), ...t };
  Ls(r);
  const o = Ms(r);
  o && Vr(Cs, o);
}
function eo(e) {
  ql(
    () => N(e)
  );
}
function $l(e, t) {
  if (!gi() || Dn("events")) return;
  e.view_update_seq === 1 && Si("view");
  const n = {
    ...ks(t),
    ...e,
    action_id: "",
    connection_type: Bl(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === Z() && Ls(n);
  const r = Ms(n);
  r && kc(
    Cs,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, a = o;
      return a.view_is_new === 1 && (s.view_is_new = 1), a.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function jl(e) {
  N(() => e);
}
function zl() {
  au(
    $l,
    (e) => Is(e, x().viewUrlQueryParams)
  ), bu(jl), Xl(), Jl(), Zl(), lf(), ff(), df(), pf();
}
function Xl() {
  const e = (n) => {
    N(() => {
      var i, s, a;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: jt(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: Lr(
          ((a = n.error) == null ? void 0 : a.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => Os(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), Ar = !0, H.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), Ar = !1;
  });
}
let Ar = !1;
const jo = /* @__PURE__ */ new WeakSet(), Rs = /* @__PURE__ */ new WeakSet();
function Os(e) {
  e !== null && typeof e == "object" && (jo.has(e) || (jo.add(e), Rs.has(e))) || N(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: jt(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: Lr((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let zo = !1;
function If() {
  const e = globalThis.Zone;
  if (zo || !e || typeof e.__symbol__ != "function")
    return;
  zo = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (Ar)
      try {
        Os(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function xs(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const at = 8192;
function Yl(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${at} bytes omitted]`;
}
function Wl(e) {
  if (typeof e == "string") return e;
  if (xs(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (hn(
    e,
    at + 1
  ) > at)
    return Yl(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function Kl(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= at) break;
    t && (t += " "), t += Wl(n);
  }
  return t.length > at ? t.slice(0, at) + "… [truncated]" : t;
}
function Jl() {
  for (const e of ra()) {
    const t = console[e], n = (...r) => {
      try {
        const o = jt(Kl(r)), i = e === "error" ? r.find(xs) : void 0;
        i && typeof i == "object" && Rs.add(i), N(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = jt(i.message), s.error_stack = Lr(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[oi] = t, console[e] = n, H.push(() => {
      console[e] = t;
    });
  }
}
const Ir = "oodle_rum_tab_hidden";
function Xo(e) {
  try {
    e ? sessionStorage.setItem(Ir, "1") : sessionStorage.removeItem(Ir);
  } catch {
  }
}
function Gl() {
  try {
    return sessionStorage.getItem(Ir) === "1";
  } catch {
    return !1;
  }
}
function Ql() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && Gl() && (Xo(!1), N(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, Xo(n), N(() => ({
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
function to(e) {
  const t = x().endpoint;
  return e.startsWith(t);
}
function Zl() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || to(r.name))
          continue;
        const i = $t(r.name), s = Ps(r), a = ef(o, r.name);
        eo(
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
function ef(e, t) {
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
function Ps(e) {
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
function Ds(e, t) {
  try {
    const n = performance.getEntriesByName(
      Ns(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...Ps(o),
          resource_size: o.transferSize ?? 0
        };
    }
  } catch {
  }
  return {};
}
function Rn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), Array.from(t).map(
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function Ns(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function Zn(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function Us(e) {
  const t = Ns(e), n = x();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = Zn(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && Zn(
    t,
    e,
    s.urls
  ) && (i = s);
  let a = !1;
  const c = n.forwardNetworkHeaders;
  return c && (a = Zn(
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
let Yo = null, Wo = us(void 0);
function Vt(e) {
  const t = x().redactHeaders;
  return t !== Yo && (Yo = t, Wo = us(t)), Wo(e);
}
function tf(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    Vt(r) || (t[r] = e[n]);
  }
  return t;
}
const Ko = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let Jo = !1;
function Hs(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function Go(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function Qo(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let Zo = null, ei = ls(void 0);
function nf() {
  const e = x().redactBodyKeys;
  return e !== Zo && (Zo = e, ei = ls(e)), ei;
}
function rf(e) {
  var a;
  if (!Ko.some((c) => e[c])) return;
  for (const c of ["request_body", "response_body"])
    typeof e[c] == "string" && e[c] && (e[c] = Uu(e[c], nf()));
  const t = x().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: Go(e.request_headers),
    responseHeaders: Go(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const c = t(n);
    if (Hs(c))
      throw new Error("it returned a promise; it must be synchronous");
    r = c === void 0 ? n : c;
  } catch (c) {
    Jo || (Jo = !0, kr(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(c)}`
    )), r = null;
  }
  for (const c of Ko) delete e[c];
  if (!r || typeof r != "object") return;
  const o = ((a = x().forwardNetworkBodies) == null ? void 0 : a.maxBodySize) ?? 65536, i = Qo(r.requestHeaders), s = Qo(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = ve(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = ve(r.responseBody, o));
}
function Fs(e) {
  const t = {};
  if (!e) return t;
  if (typeof e.forEach == "function" && typeof e.get == "function")
    e.forEach((n, r) => {
      const o = r.toLowerCase();
      Vt(o) || (t[o] = n);
    });
  else if (Array.isArray(e))
    for (const [n, r] of e) {
      const o = n.toLowerCase();
      Vt(o) || (t[o] = r);
    }
  else
    for (const n of Object.keys(
      e
    )) {
      const r = n.toLowerCase();
      Vt(r) || (t[r] = e[n]);
    }
  return t;
}
function of(e) {
  const t = {};
  for (const n of e.split(`\r
`)) {
    if (!n) continue;
    const r = n.indexOf(":");
    if (r < 0) continue;
    const o = n.slice(0, r).trim().toLowerCase();
    Vt(o) || (t[o] = n.slice(r + 1).trim());
  }
  return t;
}
function ve(e, t) {
  return e.length <= t ? e : e.slice(0, t);
}
async function sf(e, t) {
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
function af(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function cf(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      Fs(
        e
      )
    );
  } catch {
    return "";
  }
}
function ti(e) {
  try {
    return JSON.stringify(
      Fs(e)
    );
  } catch {
    return "";
  }
}
function Bs(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function uf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: ve(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: ve(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : Bs(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => ve(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function qs(e, t, n) {
  const r = function(o, i) {
    const s = af(o);
    if (to(s))
      return t.apply(e, [
        o,
        i
      ]);
    const a = Bs(o), c = ((i == null ? void 0 : i.method) ?? (a ? o.method : "GET")).toUpperCase(), l = performance.now(), u = Us(s), f = Yi();
    let d = !1;
    const y = () => {
      d || (d = !0, Wi(f));
    };
    let m = "", v = "";
    if (n.injectTracing) {
      const b = fs();
      if (b)
        m = b.traceId, v = b.spanId;
      else if (u.trace) {
        m = Rn(16), v = Rn(8);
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
      const b = u.bodyCfg.maxBodySize ?? 65536, E = uf(
        i,
        o,
        b
      );
      k = E.sync, C = E.asyncP;
    }
    let I = "";
    return u.captureHeaders && (i != null && i.headers ? I = cf(
      i.headers
    ) : a && (I = ti(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      y();
      const E = b.status, M = Math.round(
        performance.now() - l
      );
      let _ = "";
      u.captureHeaders && (_ = ti(
        b.headers
      ));
      const w = (p) => {
        const T = {
          event_type: "resource",
          resource_url: $t(s),
          resource_method: c,
          resource_status: E,
          resource_duration_ms: M,
          resource_size: 0,
          resource_type: "fetch",
          ...Ds(s, l)
        };
        return m && (T.trace_id = m, T.span_id = v), p && (T.request_body = p), I && (T.request_headers = I), _ && (T.response_headers = _), T;
      }, h = C || Promise.resolve(k);
      if (u.bodyCfg) {
        const p = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          h,
          sf(
            b.clone(),
            p
          ).catch(() => "")
        ]).then(([T, ee]) => {
          N(() => {
            const R = w(T);
            return ee && (R.response_body = ee), R;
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
            resource_url: $t(s),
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
function Vs(e, t, n) {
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
    if (to(a))
      return o.apply(this, [s]);
    this.__oodleMethod;
    const c = Us(a);
    let l = "", u = "";
    if (n.injectTracing) {
      const _ = fs();
      _ ? (l = _.traceId, u = _.spanId) : c.trace && (l = Rn(16), u = Rn(8), i.call(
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
        const _ = this.__oodleReqHeaders, w = _ ? tf(_) : {};
        Object.keys(w).length > 0 && (d = JSON.stringify(w));
      } catch {
      }
    const y = performance.now(), m = this, v = Yi(), k = l, C = u, I = f, b = c.bodyCfg, E = d, M = c.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        Wi(v);
        const _ = Math.round(
          performance.now() - y
        ), w = m.__oodleMethod ?? "GET";
        N(() => {
          const h = {
            event_type: "resource",
            resource_url: $t(a),
            resource_method: w,
            resource_status: m.status,
            resource_duration_ms: _,
            resource_size: 0,
            resource_type: "xhr",
            ...Ds(a, y)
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
          if (E && (h.request_headers = E), M)
            try {
              const p = m.getAllResponseHeaders();
              p && (h.response_headers = JSON.stringify(
                of(p)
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
const $s = {
  injectTracing: !0
}, ni = {
  injectTracing: !1
};
function lf() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = qs(
    window,
    window.fetch,
    $s
  );
  H.push(e);
}
function ff() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = Vs(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    $s
  );
  H.push(e);
}
const ri = /* @__PURE__ */ new WeakSet();
function er(e) {
  if (ri.has(e)) return;
  ri.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (qs(
        n,
        n.fetch,
        ni
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (Vs(
        r.prototype,
        r.prototype.setRequestHeader,
        ni
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), H.push(() => {
    e.removeEventListener("load", t);
  });
}
function df() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(er);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && er(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              er(o[i]);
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
function pf() {
  if (!(typeof PerformanceObserver > "u") && !mf())
    try {
      const e = new PerformanceObserver(
        (t) => {
          for (const n of t.getEntries()) {
            if (n.duration < 50) continue;
            const r = Math.round(
              n.duration
            );
            eo(() => ({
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
function mf() {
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
          eo(() => ({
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
function hf(e, t) {
  N(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function yf(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const js = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function gf(e) {
  for (const [t, n] of js) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function _f(e) {
  for (const [, t] of js) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function vf(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function wf(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function Sf() {
  as(), is();
  for (const e of H)
    e();
  H = [];
}
let Ae = !1;
const kf = {
  init(e) {
    Ae || ha(e) && (qa(e.tags), Sa(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), Ae = !0, mi(), Ql(), Eo(), xa(), Ya(), Cc(() => {
      Eo();
    }), e.sessionReplay !== !1 && _i() && xl(), zl(), e.openTelemetry && import("./tracing-EeX_3i-6.js").then(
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
    Va(e);
  },
  identify(e) {
    Na(e);
  },
  trackEvent(e, t) {
    Ae && hf(e, t);
  },
  addFeatureFlag(e, t) {
    Lc(e, t);
  },
  getSessionId() {
    return Ae ? Z() : "";
  },
  getUserId() {
    return Ei();
  },
  flush() {
    Ae && le();
  },
  stop() {
    Ae && (Nl(), Sf(), Wa(), wi(), le(!0), Oc(), Mc(), Ae = !1);
  }
};
export {
  kf as O,
  Tf as a,
  If as c,
  Ef as r,
  bf as s,
  Af as w
};
