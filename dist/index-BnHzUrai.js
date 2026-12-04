const ri = "__oodleOriginal";
function Ir(e) {
  try {
    const t = console.warn;
    (t[ri] ?? t).call(
      console,
      "[@oodle-ai/rum] " + e
    );
  } catch {
  }
}
const nn = [
  "error",
  "warn"
];
function zs() {
  return {
    patterns: [],
    maskFn: null,
    referrer: "path",
    consoleLevels: nn,
    messages: "full",
    actionText: "full",
    userAgent: "full",
    queryStrings: "events",
    userInfo: "full",
    keepParams: []
  };
}
let A = zs();
const qn = "/:redacted", Xs = 256, St = /* @__PURE__ */ new Map();
let er = !1;
const Re = Ir;
function Be(e, t, n, r, o) {
  return t === void 0 ? r : typeof t == "string" && n.includes(t) ? t : (Re(
    `${e} must be one of ${n.map((i) => `'${i}'`).join(", ")}. Using '${o}'.`
  ), o);
}
function Ys(e) {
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
function Ws(e) {
  if (e === void 0) return [];
  if (!Array.isArray(e))
    return Re(
      "urlPathPatterns must be an array of path patterns such as '/projects/:id'. It is ignored."
    ), [];
  const t = [];
  for (const n of e) {
    const r = Ys(n);
    r ? t.push(r) : Re(
      `urlPathPatterns: ${JSON.stringify(n)} is not a valid pattern. Patterns start with '/', use ':name' for one segment and may end in '/*'. It is ignored.`
    );
  }
  return t;
}
function Ks(e) {
  if (e === void 0) return nn;
  if (!Array.isArray(e))
    return Re(
      "consoleLevels must be an array such as ['error']. Console capture is off."
    ), [];
  const t = nn.filter(
    (n) => e.includes(n)
  );
  return e.some(
    (n) => !nn.includes(n)
  ) && Re(
    "consoleLevels accepts only 'error' and 'warn'. Other values are ignored."
  ), t;
}
function Js(e) {
  St.clear(), er = !1;
  const t = e.maskUrlPath;
  t !== void 0 && typeof t != "function" && Re("maskUrlPath must be a function. It is ignored."), A = {
    patterns: Ws(e.urlPathPatterns),
    maskFn: typeof t == "function" ? t : null,
    referrer: Be(
      "referrerUrl",
      e.referrerUrl,
      ["path", "origin", "none"],
      "path",
      "none"
    ),
    consoleLevels: Ks(
      e.consoleLevels
    ),
    messages: Be(
      "errorMessages",
      e.errorMessages,
      ["full", "scrub", "none"],
      "full",
      "none"
    ),
    // Text the replay masks must not reappear in click events.
    actionText: Be(
      "actionText",
      e.actionText,
      ["full", "mask"],
      e.privacyLevel === "mask" ? "mask" : "full",
      "mask"
    ),
    userAgent: Be(
      "userAgent",
      e.userAgent,
      ["full", "none"],
      "full",
      "none"
    ),
    queryStrings: Be(
      "stripQueryStrings",
      e.stripQueryStrings,
      ["events", "all"],
      "events",
      "all"
    ),
    userInfo: Be(
      "userInfo",
      e.userInfo,
      ["full", "id", "none"],
      "full",
      "none"
    ),
    keepParams: Array.isArray(e.viewUrlQueryParams) ? e.viewUrlQueryParams : []
  };
}
function kr() {
  return A.patterns.length > 0 || A.maskFn !== null;
}
function Gs(e) {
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
function Qs(e) {
  let t = A.patterns.length > 0 ? Gs(e) : e;
  if (A.maskFn)
    try {
      const n = A.maskFn(t);
      t = typeof n == "string" ? n : qn;
    } catch (n) {
      er || (er = !0, Re(
        `maskUrlPath threw. Paths are sent as '${qn}' until it is fixed: ${String(n)}`
      )), t = qn;
    }
  return t;
}
function ge(e) {
  if (!kr()) return e;
  const t = St.get(e);
  if (t !== void 0) return t;
  const n = Qs(e);
  return St.size >= Xs && St.clear(), St.set(e, n), n;
}
function Zs(e) {
  return /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(e);
}
function Vt(e, t) {
  if (Zs(e)) {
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
function oi(e) {
  return !kr() || typeof e != "string" ? e : Cr(e, (t) => t.search + t.hash);
}
function vf() {
  return kr() || A.queryStrings === "all";
}
function ea(e) {
  return A.queryStrings !== "all" ? oi(e) : typeof e != "string" ? e : Cr(e, (t) => {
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
function wf(e) {
  return A.queryStrings !== "all" ? oi(e) : typeof e != "string" ? e : Cr(e, () => "");
}
function Cr(e, t) {
  let n;
  try {
    n = new URL(e);
  } catch {
    return e;
  }
  return n.protocol !== "http:" && n.protocol !== "https:" ? e : n.origin + ge(n.pathname) + t(n);
}
let io = null, so = "", ao = null;
function ta(e) {
  if (e === io && ao === A)
    return so;
  let t = "";
  if (e && A.referrer !== "none")
    try {
      const n = new URL(e);
      t = A.referrer === "origin" ? n.origin : n.origin + ge(n.pathname);
    } catch {
      t = A.referrer === "origin" ? "" : e;
    }
  return io = e, so = t, ao = A, t;
}
function na() {
  return A.consoleLevels;
}
function ra() {
  return A.userAgent === "full";
}
function oa(e, t, n) {
  switch (A.userInfo) {
    case "full":
      return { user_id: e, user_name: t, user_email: n };
    case "id":
      return { user_id: e, user_name: "", user_email: "" };
    default:
      return { user_id: "", user_name: "", user_email: "" };
  }
}
const ia = [
  [/(^|[^\w])'(?:[^'\\\n]|\\.){0,500}'/g, "$1'?'"],
  [/(^|[^\w])"(?:[^"\\\n]|\\.){0,500}"/g, '$1"?"'],
  [/(^|[^\w])`(?:[^`\\\n]|\\.){0,500}`/g, "$1`?`"]
], sa = /\bhttps?:\/\/[^\s'"`<>()\]]+/g, aa = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, ca = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, ua = /\b(?=[0-9a-fA-F]*\d)(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{16,}\b/g, la = /\d{4,}/g, co = 8192;
function fa(e) {
  if (!e) return e;
  let t = e.length > co ? e.slice(0, co) + "… [truncated]" : e;
  t = t.replace(sa, (n) => Vt(n)), t.includes("@") && (t = t.replace(aa, "<email>"));
  for (const [n, r] of ia)
    t = t.replace(n, r);
  return t = t.replace(ca, "<id>"), t = t.replace(ua, "<id>"), t = t.replace(la, "<n>"), t;
}
const da = /^\s+at |^[^\s@]*@\S+:\d+(?::\d+)?$/m;
function $t(e) {
  switch (A.messages) {
    case "full":
      return e;
    case "scrub":
      return fa(e);
    default:
      return "";
  }
}
function Mr(e, t) {
  if (A.messages === "full" || !e || !t) return e;
  const n = da.exec(e), r = n ? n.index : e.length, o = e.indexOf(t);
  if (o < 0 || o + t.length > r)
    return e;
  const i = $t(t);
  let s = e.slice(0, o) + i;
  return i || (s = s.replace(/:\s*$/, "")), s + e.slice(o + t.length);
}
const ii = '[data-oodle-privacy="hidden"],.oodle-privacy-hidden', si = '[data-oodle-privacy="mask"],.oodle-privacy-mask', ai = ii + "," + si + ",.rr-block,.rr-mask";
function tr(e) {
  if (A.actionText === "mask") return !0;
  try {
    return typeof e.closest == "function" && e.closest(ai) !== null;
  } catch {
    return !0;
  }
}
let nr = null;
function pa(e) {
  try {
    const t = new URL(e).hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t.endsWith(".oodle.ai") || t === "oodle.ai";
  } catch {
    return !1;
  }
}
function ma(e) {
  if (!pa(e.endpoint))
    return console.error(
      `[@oodle-ai/rum] endpoint must be on *.oodle.ai or localhost. Got: ${e.endpoint}`
    ), !1;
  typeof window < "u" && e.endpoint.startsWith("http://") && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && console.warn(
    "[@oodle-ai/rum] endpoint uses plain HTTP. Use HTTPS in production."
  );
  const t = ha(
    e.viewUrlQueryParams
  );
  return Js({ ...e, viewUrlQueryParams: t }), nr = { ...e, viewUrlQueryParams: t }, !0;
}
function ha(e) {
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
  if (!nr)
    throw new Error(
      "[@oodle-ai/rum] Not initialized. Call OodleRum.init() first."
    );
  return nr;
}
const Lr = "__oodle_session_v2", Rr = "__oodle_tab", uo = "__oodle_session", ci = 900 * 1e3, Or = 14400 * 1e3, xr = 1e3;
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
function Pr(e, t, n) {
  try {
    e == null || e.setItem(t, JSON.stringify(n));
  } catch {
  }
}
function ui() {
  try {
    return typeof localStorage < "u" ? localStorage : void 0;
  } catch {
    return;
  }
}
function jt() {
  try {
    return typeof sessionStorage < "u" ? sessionStorage : void 0;
  } catch {
    return;
  }
}
const ya = 1e3;
let we = 0;
function Q() {
  const e = Date.now();
  if (Tt && e - we < ya) return Tt;
  we = e;
  const t = Dr(ui(), Lr);
  return t && typeof t.id == "string" && t.id ? ga({
    id: t.id,
    createdAt: t.createdAt ?? Date.now(),
    lastActivity: t.lastActivity ?? Date.now(),
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: t.started ?? !0
  }) : Tt;
}
const Ve = /* @__PURE__ */ new Map();
function li(e) {
  const t = Ve.get(e.id);
  if (Ve.set(e.id, {
    lastActivity: Math.max((t == null ? void 0 : t.lastActivity) ?? 0, e.lastActivity),
    createdAt: e.createdAt
  }), Ve.size > 20) {
    const n = Ve.keys().next().value;
    n !== void 0 && Ve.delete(n);
  }
}
function ga(e) {
  return e && (Tt = e, li(e)), e;
}
function Zt(e) {
  Tt = e, li(e), we = Date.now(), Pr(ui(), Lr, e);
}
function Rn() {
  if (V) return V;
  const e = Dr(jt(), Rr);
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
    return V = t, t;
  }
  return V;
}
function _a(e) {
  V = e, Pr(jt(), Rr, e);
}
let je = null;
function va(e) {
  V = e, !je && (je = setTimeout(() => {
    je = null, V && Pr(jt(), Rr, V);
  }, 1e3));
}
function pt(e) {
  je && (clearTimeout(je), je = null), _a(e);
}
let fi = 100, di = 100;
function wa(e, t) {
  fi = Math.max(0, Math.min(100, e)), di = Math.max(0, Math.min(100, t));
}
function lo(e) {
  return Math.random() * 100 < e;
}
function at(e, t) {
  return !!e && t - e.lastActivity <= ci && t - e.createdAt <= Or;
}
function Sa(e) {
  var r;
  const t = Dr(jt(), uo);
  if (!t || typeof t.id != "string") return !1;
  const n = {
    id: t.id,
    createdAt: t.createdAt ?? e,
    lastActivity: t.lastActivity ?? e,
    sampled: t.sampled ?? !0,
    replaySampled: t.replaySampled ?? !0,
    started: !0
  };
  if (e - n.lastActivity > 1800 * 1e3 || e - n.createdAt > Or)
    return !1;
  Zt(n), pt({
    tabId: Ne(),
    sessionId: n.id,
    viewCount: t.viewCount ?? 0,
    errorCount: t.errorCount ?? 0,
    actionCount: t.actionCount ?? 0,
    replaySegmentSeq: t.replaySegmentSeq ?? 0,
    legacyReplay: !0
  });
  try {
    (r = jt()) == null || r.removeItem(uo);
  } catch {
  }
  return !0;
}
function Ea(e) {
  const t = lo(fi), n = {
    id: Ne(),
    createdAt: e,
    lastActivity: e,
    sampled: t,
    replaySampled: t && lo(di),
    started: !1
  };
  return Zt(n), n;
}
const rr = /* @__PURE__ */ new Set();
function Ta(e) {
  return rr.add(e), () => rr.delete(e);
}
function Oe() {
  let e = Rn();
  return e || (e = {
    tabId: Ne(),
    sessionId: "",
    viewCount: 0,
    errorCount: 0,
    actionCount: 0,
    replaySegmentSeq: 0,
    legacyReplay: !1
  }, pt(e)), e;
}
function On(e) {
  const t = Oe();
  if (t.sessionId === e) return;
  const n = t.sessionId;
  if (t.sessionId = e, t.viewCount = 0, t.errorCount = 0, t.actionCount = 0, t.replaySegmentSeq = 0, t.legacyReplay = !1, pt(t), n)
    for (const r of rr)
      try {
        r(n, e);
      } catch {
      }
}
let bt = 0;
function fo() {
  const e = Date.now();
  we = 0;
  const t = Q();
  at(t, e) && (e - bt >= xr && (t.lastActivity = Math.max(t.lastActivity, e), Zt(t), bt = e), On(t.id));
}
const ba = 6e4;
function pi() {
  const e = Date.now();
  let t = Q();
  at(t, e) || (we = 0, t = Q()), at(t, e) ? e - bt >= xr && (t.lastActivity = Math.max(t.lastActivity, e), Zt(t), bt = e) : (Sa(e) ? t = Q() : (t = Ea(e), ka(t)), bt = e), t && On(t.id);
}
const Aa = 100, Ia = 2e3;
function ka(e) {
  setTimeout(() => {
    var n;
    we = 0;
    const t = Q();
    t && t.id !== e.id && at(t, Date.now()) && Math.abs(t.createdAt - e.createdAt) <= Ia && ((n = Rn()) == null ? void 0 : n.sessionId) === e.id && On(t.id);
  }, Aa);
}
function fe() {
  var r;
  const e = Date.now(), t = Q();
  if (!at(t, e)) return "";
  const n = (r = Rn()) == null ? void 0 : r.sessionId;
  return n && n !== t.id ? "" : (On(t.id), t.id);
}
function mi(e) {
  we = 0;
  const t = Q(), n = t && t.id === e ? t : Ve.get(e);
  if (!n) return t && t.id !== e ? Date.now() : null;
  const r = Math.min(
    n.lastActivity + ci,
    n.createdAt + Or
  );
  return t && t.id !== e ? Math.min(r, Date.now()) : Date.now() > r ? r : null;
}
function hi() {
  return Oe().tabId;
}
function Ca() {
  return Oe().legacyReplay;
}
function Ma() {
  const e = Date.now(), t = Q();
  return !at(t, e) || t.started ? !1 : (t.started = !0, Zt(t), !0);
}
function La() {
  if (!fe()) return 0;
  const e = Oe(), t = e.replaySegmentSeq;
  return e.replaySegmentSeq = t + 1, pt(e), t;
}
function yi() {
  const e = Q();
  return (e == null ? void 0 : e.sampled) ?? !0;
}
function gi() {
  const e = Q();
  return (e == null ? void 0 : e.replaySampled) ?? !0;
}
let At = null, It = null, rn = null, kt = null;
const _i = ["click", "keydown", "touchstart", "scroll"];
let K = null;
function Ra() {
  if (typeof BroadcastChannel > "u") return;
  try {
    K = new BroadcastChannel("oodle_rum_tabs");
  } catch {
    K = null;
    return;
  }
  const e = Oe().tabId, t = Date.now();
  K.onmessage = (n) => {
    const r = n.data, o = Oe();
    !r || r.tabId !== o.tabId || (r.type === "hello" ? K == null || K.postMessage({ type: "taken", tabId: o.tabId }) : r.type === "taken" && o.tabId === e && Date.now() - t < 5e3 && (o.tabId = Ne(), o.replaySegmentSeq = 0, pt(o)));
  }, K.postMessage({ type: "hello", tabId: e });
}
function Oa() {
  if (typeof document > "u") return;
  vi(), Ra();
  let e = 0;
  At = () => {
    const t = Date.now();
    t - e < xr || (e = t, pi());
  };
  for (const t of _i)
    document.addEventListener(t, At, {
      capture: !0,
      passive: !0
    });
  kt = (t) => {
    t.key === Lr && (we = 0);
  }, window.addEventListener("storage", kt), It = () => {
    document.visibilityState === "visible" ? fo() : V && pt(V);
  }, document.addEventListener("visibilitychange", It), rn = setInterval(() => {
    document.visibilityState === "visible" && fo();
  }, ba);
}
function vi() {
  if (!(typeof document > "u")) {
    if (At) {
      for (const e of _i)
        document.removeEventListener(e, At, {
          capture: !0
        });
      At = null;
    }
    It && (document.removeEventListener("visibilitychange", It), It = null), rn && (clearInterval(rn), rn = null), K && (K.close(), K = null), kt && (window.removeEventListener("storage", kt), kt = null);
  }
}
function wi(e) {
  if (!fe()) return;
  const t = Oe();
  e === "view" || e === "page_load" ? t.viewCount++ : e === "error" ? t.errorCount++ : e === "action" && t.actionCount++, va(t);
}
function xa() {
  const e = V ?? Rn();
  return {
    viewCount: (e == null ? void 0 : e.viewCount) ?? 0,
    errorCount: (e == null ? void 0 : e.errorCount) ?? 0,
    actionCount: (e == null ? void 0 : e.actionCount) ?? 0
  };
}
let $ = null;
function Da(e) {
  $ = e;
}
function Si() {
  return ($ == null ? void 0 : $.id) ?? "";
}
function Pa() {
  return ($ == null ? void 0 : $.name) ?? "";
}
function Na() {
  return ($ == null ? void 0 : $.email) ?? "";
}
function Ua() {
  return $ ? "identified" : "anonymous";
}
const Ha = 5e5;
function mn(e, t = Number.POSITIVE_INFINITY) {
  let n = 0, r = 0;
  const o = [e];
  for (; o.length > 0; ) {
    if (n >= t || ++r > Ha) return n;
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
let zt = {};
function Fa(e) {
  e && (zt = { ...e, ...zt });
}
function Ba(e) {
  zt = { ...zt, ...e };
}
function qa() {
  return zt;
}
const Va = 6e4, $a = "sdk_telemetry", G = {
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
function D(e, t = 1) {
  G[e] += t;
}
function Ei(e) {
  const t = Math.round(e);
  G.replay_full_snapshots += 1, G.replay_snapshot_ms_total += t, t > G.replay_snapshot_ms_max && (G.replay_snapshot_ms_max = t);
}
function ja() {
  for (const e in G)
    if (G[e] > 0)
      return !0;
  return !1;
}
function or() {
  if (!ja()) return;
  const e = { ...G };
  for (const t in G)
    G[t] = 0;
  qr($a, {
    _type: "sdk_telemetry",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...e
  });
}
let Ct = null, Mt = null;
function za() {
  Ct || (Ct = setInterval(
    or,
    Va
  ), typeof document < "u" && (Mt = () => {
    document.visibilityState === "hidden" && or();
  }, document.addEventListener(
    "visibilitychange",
    Mt
  )));
}
function Xa() {
  Ct && (clearInterval(Ct), Ct = null), Mt && typeof document < "u" && (document.removeEventListener(
    "visibilitychange",
    Mt
  ), Mt = null), or();
}
var U = Uint8Array, P = Uint16Array, Nr = Int32Array, Ur = new U([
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
]), Hr = new U([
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
]), po = new U([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Ti = function(e, t) {
  for (var n = new P(31), r = 0; r < 31; ++r)
    n[r] = t += 1 << e[r - 1];
  for (var o = new Nr(n[30]), r = 1; r < 30; ++r)
    for (var i = n[r]; i < n[r + 1]; ++i)
      o[i] = i - n[r] << 5 | r;
  return { b: n, r: o };
}, bi = Ti(Ur, 2), Ya = bi.b, ir = bi.r;
Ya[28] = 258, ir[258] = 28;
var Wa = Ti(Hr, 0), mo = Wa.r, sr = new P(32768);
for (var S = 0; S < 32768; ++S) {
  var pe = (S & 43690) >> 1 | (S & 21845) << 1;
  pe = (pe & 52428) >> 2 | (pe & 13107) << 2, pe = (pe & 61680) >> 4 | (pe & 3855) << 4, sr[S] = ((pe & 65280) >> 8 | (pe & 255) << 8) >> 1;
}
var Lt = (function(e, t, n) {
  for (var r = e.length, o = 0, i = new P(t); o < r; ++o)
    e[o] && ++i[e[o] - 1];
  var s = new P(t);
  for (o = 1; o < t; ++o)
    s[o] = s[o - 1] + i[o - 1] << 1;
  var a;
  if (n) {
    a = new P(1 << t);
    var c = 15 - t;
    for (o = 0; o < r; ++o)
      if (e[o])
        for (var l = o << 4 | e[o], u = t - e[o], f = s[e[o] - 1]++ << u, d = f | (1 << u) - 1; f <= d; ++f)
          a[sr[f] >> c] = l;
  } else
    for (a = new P(r), o = 0; o < r; ++o)
      e[o] && (a[o] = sr[s[e[o] - 1]++] >> 15 - e[o]);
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
var hn = new U(32);
for (var S = 0; S < 32; ++S)
  hn[S] = 5;
var Ka = /* @__PURE__ */ Lt(xe, 9, 0), Ja = /* @__PURE__ */ Lt(hn, 5, 0), Ai = function(e) {
  return (e + 7) / 8 | 0;
}, Ii = function(e, t, n) {
  return (n == null || n > e.length) && (n = e.length), new U(e.subarray(t, n));
}, ee = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8;
}, yt = function(e, t, n) {
  n <<= t & 7;
  var r = t / 8 | 0;
  e[r] |= n, e[r + 1] |= n >> 8, e[r + 2] |= n >> 16;
}, Vn = function(e, t) {
  for (var n = [], r = 0; r < e.length; ++r)
    e[r] && n.push({ s: r, f: e[r] });
  var o = n.length, i = n.slice();
  if (!o)
    return { t: Ci, l: 0 };
  if (o == 1) {
    var s = new U(n[0].s + 1);
    return s[n[0].s] = 1, { t: s, l: 1 };
  }
  n.sort(function(M, g) {
    return M.f - g.f;
  }), n.push({ s: -1, f: 25001 });
  var a = n[0], c = n[1], l = 0, u = 1, f = 2;
  for (n[0] = { s: -1, f: a.f + c.f, l: a, r: c }; u != o - 1; )
    a = n[n[l].f < n[f].f ? l++ : f++], c = n[l != u && n[l].f < n[f].f ? l++ : f++], n[u++] = { s: -1, f: a.f + c.f, l: a, r: c };
  for (var d = i[0].s, r = 1; r < o; ++r)
    i[r].s > d && (d = i[r].s);
  var y = new P(d + 1), m = ar(n[u - 1], y, 0);
  if (m > t) {
    var r = 0, _ = 0, k = m - t, C = 1 << k;
    for (i.sort(function(g, v) {
      return y[v.s] - y[g.s] || g.f - v.f;
    }); r < o; ++r) {
      var I = i[r].s;
      if (y[I] > t)
        _ += C - (1 << m - y[I]), y[I] = t;
      else
        break;
    }
    for (_ >>= k; _ > 0; ) {
      var b = i[r].s;
      y[b] < t ? _ -= 1 << t - y[b]++ - 1 : ++r;
    }
    for (; r >= 0 && _; --r) {
      var E = i[r].s;
      y[E] == t && (--y[E], ++_);
    }
    m = t;
  }
  return { t: new U(y), l: m };
}, ar = function(e, t, n) {
  return e.s == -1 ? Math.max(ar(e.l, t, n + 1), ar(e.r, t, n + 1)) : t[e.s] = n;
}, ho = function(e) {
  for (var t = e.length; t && !e[--t]; )
    ;
  for (var n = new P(++t), r = 0, o = e[0], i = 1, s = function(c) {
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
}, ki = function(e, t, n) {
  var r = n.length, o = Ai(t + 2);
  e[o] = r & 255, e[o + 1] = r >> 8, e[o + 2] = e[o] ^ 255, e[o + 3] = e[o + 1] ^ 255;
  for (var i = 0; i < r; ++i)
    e[o + i + 4] = n[i];
  return (o + 4 + r) * 8;
}, yo = function(e, t, n, r, o, i, s, a, c, l, u) {
  ee(t, u++, n), ++o[256];
  for (var f = Vn(o, 15), d = f.t, y = f.l, m = Vn(i, 15), _ = m.t, k = m.l, C = ho(d), I = C.c, b = C.n, E = ho(_), M = E.c, g = E.n, v = new P(19), h = 0; h < I.length; ++h)
    ++v[I[h] & 31];
  for (var h = 0; h < M.length; ++h)
    ++v[M[h] & 31];
  for (var p = Vn(v, 7), T = p.t, Z = p.l, R = 19; R > 4 && !T[po[R - 1]]; --R)
    ;
  var Ue = l + 5 << 3, F = gt(o, xe) + gt(i, hn) + s, B = gt(o, d) + gt(i, _) + s + 14 + 3 * R + gt(v, T) + 2 * v[16] + 3 * v[17] + 7 * v[18];
  if (c >= 0 && Ue <= F && Ue <= B)
    return ki(t, u, e.subarray(c, c + l));
  var z, L, q, de;
  if (ee(t, u, 1 + (B < F)), u += 2, B < F) {
    z = Lt(d, y, 0), L = d, q = Lt(_, k, 0), de = _;
    var Un = Lt(T, Z, 0);
    ee(t, u, b - 257), ee(t, u + 5, g - 1), ee(t, u + 10, R - 4), u += 14;
    for (var h = 0; h < R; ++h)
      ee(t, u + 3 * h, T[po[h]]);
    u += 3 * R;
    for (var X = [I, M], ht = 0; ht < 2; ++ht)
      for (var He = X[ht], h = 0; h < He.length; ++h) {
        var Y = He[h] & 31;
        ee(t, u, Un[Y]), u += T[Y], Y > 15 && (ee(t, u, He[h] >> 5 & 127), u += He[h] >> 12);
      }
  } else
    z = Ka, L = xe, q = Ja, de = hn;
  for (var h = 0; h < a; ++h) {
    var O = r[h];
    if (O > 255) {
      var Y = O >> 18 & 31;
      yt(t, u, z[Y + 257]), u += L[Y + 257], Y > 7 && (ee(t, u, O >> 23 & 31), u += Ur[Y]);
      var Fe = O & 31;
      yt(t, u, q[Fe]), u += de[Fe], Fe > 3 && (yt(t, u, O >> 5 & 8191), u += Hr[Fe]);
    } else
      yt(t, u, z[O]), u += L[O];
  }
  return yt(t, u, z[256]), u + L[256];
}, Ga = /* @__PURE__ */ new Nr([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), Ci = /* @__PURE__ */ new U(0), Qa = function(e, t, n, r, o, i) {
  var s = i.z || e.length, a = new U(r + s + 5 * (1 + Math.ceil(s / 7e3)) + o), c = a.subarray(r, a.length - o), l = i.l, u = (i.r || 0) & 7;
  if (t) {
    u && (c[0] = i.r >> 3);
    for (var f = Ga[t - 1], d = f >> 13, y = f & 8191, m = (1 << n) - 1, _ = i.p || new P(32768), k = i.h || new P(m + 1), C = Math.ceil(n / 3), I = 2 * C, b = function(Bn) {
      return (e[Bn] ^ e[Bn + 1] << C ^ e[Bn + 2] << I) & m;
    }, E = new Nr(25e3), M = new P(288), g = new P(32), v = 0, h = 0, p = i.i || 0, T = 0, Z = i.w || 0, R = 0; p + 2 < s; ++p) {
      var Ue = b(p), F = p & 32767, B = k[Ue];
      if (_[F] = B, k[Ue] = F, Z <= p) {
        var z = s - p;
        if ((v > 7e3 || T > 24576) && (z > 423 || !l)) {
          u = yo(e, c, 0, E, M, g, h, T, R, p - R, u), T = v = h = 0, R = p;
          for (var L = 0; L < 286; ++L)
            M[L] = 0;
          for (var L = 0; L < 30; ++L)
            g[L] = 0;
        }
        var q = 2, de = 0, Un = y, X = F - B & 32767;
        if (z > 2 && Ue == b(p - X))
          for (var ht = Math.min(d, z) - 1, He = Math.min(32767, p), Y = Math.min(258, z); X <= He && --Un && F != B; ) {
            if (e[p + q] == e[p + q - X]) {
              for (var O = 0; O < Y && e[p + O] == e[p + O - X]; ++O)
                ;
              if (O > q) {
                if (q = O, de = X, O > ht)
                  break;
                for (var Fe = Math.min(X, O - 2), to = 0, L = 0; L < Fe; ++L) {
                  var Hn = p - X + L & 32767, js = _[Hn], no = Hn - js & 32767;
                  no > to && (to = no, B = Hn);
                }
              }
            }
            F = B, B = _[F], X += F - B & 32767;
          }
        if (de) {
          E[T++] = 268435456 | ir[q] << 18 | mo[de];
          var ro = ir[q] & 31, oo = mo[de] & 31;
          h += Ur[ro] + Hr[oo], ++M[257 + ro], ++g[oo], Z = p + q, ++v;
        } else
          E[T++] = e[p], ++M[e[p]];
      }
    }
    for (p = Math.max(p, Z); p < s; ++p)
      E[T++] = e[p], ++M[e[p]];
    u = yo(e, c, l, E, M, g, h, T, R, p - R, u), l || (i.r = u & 7 | c[u / 8 | 0] << 3, u -= 7, i.h = k, i.p = _, i.i = p, i.w = Z);
  } else {
    for (var p = i.w || 0; p < s + l; p += 65535) {
      var Fn = p + 65535;
      Fn >= s && (c[u / 8 | 0] = l, Fn = s), u = ki(c, u + 1, e.subarray(p, Fn));
    }
    i.i = s;
  }
  return Ii(a, 0, r + Ai(u) + o);
}, Za = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
    for (var n = t, r = 9; --r; )
      n = (n & 1 && -306674912) ^ n >>> 1;
    e[t] = n;
  }
  return e;
})(), ec = function() {
  var e = -1;
  return {
    p: function(t) {
      for (var n = e, r = 0; r < t.length; ++r)
        n = Za[n & 255 ^ t[r]] ^ n >>> 8;
      e = n;
    },
    d: function() {
      return ~e;
    }
  };
}, tc = function(e, t, n, r, o) {
  if (!o && (o = { l: 1 }, t.dictionary)) {
    var i = t.dictionary.subarray(-32768), s = new U(i.length + e.length);
    s.set(i), s.set(e, i.length), e = s, o.w = i.length;
  }
  return Qa(e, t.level == null ? 6 : t.level, t.mem == null ? o.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + t.mem, n, r, o);
}, cr = function(e, t, n) {
  for (; n; ++t)
    e[t] = n, n >>>= 8;
}, nc = function(e, t) {
  var n = t.filename;
  if (e[0] = 31, e[1] = 139, e[2] = 8, e[8] = t.level < 2 ? 4 : t.level == 9 ? 2 : 0, e[9] = 3, t.mtime != 0 && cr(e, 4, Math.floor(new Date(t.mtime || Date.now()) / 1e3)), n) {
    e[3] = 8;
    for (var r = 0; r <= n.length; ++r)
      e[r + 10] = n.charCodeAt(r);
  }
}, rc = function(e) {
  return 10 + (e.filename ? e.filename.length + 1 : 0);
};
function oc(e, t) {
  t || (t = {});
  var n = ec(), r = e.length;
  n.p(e);
  var o = tc(e, t, rc(t), 8), i = o.length;
  return nc(o, t), cr(o, i - 8, n.d()), cr(o, i - 4, r), o;
}
var go = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), ic = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), sc = 0;
try {
  ic.decode(Ci, { stream: !0 }), sc = 1;
} catch {
}
function ac(e, t) {
  var n;
  if (go)
    return go.encode(e);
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
  return Ii(o, 0, i);
}
function on(e) {
  try {
    return oc(ac(e));
  } catch {
    return null;
  }
}
const cc = (() => {
  try {
    return typeof CompressionStream < "u" && typeof Response < "u";
  } catch {
    return !1;
  }
})();
async function uc(e) {
  if (!cc)
    return on(e);
  try {
    const t = new Response(e).body;
    if (!t) return on(e);
    const n = t.pipeThrough(
      new CompressionStream("gzip")
    ), r = await new Response(
      n
    ).arrayBuffer();
    return new Uint8Array(r);
  } catch {
    return on(e);
  }
}
const lc = "0.8.1", _o = 5e3, Mi = 50, Li = 5e5, vo = 256e3, re = "replay", Ri = 8e4, Oi = 32, fc = 2e7, dc = 5, pc = 1e3, mc = 6e4, hc = 500, xi = 63e3;
let Xt = 0;
function Di() {
  return xi - Xt;
}
function Fr(e, t) {
  return e instanceof Blob ? e.size : t.length;
}
async function Pi(e, t, n, r) {
  const o = r < Di();
  o && (Xt += r);
  try {
    return await fetch(e, {
      method: "POST",
      headers: t,
      body: n,
      keepalive: o,
      credentials: "omit"
    });
  } finally {
    o && (Xt -= r);
  }
}
let ze = 0, Xe = 0, me = [], Rt = 0, $n = null;
const yn = /* @__PURE__ */ new Map();
let Ye = null, We = null, ur = null;
const lr = /* @__PURE__ */ new Set();
function yc(e) {
  return lr.add(e), () => lr.delete(e);
}
let Ot = !1;
function gc() {
  try {
    return x().flushIntervalMs ?? _o;
  } catch {
    return _o;
  }
}
function Ni(e) {
  let t = yn.get(e);
  return t || (t = {
    batchKey: e,
    items: [],
    upsertMap: /* @__PURE__ */ new Map(),
    bytesEstimate: 0
  }, yn.set(e, t)), t;
}
function Ui(e, t) {
  return e ? {
    body: new Blob([
      e
    ]),
    encoding: "gzip"
  } : (D("compression_failures"), { body: t, encoding: "" });
}
async function Hi(e) {
  return Ui(await uc(e), e);
}
function _c(e) {
  return Ui(on(e), e);
}
const vc = 64e3;
function fr(e, t, n) {
  if (e === re)
    return {
      bytes: n ?? mn(
        t,
        vc
      ),
      oversized: !1
    };
  const r = mn(
    t,
    vo + 1
  );
  return {
    bytes: r,
    oversized: r > vo
  };
}
let dr = null;
function wc(e) {
  dr = e;
}
function xn(e) {
  D("transport_drops"), e === re && dr && dr();
}
const Sc = "/v1/rum/ingest";
function sn(e) {
  var r, o;
  const t = ((o = (r = e[0]) == null ? void 0 : r.items[0]) == null ? void 0 : o.session_id) ?? "", n = [];
  n.push(
    JSON.stringify({
      session_id: t,
      sdk_version: lc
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
function Ec(e, t, n) {
  const r = [
    ...n.filter(
      (i) => i.type !== re
    ),
    ...n.filter(
      (i) => i.type === re
    )
  ], o = { room: Di() };
  for (const i of r)
    pr(e, t, i, o);
}
function pr(e, t, n, r) {
  const o = sn([n]);
  if (o.length < r.room && Tc(e, o)) {
    r.room -= o.length;
    return;
  }
  const { body: i, encoding: s } = _c(o), a = { ...t };
  s ? a["Content-Encoding"] = s : delete a["Content-Encoding"];
  const c = Fr(i, o);
  if (c < r.room) {
    r.room -= c, Xt += c, fetch(e, {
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
        fetch(e, {
          method: "POST",
          headers: a,
          body: i,
          credentials: "omit"
        })
      )
    ).catch(() => {
      D("exit_send_failures");
    }).finally(() => {
      Xt -= c;
    });
    return;
  }
  if (n.items.length > 1) {
    const l = Math.ceil(
      n.items.length / 2
    );
    pr(
      e,
      t,
      {
        type: n.type,
        items: n.items.slice(0, l)
      },
      r
    ), pr(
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
  fetch(e, {
    method: "POST",
    headers: a,
    body: i,
    credentials: "omit"
  }).catch(() => {
    D("exit_send_failures");
  });
}
function Tc(e, t) {
  if (typeof navigator > "u" || !navigator.sendBeacon)
    return !1;
  const n = e + `?api_key=${encodeURIComponent(
    x().apiKey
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
function jn(e, t, n, r) {
  const o = n.length;
  if (Rt + o > fc) {
    D("retry_drops"), r && xn(r);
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
  }), Rt += o, Fi();
}
function Fi() {
  if ($n || me.length === 0)
    return;
  const e = me[0], t = Math.min(
    pc * Math.pow(2, e.attempts),
    mc
  );
  $n = setTimeout(() => {
    $n = null, Bi();
  }, t);
}
async function Bi() {
  for (; me.length > 0 && ze < Ri && Xe < Oi; ) {
    const e = me.shift();
    if (Rt -= e.bytes, e.attempts++, e.attempts > dc) {
      D("retry_drops"), e.batchKey && xn(e.batchKey);
      continue;
    }
    const t = e.bytes;
    ze += t, Xe++;
    try {
      const { body: n, encoding: r } = await Hi(e.body), o = { ...e.headers };
      o["Content-Type"] = "application/json", r ? o["Content-Encoding"] = r : delete o["Content-Encoding"];
      const i = await Pi(
        e.url,
        o,
        n,
        Fr(n, e.body)
      );
      if (Vi(i), i.status === 429 || i.status >= 500) {
        me.unshift(e), Rt += e.bytes;
        break;
      }
    } catch {
      me.unshift(e), Rt += e.bytes;
      break;
    } finally {
      ze -= t, Xe--;
    }
  }
  me.length > 0 && Fi();
}
function bc() {
  Ye && (clearTimeout(Ye), Ye = null), We && (clearTimeout(We), We = null);
}
function Br() {
  const e = gc();
  Ye && clearTimeout(Ye), Ye = setTimeout(
    () => ue(),
    e
  ), We || (We = setTimeout(
    () => {
      We = null, ue();
    },
    e + hc
  ));
}
function qr(e, t, n) {
  const { bytes: r, oversized: o } = fr(
    e,
    t,
    n
  );
  if (o) {
    console.warn(
      `[@oodle-ai/rum] Dropping oversized ${e} payload (${r} bytes)`
    ), xn(e);
    return;
  }
  const i = Ni(e);
  if (i.items.push(t), i.bytesEstimate += r, !Ot && (i.items.length >= Mi || i.bytesEstimate >= Li)) {
    ue();
    return;
  }
  Br();
}
function Ac(e, t, n, r) {
  const { bytes: o, oversized: i } = fr(
    e,
    n
  );
  if (i) {
    xn(e);
    return;
  }
  const s = Ni(e), a = s.upsertMap.get(t);
  if (a !== void 0) {
    const c = fr(
      e,
      s.items[a]
    ).bytes;
    s.items[a] = r ? r(s.items[a], n) : n, s.bytesEstimate += o - c;
  } else {
    const c = s.items.length;
    s.items.push(n), s.upsertMap.set(t, c), s.bytesEstimate += o;
  }
  if (!Ot && (s.items.length >= Mi || s.bytesEstimate >= Li)) {
    ue();
    return;
  }
  Br();
}
function qi(e) {
  ur = e;
}
const wo = ["events", "replay"];
function ue(e = !1) {
  const t = x();
  if (e && ur && !Ot) {
    Ot = !0;
    try {
      ur();
    } catch {
    } finally {
      Ot = !1;
    }
  }
  if (!e && t.shouldSendData && !t.shouldSendData()) {
    Br();
    return;
  }
  bc();
  const n = qa(), r = [], o = Array.from(
    yn.keys()
  ).sort((u, f) => {
    const d = wo.indexOf(u), y = wo.indexOf(f), m = d >= 0 ? d : 999, _ = y >= 0 ? y : 999;
    return m - _;
  });
  let i = 0;
  for (const u of o) {
    const f = yn.get(u);
    if (!f || f.items.length === 0) continue;
    u === re && (i = f.bytesEstimate);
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
  const s = `${t.endpoint}${Sc}`, a = {
    "X-OODLE-INSTANCE": t.instanceId,
    "X-API-KEY": t.apiKey,
    "Content-Type": "application/json"
  };
  if (e) {
    Ec(s, a, r);
    return;
  }
  const c = r.filter(
    (u) => u.type === re
  ), l = r.filter(
    (u) => u.type !== re
  );
  if (c.length > 0 && l.length > 0 && i >= xi) {
    zn(s, a, sn(l)), zn(
      s,
      a,
      sn(c),
      re
    );
    return;
  }
  zn(
    s,
    a,
    sn(r),
    c.length > 0 ? re : void 0
  );
}
async function zn(e, t, n, r) {
  const o = n.length;
  if (ze >= Ri || Xe >= Oi) {
    jn(e, t, n, r);
    return;
  }
  ze += o, Xe++;
  try {
    const { body: i, encoding: s } = await Hi(n), a = { ...t };
    s && (a["Content-Encoding"] = s);
    const c = await Pi(
      e,
      a,
      i,
      Fr(i, n)
    );
    Vi(c), (c.status === 429 || c.status >= 500) && jn(e, t, n, r);
  } catch {
    D("send_failures"), jn(e, t, n, r);
  } finally {
    ze -= o, Xe--, Bi();
  }
}
const mr = /* @__PURE__ */ new Map();
function Vi(e) {
  const t = e.headers.get(
    "X-Oodle-Rate-Limits"
  );
  if (!t) return;
  const n = Date.now();
  for (const r of t.split(",")) {
    const [o, i] = r.trim().split(":");
    o && i && mr.set(
      o,
      n + parseInt(i, 10) * 1e3
    );
  }
}
function Dn(e) {
  const t = mr.get(e);
  return t ? Date.now() >= t ? (mr.delete(e), !1) : !0 : !1;
}
let xt = null, Dt = null, Pt = null, hr = null;
function Ic(e) {
  hr = e;
}
const $i = typeof self < "u" && "onpagehide" in self ? "pagehide" : "beforeunload";
function So() {
  typeof document > "u" || (xt = () => {
    document.visibilityState === "hidden" && ue(!0);
  }, Dt = () => {
    for (const e of lr)
      try {
        e();
      } catch {
      }
    ue(!0);
  }, Pt = (e) => {
    e.persisted && hr && hr();
  }, document.addEventListener(
    "visibilitychange",
    xt
  ), window.addEventListener(
    $i,
    Dt
  ), window.addEventListener(
    "pageshow",
    Pt
  ));
}
function kc() {
  xt && (document.removeEventListener(
    "visibilitychange",
    xt
  ), xt = null), Dt && (window.removeEventListener(
    $i,
    Dt
  ), Dt = null), Pt && (window.removeEventListener(
    "pageshow",
    Pt
  ), Pt = null);
}
const gn = /* @__PURE__ */ new Map();
function Cc(e, t) {
  gn.set(e, t);
}
function Mc() {
  return gn.size === 0 ? {} : Object.fromEntries(gn);
}
function Lc() {
  gn.clear();
}
const Rc = 100, Oc = 1e4, Me = /* @__PURE__ */ new Set();
let ji = 0, Ke = null;
function Vr(e) {
  for (const t of Me)
    try {
      t(e);
    } catch {
    }
}
const xc = { kind: "dom" }, Dc = () => Vr(xc);
function zi() {
  Ke || typeof MutationObserver > "u" || typeof document > "u" || !document.documentElement || (Ke = new MutationObserver(Dc), Ke.observe(document.documentElement, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    characterData: !0
  }));
}
function yr() {
  Me.size > 0 || !Ke || (Ke.disconnect(), Ke = null);
}
function Xi() {
  const e = ji++;
  return Vr({ kind: "start", index: e }), e;
}
function Yi(e) {
  Vr({ kind: "end", index: e });
}
function Pc(e) {
  const t = (n) => {
    n.kind !== "end" && e();
  };
  return Me.add(t), zi(), () => {
    Me.delete(t), yr();
  };
}
function Wi(e, t, n = Oc) {
  let r = null;
  const o = ji;
  let i = 0, s = null, a = null, c = !1;
  const l = (d) => {
    c || (c = !0, s && clearTimeout(s), a && clearTimeout(a), Me.delete(f), yr(), t(d));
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
    }, Rc);
  };
  function f(d) {
    if (d.kind !== "dom") {
      if (d.index < o) return;
      i = Math.max(0, i + (d.kind === "start" ? 1 : -1));
    }
    r = Date.now(), u();
  }
  return Me.add(f), zi(), u(), Number.isFinite(n) && (a = setTimeout(() => {
    l({
      endMs: r,
      hadActivity: r !== null,
      timedOut: !0
    });
  }, n)), () => {
    c = !0, s && clearTimeout(s), a && clearTimeout(a), Me.delete(f), yr();
  };
}
var he, Nt, Ki, _n, Ji = -1, en = function(e) {
  addEventListener("pageshow", (function(t) {
    t.persisted && (Ji = t.timeStamp, e(t));
  }), !0);
}, $r = function() {
  var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (e && e.responseStart > 0 && e.responseStart < performance.now()) return e;
}, Pn = function() {
  var e = $r();
  return e && e.activationStart || 0;
}, Se = function(e, t) {
  var n = $r(), r = "navigate";
  return Ji >= 0 ? r = "back-forward-cache" : n && (document.prerendering || Pn() > 0 ? r = "prerender" : document.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))), { name: e, value: t === void 0 ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(8999999999999 * Math.random()) + 1e12), navigationType: r };
}, jr = function(e, t, n) {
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
    t.value >= 0 && (s || r) && ((i = t.value - (o || 0)) || o === void 0) && (o = t.value, t.delta = i, t.rating = (function(a, c) {
      return a > c[1] ? "poor" : a > c[0] ? "needs-improvement" : "good";
    })(t.value, n), e(t));
  };
}, Gi = function(e) {
  requestAnimationFrame((function() {
    return requestAnimationFrame((function() {
      return e();
    }));
  }));
}, zr = function(e) {
  document.addEventListener("visibilitychange", (function() {
    document.visibilityState === "hidden" && e();
  }));
}, Xr = function(e) {
  var t = !1;
  return function() {
    t || (e(), t = !0);
  };
}, $e = -1, Eo = function() {
  return document.visibilityState !== "hidden" || document.prerendering ? 1 / 0 : 0;
}, vn = function(e) {
  document.visibilityState === "hidden" && $e > -1 && ($e = e.type === "visibilitychange" ? e.timeStamp : 0, Nc());
}, To = function() {
  addEventListener("visibilitychange", vn, !0), addEventListener("prerenderingchange", vn, !0);
}, Nc = function() {
  removeEventListener("visibilitychange", vn, !0), removeEventListener("prerenderingchange", vn, !0);
}, Yr = function() {
  return $e < 0 && ($e = Eo(), To(), en((function() {
    setTimeout((function() {
      $e = Eo(), To();
    }), 0);
  }))), { get firstHiddenTime() {
    return $e;
  } };
}, Nn = function(e) {
  document.prerendering ? addEventListener("prerenderingchange", (function() {
    return e();
  }), !0) : e();
}, bo = [1800, 3e3], Uc = function(e, t) {
  t = t || {}, Nn((function() {
    var n, r = Yr(), o = Se("FCP"), i = jr("paint", (function(s) {
      s.forEach((function(a) {
        a.name === "first-contentful-paint" && (i.disconnect(), a.startTime < r.firstHiddenTime && (o.value = Math.max(a.startTime - Pn(), 0), o.entries.push(a), n(!0)));
      }));
    }));
    i && (n = Ee(e, o, bo, t.reportAllChanges), en((function(s) {
      o = Se("FCP"), n = Ee(e, o, bo, t.reportAllChanges), Gi((function() {
        o.value = performance.now() - s.timeStamp, n(!0);
      }));
    })));
  }));
}, Hc = function(e) {
  var t = self.requestIdleCallback || self.setTimeout, n = -1;
  return e = Xr(e), document.visibilityState === "hidden" ? e() : (n = t(e), zr(e)), n;
}, Ao = [2500, 4e3], Xn = {}, Fc = function(e, t) {
  t = t || {}, Nn((function() {
    var n, r = Yr(), o = Se("LCP"), i = function(c) {
      t.reportAllChanges || (c = c.slice(-1)), c.forEach((function(l) {
        l.startTime < r.firstHiddenTime && (o.value = Math.max(l.startTime - Pn(), 0), o.entries = [l], n());
      }));
    }, s = jr("largest-contentful-paint", i);
    if (s) {
      n = Ee(e, o, Ao, t.reportAllChanges);
      var a = Xr((function() {
        Xn[o.id] || (i(s.takeRecords()), s.disconnect(), Xn[o.id] = !0, n(!0));
      }));
      ["keydown", "click"].forEach((function(c) {
        addEventListener(c, (function() {
          return Hc(a);
        }), { once: !0, capture: !0 });
      })), zr(a), en((function(c) {
        o = Se("LCP"), n = Ee(e, o, Ao, t.reportAllChanges), Gi((function() {
          o.value = performance.now() - c.timeStamp, Xn[o.id] = !0, n(!0);
        }));
      }));
    }
  }));
}, Io = [800, 1800], Bc = function e(t) {
  document.prerendering ? Nn((function() {
    return e(t);
  })) : document.readyState !== "complete" ? addEventListener("load", (function() {
    return e(t);
  }), !0) : setTimeout(t, 0);
}, qc = function(e, t) {
  t = t || {};
  var n = Se("TTFB"), r = Ee(e, n, Io, t.reportAllChanges);
  Bc((function() {
    var o = $r();
    o && (n.value = Math.max(o.responseStart - Pn(), 0), n.entries = [o], r(!0), en((function() {
      n = Se("TTFB", 0), (r = Ee(e, n, Io, t.reportAllChanges))(!0);
    })));
  }));
}, Et = { passive: !0, capture: !0 }, Vc = /* @__PURE__ */ new Date(), ko = function(e, t) {
  he || (he = t, Nt = e, Ki = /* @__PURE__ */ new Date(), Zi(removeEventListener), Qi());
}, Qi = function() {
  if (Nt >= 0 && Nt < Ki - Vc) {
    var e = { entryType: "first-input", name: he.type, target: he.target, cancelable: he.cancelable, startTime: he.timeStamp, processingStart: he.timeStamp + Nt };
    _n.forEach((function(t) {
      t(e);
    })), _n = [];
  }
}, $c = function(e) {
  if (e.cancelable) {
    var t = (e.timeStamp > 1e12 ? /* @__PURE__ */ new Date() : performance.now()) - e.timeStamp;
    e.type == "pointerdown" ? (function(n, r) {
      var o = function() {
        ko(n, r), s();
      }, i = function() {
        s();
      }, s = function() {
        removeEventListener("pointerup", o, Et), removeEventListener("pointercancel", i, Et);
      };
      addEventListener("pointerup", o, Et), addEventListener("pointercancel", i, Et);
    })(t, e) : ko(t, e);
  }
}, Zi = function(e) {
  ["mousedown", "keydown", "touchstart", "pointerdown"].forEach((function(t) {
    return e(t, $c, Et);
  }));
}, Co = [100, 300], jc = function(e, t) {
  t = t || {}, Nn((function() {
    var n, r = Yr(), o = Se("FID"), i = function(c) {
      c.startTime < r.firstHiddenTime && (o.value = c.processingStart - c.startTime, o.entries.push(c), n(!0));
    }, s = function(c) {
      c.forEach(i);
    }, a = jr("first-input", s);
    n = Ee(e, o, Co, t.reportAllChanges), a && (zr(Xr((function() {
      s(a.takeRecords()), a.disconnect();
    }))), en((function() {
      var c;
      o = Se("FID"), n = Ee(e, o, Co, t.reportAllChanges), _n = [], Nt = -1, he = null, Zi(addEventListener), c = i, _n.push(c), Qi();
    })));
  }));
};
const zc = 3e3;
let Yt = null, es = (e) => e.href, w = null, se = null, wn = [];
function Sn() {
  return typeof performance < "u" ? performance.now() : 0;
}
function Xc() {
  return typeof performance < "u" && performance.timeOrigin ? performance.timeOrigin : Date.now();
}
function Ut(e) {
  const t = e.hash ?? "", n = t.startsWith("#/") ? t.split("?")[0] : "";
  return e.pathname + n;
}
function ts(e, t, n) {
  return {
    id: Ne(),
    sessionId: fe(),
    loadingType: e,
    startEpoch: t,
    startPerf: n,
    url: es(window.location),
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
    cancelIdle: null,
    // A view can start in a hidden tab, as a page opened in the background.
    hiddenSince: typeof document < "u" && document.visibilityState === "hidden" ? t : void 0
  };
}
function Yc(e) {
  const t = Array.from(e.interactions.values()).sort((r, o) => o - r);
  if (t.length === 0) return 0;
  const n = Math.min(t.length - 1, Math.floor(t.length / 50));
  return t[n];
}
function Wc(e) {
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
    inp_ms: Yc(e),
    cls: Math.round(e.cls.value * 1e4) / 1e4,
    dns_ms: n.dns_ms ?? 0,
    connect_ms: n.connect_ms ?? 0,
    tls_ms: n.tls_ms ?? 0,
    download_ms: n.download_ms ?? 0,
    dom_interactive_ms: n.dom_interactive_ms ?? 0,
    dom_complete_ms: n.dom_complete_ms ?? 0
  };
}
function Kc(e, t) {
  const n = e.hiddenSince, r = n !== void 0 && n < t ? n : t;
  return Math.max(e.startEpoch, r);
}
function mt(e) {
  if (!Yt || !e.sessionId || e.closed) return;
  const t = mi(e.sessionId);
  t !== null && (e.endEpoch = Math.min(e.endEpoch ?? 1 / 0, Kc(e, t)), e.active = !1, e.closed = !0, e.cancelIdle && (e.cancelIdle(), e.cancelIdle = null), w === e && (w = null)), e.seq++, Yt(Wc(e), e.sessionId);
}
function gr() {
  se && (clearTimeout(se), se = null), w && mt(w);
}
function Wt() {
  se || !w || (se = setTimeout(() => {
    se = null, w && mt(w);
  }, zc));
}
const Jc = 5 * 6e4, Ht = /* @__PURE__ */ new Map();
function Gc(e) {
  const t = Date.now();
  for (const [n, r] of Ht) r.until <= t && Ht.delete(n);
  Ht.set(e.id, { v: e, until: t + Jc });
}
function En() {
  const e = w;
  e && (Gc(e), e.cancelIdle && e.cancelIdle(), se && (clearTimeout(se), se = null), e.active = !1, e.endEpoch = Date.now(), mt(e), w = null);
}
function ns(e) {
  typeof document < "u" && document.visibilityState === "hidden" && (e.hiddenAt = e.startEpoch), e.cancelIdle = Wi(
    e.startEpoch,
    (t) => {
      if (e.cancelIdle = null, w !== e) return;
      let n = t.endMs !== null && t.hadActivity ? t.endMs - e.startEpoch : 0;
      e.loadingType === "initial_load" && (n = Math.max(n, e.vitals.load_event_ms ?? 0)), !(e.hiddenAt !== void 0 && e.startEpoch + n > e.hiddenAt) && (e.loadingTimeMs = Math.max(0, n), gr());
    },
    1 / 0
  );
}
function Tn(e, t, n) {
  En();
  const r = ts(e, t, n);
  r.sessionId && (w = r, mt(r), ns(r));
}
function rs() {
  return (w == null ? void 0 : w.id) ?? "";
}
function Qc() {
  return (w == null ? void 0 : w.urlPath) ?? "";
}
function Zc(e) {
  const t = typeof e.view_id == "string" ? e.view_id : "";
  let n = w, r = !1;
  if (t && (n == null ? void 0 : n.id) !== t) {
    const o = Ht.get(t);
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
    r ? mt(n) : Wt();
  }
}
function eu(e) {
  var r, o;
  const t = (o = (r = performance.getEntriesByType) == null ? void 0 : r.call(performance, "navigation")) == null ? void 0 : o[0];
  if (!t || t.loadEventEnd <= 0) return !1;
  const n = Math.round;
  return e.vitals.load_event_ms = n(t.loadEventEnd - t.startTime), e.vitals.dns_ms = n(t.domainLookupEnd - t.domainLookupStart), e.vitals.connect_ms = n(t.connectEnd - t.connectStart), e.vitals.tls_ms = n(
    t.secureConnectionStart > 0 ? t.connectEnd - t.secureConnectionStart : 0
  ), e.vitals.download_ms = n(t.responseEnd - t.responseStart), e.vitals.dom_interactive_ms = n(t.domInteractive - t.startTime), e.vitals.dom_complete_ms = n(t.domComplete - t.startTime), !0;
}
function Yn(e, t, n = {}) {
  if (!(typeof PerformanceObserver > "u"))
    try {
      const r = new PerformanceObserver((o) => t(o.getEntries()));
      r.observe({ type: e, buffered: !0, ...n }), wn.push(() => r.disconnect());
    } catch {
    }
}
function tu(e, t, n) {
  const r = e.cls;
  r.windowValue > 0 && n - r.last < 1e3 && n - r.windowStart < 5e3 ? r.windowValue += t : (r.windowValue = t, r.windowStart = n), r.last = n, r.windowValue > r.value && (r.value = r.windowValue);
}
function nu() {
  Yn("layout-shift", (t) => {
    const n = w;
    if (!n) return;
    let r = !1;
    for (const o of t)
      o.hadRecentInput || o.startTime < n.startPerf || (tu(n, o.value, o.startTime), r = !0);
    r && Wt();
  });
  const e = (t) => {
    const n = w;
    if (!n) return;
    let r = !1;
    for (const o of t) {
      if (!o.interactionId || o.startTime < n.startPerf) continue;
      const i = n.interactions.get(o.interactionId) ?? 0;
      o.duration > i && (n.interactions.set(o.interactionId, o.duration), r = !0);
    }
    r && Wt();
  };
  Yn("event", e, { durationThreshold: 40 }), Yn("first-input", e);
}
function ru(e) {
  const t = (o, i) => {
    w !== e && !e.active || (e.vitals[o] = Math.round(i * 100) / 100, w === e && Wt());
  };
  try {
    Fc((o) => t("lcp", o.value)), Uc((o) => t("fcp", o.value)), qc((o) => t("ttfb", o.value)), jc((o) => t("fid", o.value));
  } catch {
  }
  let n = 0;
  const r = () => {
    eu(e) ? w === e && Wt() : ++n < 50 && setTimeout(r, 200);
  };
  document.readyState === "complete" ? setTimeout(r, 0) : window.addEventListener("load", () => setTimeout(r, 0), { once: !0 });
}
let Je = "", an = !1;
function qe() {
  const e = Ut(window.location);
  e !== Je && (Je = e, Tn("route_change", Date.now(), Sn()));
}
function ou(e, t) {
  if (typeof window > "u") return;
  os(), an = !1, Yt = e, es = t, Je = Ut(window.location);
  const n = Xc(), r = ts("initial_load", n, 0);
  r.sessionId && (w = r, mt(r), ns(r), ru(r)), nu();
  const o = history.pushState, i = history.replaceState;
  history.pushState = function(...u) {
    o.apply(this, u), qe();
  }, history.replaceState = function(...u) {
    i.apply(this, u), qe();
  }, window.addEventListener("popstate", qe), window.addEventListener("hashchange", qe);
  const s = () => {
    const u = w;
    if (document.visibilityState === "hidden") {
      if (u) {
        const f = Date.now();
        u.hiddenAt === void 0 && (u.hiddenAt = f), u.hiddenSince === void 0 && (u.hiddenSince = f);
      }
      gr();
      return;
    }
    !u || u.hiddenSince === void 0 || (mi(u.sessionId) !== null && gr(), u.hiddenSince = void 0);
  };
  document.addEventListener("visibilitychange", s);
  const a = () => {
    En(), an = !0;
  };
  window.addEventListener("pagehide", a);
  const c = (u) => {
    u.persisted && (an = !1, Je = Ut(window.location), Tn("bf_cache", Date.now(), Sn()));
  };
  window.addEventListener("pageshow", c);
  const l = Ta((u) => {
    w && w.sessionId === u && En(), Je = Ut(window.location), Tn("route_change", Date.now(), Sn());
  });
  wn.push(() => {
    history.pushState = o, history.replaceState = i, window.removeEventListener("popstate", qe), window.removeEventListener("hashchange", qe), document.removeEventListener("visibilitychange", s), window.removeEventListener("pagehide", a), window.removeEventListener("pageshow", c), l();
  });
}
function iu() {
  w || an || !Yt || typeof window > "u" || (Je = Ut(window.location), Tn("route_change", Date.now(), Sn()));
}
function os() {
  En(), Ht.clear();
  for (const e of wn) e();
  wn = [], Yt = null, w = null;
}
const su = 3, au = 1e3;
let bn = null, J = null;
const ae = [], Wr = [];
let cn = null;
function cu() {
  for (let e = ae.length - 1; e >= 0; e--)
    if (!ae[e].done) return ae[e].id;
  return "";
}
function uu(e) {
  for (const t of ae)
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
function is(e) {
  return e.deadCandidate && !e.selected && !e.hadActivity && !e.userInput;
}
function lu(e, t, n = !1) {
  const r = [];
  return t && r.push("rage_click"), (t ? n : is(e)) && r.push("dead_click"), e.errorCount > 0 && r.push("error_click"), r;
}
function Mo(e, t, n = 1, r = !1) {
  if (!bn) return;
  const o = lu(e, t, r), i = t ? "rage_click" : o.includes("dead_click") ? "dead_click" : o.includes("error_click") ? "error_click" : "click", s = {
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
  bn(s);
}
function An() {
  const e = J;
  if (J = null, !e) return;
  e.timer && clearTimeout(e.timer);
  const t = () => e.clicks.every((o) => o.done), n = () => {
    const o = e.clicks.some((i) => i.userInput || i.selected);
    if (e.clicks.length >= su && !o) {
      const i = e.clicks[0], s = e.clicks.some(is);
      for (const a of e.clicks.slice(1))
        i.errorCount += a.errorCount, i.resourceCount += a.resourceCount, i.longTaskCount += a.longTaskCount, i.hadActivity = i.hadActivity || a.hadActivity;
      Mo(i, !0, e.clicks.length, s);
    } else
      for (const i of e.clicks) Mo(i, !1);
    for (const i of e.clicks) {
      const s = ae.indexOf(i);
      s >= 0 && ae.splice(s, 1);
    }
  };
  if (t()) {
    n();
    return;
  }
  const r = { flush: n, poll: null };
  Ft.add(r), r.poll = setInterval(() => {
    t() && (clearInterval(r.poll), Ft.delete(r), n());
  }, 50), Wr.push(() => {
    clearInterval(r.poll), Ft.delete(r);
  });
}
const Ft = /* @__PURE__ */ new Set();
function fu() {
  const e = Date.now();
  for (const t of ae)
    t.done || (t.hadActivity = !0, t.userInput = Kr >= t.startMs, t.loadingTimeMs = Math.max(0, e - t.startMs), t.done = !0);
  J && An();
  for (const t of [...Ft])
    t.poll && clearInterval(t.poll), Ft.delete(t), t.flush();
}
function du(e) {
  if (e.tagName === "LABEL") {
    const t = e.getAttribute("for"), n = t ? document.getElementById(t) : null;
    if (n) return n;
  }
  return e;
}
function pu() {
  var e;
  try {
    const t = (e = window.getSelection) == null ? void 0 : e.call(window);
    return !!t && !t.isCollapsed && t.toString().length > 0;
  } catch {
    return !1;
  }
}
const mu = (
  // Text fields take the caret without changing the page; checkboxes,
  // radios and buttons must change something, so they stay candidates.
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]),textarea,select,[contenteditable],[contenteditable] *,canvas,a[href],a[href] *'
), hu = 10;
function Ae(e) {
  const t = e.split(`
`).map((n) => n.trim()).find(Boolean) ?? "";
  return t.length > 80 ? t.slice(0, 79) + "…" : t;
}
function _t(e, t) {
  return (e.getAttribute(t) ?? "").trim();
}
function yu(e) {
  const t = e.tagName === "INPUT" || e.tagName === "SELECT" || e.tagName === "TEXTAREA" ? e.labels : null;
  if (t && t.length > 0) {
    const i = t[0];
    if (!tr(i)) return Ae(Bt(i));
  }
  if (e.tagName === "INPUT") {
    const i = _t(e, "type");
    if (i === "button" || i === "submit" || i === "reset")
      return Ae(e.value ?? "");
  }
  const n = _t(e, "role");
  if (["BUTTON", "LABEL", "A"].includes(e.tagName) || n === "button" || n === "link") {
    const i = Ae(Bt(e));
    if (i) return i;
  }
  const r = _t(e, "aria-label");
  if (r) return Ae(r);
  const o = _t(e, "aria-labelledby");
  if (o) {
    const i = o.split(/\s+/).map((s) => document.getElementById(s)).filter((s) => !!s && !tr(s)).map((s) => Bt(s)).join(" ");
    if (i.trim()) return Ae(i);
  }
  for (const i of ["alt", "title", "placeholder"]) {
    const s = _t(e, i);
    if (s) return Ae(s);
  }
  return "";
}
function gu(e) {
  for (const t of [yu, (n) => Ae(Bt(n))]) {
    let n = e;
    for (let r = 0; n && r <= hu && n.tagName !== "BODY" && n.tagName !== "HTML"; r++) {
      const o = t(n);
      if (o) return { el: n, name: o };
      n = n.parentElement;
    }
  }
  return null;
}
const _u = ai + ",[contenteditable],input,textarea,select,script,style,template,noscript,[hidden]", vu = /* @__PURE__ */ new Set([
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
function Bt(e, t = 200) {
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
          c = a.matches(_u);
        } catch {
          c = !0;
        }
        if (c) {
          o();
          continue;
        }
        const l = vu.has(a.tagName);
        if (l && o(), !i(a)) return !1;
        l && o();
      }
    }
    return !0;
  };
  return i(e), o(), n.slice(0, t);
}
let Kr = 0, In = !1, un = null, ln = null;
function kn() {
  un && un(), un = null, ln && clearTimeout(ln), ln = null;
}
function Lo() {
  kn(), In = !1, un = Pc(() => {
    In = !0;
  }), ln = setTimeout(kn, 1e3);
}
let vt = null;
function wu(e) {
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
  const r = In;
  In = !1, kn();
  const o = Au(t), i = Eu(t), s = i === null && tr(t), a = i === null && !s ? gu(t) : null, c = (a == null ? void 0 : a.el) ?? t, l = c.tagName.toLowerCase(), u = i ?? (a ? Bt(c).slice(0, 200) : ""), f = i !== null ? `${l}[${i}]` : a ? `${l}[${a.name}]` : bu(t, l), d = {
    id: Ne(),
    startMs: Date.now(),
    viewId: rs(),
    viewPath: Qc(),
    target: f,
    selector: o,
    text: u,
    x: e.clientX,
    y: e.clientY,
    deadCandidate: !Tu(du(t), mu),
    selected: pu(),
    errorCount: 0,
    resourceCount: 0,
    longTaskCount: 0,
    loadingTimeMs: 0,
    hadActivity: !1,
    userInput: !1,
    done: !1
  };
  ae.push(d), Wr.push(
    Wi(d.startMs, (m) => {
      d.hadActivity = m.hadActivity || r, d.userInput = Kr >= d.startMs, d.loadingTimeMs = m.endMs !== null && !m.timedOut ? Math.max(0, m.endMs - d.startMs) : 0, d.done = !0;
    })
  ), J && J.selector === o ? J.clicks.push(d) : (An(), J = { selector: o, clicks: [d], timer: null });
  const y = J;
  y.timer && clearTimeout(y.timer), y.timer = setTimeout(() => {
    J === y && An();
  }, au);
}
function Su(e) {
  if (typeof document > "u") return;
  ss(), bn = e;
  const t = (o) => wu(o), n = () => {
    Kr = Date.now();
  }, r = yc(fu);
  document.addEventListener("pointerdown", Lo, { capture: !0, passive: !0 }), document.addEventListener("click", t, { capture: !0, passive: !0 }), document.addEventListener("input", n, { capture: !0, passive: !0 }), document.addEventListener("scroll", n, { capture: !0, passive: !0 }), cn = () => {
    r(), kn(), document.removeEventListener("pointerdown", Lo, {
      capture: !0
    }), document.removeEventListener("click", t, {
      capture: !0
    }), document.removeEventListener("input", n, { capture: !0 }), document.removeEventListener("scroll", n, { capture: !0 });
  };
}
function ss() {
  J && An();
  for (const e of Wr.splice(0)) e();
  ae.splice(0), cn && cn(), cn = null, bn = null;
}
const Ro = "data-oodle-action-name";
function Eu(e) {
  var t;
  try {
    const n = typeof e.closest == "function" ? e.closest(`[${Ro}]`) : null, r = (t = n == null ? void 0 : n.getAttribute(Ro)) == null ? void 0 : t.trim();
    return r ? r.slice(0, 200) : null;
  } catch {
    return null;
  }
}
function Tu(e, t) {
  try {
    return typeof e.closest == "function" && e.closest(t) !== null;
  } catch {
    return !1;
  }
}
function bu(e, t) {
  if (e.id) return `${t}#${e.id}`;
  const n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
function Au(e) {
  var r;
  if (e.id) return `#${e.id}`;
  const t = ((r = e.tagName) == null ? void 0 : r.toLowerCase()) ?? "", n = Array.from(e.classList ?? []).slice(0, 3).join(".");
  return n ? `${t}.${n}` : t;
}
const Ge = "[REDACTED]", Iu = /token|secret|auth|cookie|passw|api-?key|access-?key|session|csrf|xsrf|client-?ip|real-?ip|connecting-ip|(^|-)forwarded(-for)?$/, ku = /passw|secret|token(?!s|count|limit|usage|type)|apikey|accesskey|privatekey|authorization|credential|cardnumber|creditcard|cardnum|^pan$|cvv|cvc|securitycode|^ssn$|socialsecurity|^ip$|ipaddr|clientip|remoteaddr|remoteip|^ipv[46]$/;
function as(e, t, n) {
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
function cs(e) {
  return as(
    Iu,
    (t) => t.toLowerCase(),
    e
  );
}
function us(e) {
  return as(
    ku,
    (t) => t.toLowerCase().replace(/[-_.\s]/g, ""),
    e
  );
}
function Cu(e) {
  let t = 0, n = !1;
  for (let r = e.length - 1; r >= 0; r--) {
    let o = e.charCodeAt(r) - 48;
    n && (o *= 2, o > 9 && (o -= 9)), t += o, n = !n;
  }
  return t % 10 === 0;
}
const Mu = /\b\d(?:[ -]?\d){12,18}\b/g;
function Lu(e) {
  return e.replace(Mu, (t) => {
    const n = t.replace(/[ -]/g, "");
    return n.length >= 13 && n.length <= 19 && n[0] >= "2" && n[0] <= "6" && Cu(n) ? Ge : t;
  });
}
function _r(e, t, n) {
  if (n > 32 || e === null || typeof e != "object")
    return;
  let r = !1;
  if (Array.isArray(e)) {
    const i = e.map((s) => {
      const a = _r(s, t, n + 1);
      return a === void 0 ? s : (r = !0, a);
    });
    return r ? i : void 0;
  }
  const o = /* @__PURE__ */ Object.create(null);
  for (const [i, s] of Object.entries(e)) {
    if (t(i) && s !== null && s !== "") {
      o[i] = Ge, r = !0;
      continue;
    }
    const a = _r(s, t, n + 1);
    a === void 0 ? o[i] = s : (o[i] = a, r = !0);
  }
  return r ? o : void 0;
}
const Wn = /"((?:[^"\\]|\\.){1,200})"\s*:\s*/g, Ru = /^("(?:[^"\\]|\\.)*"|[^\s,}\]{["]+)/;
function Ou(e, t) {
  let n = "", r = 0;
  Wn.lastIndex = 0;
  let o;
  for (; (o = Wn.exec(e)) !== null; ) {
    if (!t(o[1])) continue;
    const i = o.index + o[0].length, s = e.slice(i);
    if (s[0] === "{" || s[0] === "[")
      return n + e.slice(r, i) + `"${Ge}"`;
    const a = Ru.exec(s);
    if (!a)
      return s[0] === '"' ? n + e.slice(r, i) + `"${Ge}"` : n + e.slice(r);
    a[1] === '""' || a[1] === "null" || (n += e.slice(r, i) + `"${Ge}"`, r = i + a[1].length, Wn.lastIndex = r);
  }
  return n + e.slice(r);
}
function xu(e) {
  return /^[\w.%+[\]-]+=[^&]*(&[\w.%+[\]-]+=[^&]*)*$/.test(e);
}
function Du(e, t) {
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
      const s = _r(o, t, 0);
      s !== void 0 && (r = JSON.stringify(s));
    } else
      r = Ou(e, t);
  } else if (xu(n))
    try {
      const o = new URLSearchParams(e);
      let i = !1;
      if (o.forEach((s, a) => {
        t(a) && s && (i = !0);
      }), i) {
        const s = new URLSearchParams();
        o.forEach((a, c) => {
          s.append(c, t(c) && a ? Ge : a);
        }), r = s.toString();
      }
    } catch {
    }
  return Lu(r);
}
const Pu = 50, Oo = 200, xo = /* @__PURE__ */ new Map();
function Nu(e) {
  let t = xo.get(e);
  return t || (t = {
    tokens: Oo,
    lastRefill: Date.now(),
    rate: Pu,
    burst: Oo
  }, xo.set(e, t)), t;
}
function Uu(e) {
  const t = Date.now(), n = (t - e.lastRefill) / 1e3;
  e.tokens = Math.min(
    e.burst,
    e.tokens + n * e.rate
  ), e.lastRefill = t;
}
function Hu(e) {
  const t = Nu(e);
  return Uu(t), t.tokens >= 1 ? (t.tokens--, !0) : !1;
}
let vr = null, wr = null;
function Sf(e, t) {
  vr = e, wr = t;
}
const Fu = "00000000000000000000000000000000";
function ls() {
  if (!vr || !wr) return null;
  try {
    const e = vr.getSpan(
      wr.active()
    );
    if (!e) return null;
    const t = e.spanContext();
    return !t.traceId || t.traceId === Fu ? null : {
      traceId: t.traceId,
      spanId: t.spanId
    };
  } catch {
    return null;
  }
}
const Do = 100, Bu = 10, Po = 5e3, qu = 3, Vu = 0;
function $u(e, t = () => Date.now()) {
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
    return r.size < Po && r.set(c, u), u;
  }
  function s(c) {
    const l = i(c), u = t();
    let f = n.get(l);
    if (!f) {
      if (n.size >= Po)
        return !0;
      f = {
        tokens: Do,
        lastRefillMs: u
      }, n.set(l, f);
    }
    const d = (u - f.lastRefillMs) / 1e3;
    return d > 0 && (f.tokens = Math.min(
      Do,
      f.tokens + d * Bu
    ), f.lastRefillMs = u), f.tokens < 1 ? !1 : (f.tokens -= 1, !0);
  }
  function a(c) {
    var m, _, k;
    if (c.type !== qu)
      return { event: c, dropped: 0 };
    const l = c.data;
    if (!l || l.source !== Vu || !l.attributes || l.attributes.length === 0)
      return { event: c, dropped: 0 };
    const u = l.attributes.length, f = l.attributes.filter(
      (C) => s(C.id)
    ), d = u - f.length;
    return d === 0 ? { event: c, dropped: 0 } : (l.attributes = f, {
      event: f.length > 0 || (((m = l.adds) == null ? void 0 : m.length) ?? 0) > 0 || (((_ = l.removes) == null ? void 0 : _.length) ?? 0) > 0 || (((k = l.texts) == null ? void 0 : k.length) ?? 0) > 0 ? c : null,
      dropped: d
    });
  }
  return { throttle: a, reset: o };
}
const No = 1, Kn = 2;
function ju(e) {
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
    if (r[a] !== Kn)
      for (i.push(a); i.length > 0; ) {
        const c = i[i.length - 1];
        if (r[c] === Kn) {
          i.pop();
          continue;
        }
        if (r[c] === No) {
          r[c] = Kn, o.push(e[c]), i.pop();
          continue;
        }
        r[c] = No;
        const l = s(c);
        for (let u = l.length - 1; u >= 0; u--)
          r[l[u]] === 0 && i.push(l[u]);
      }
  return o;
}
const zu = 100, Xu = 16, fs = [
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
let fn = !1, _e = [], Qe = null, Ze = null, Cn = !1, Jn = !1, Sr = null;
function Ef(e) {
  return (t, n) => {
    if (!fn) {
      e(t, n);
      return;
    }
    if (t.length === 0) return;
    const r = _e[_e.length - 1];
    if (r && r.cb === e && r.observer === n)
      for (const o of t) r.records.push(o);
    else
      _e.push({ cb: e, records: t, observer: n });
    Wu();
  };
}
function ct() {
  if (ps(), !Jn) {
    Jn = !0;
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
      Jn = !1;
    }
  }
}
function Yu() {
  ps(), _e = [];
}
function ds(e, t) {
  if (Sr = e ? t ?? null : null, e !== fn) {
    if (!e) {
      ct(), Ju(), fn = !1;
      return;
    }
    fn = !0, Ku();
  }
}
function Wu() {
  if (!(Qe !== null || Ze !== null)) {
    if (typeof requestIdleCallback == "function") {
      Qe = requestIdleCallback(
        () => {
          Qe = null, ct();
        },
        { timeout: zu }
      );
      return;
    }
    Ze = setTimeout(() => {
      Ze = null, ct();
    }, Xu);
  }
}
function ps() {
  Qe !== null && (typeof cancelIdleCallback == "function" && cancelIdleCallback(Qe), Qe = null), Ze !== null && (clearTimeout(Ze), Ze = null);
}
function ms(e) {
  if (_e.length !== 0) {
    if (Sr) {
      const n = (typeof e.composedPath == "function" ? e.composedPath() : [])[0] ?? e.target;
      try {
        if (n && Sr(n)) return;
      } catch {
      }
    }
    ct();
  }
}
const hs = {
  capture: !0,
  passive: !0
};
function Ku() {
  if (!Cn && !(typeof window > "u")) {
    for (const e of fs)
      window.addEventListener(
        e,
        ms,
        hs
      );
    Cn = !0;
  }
}
function Ju() {
  if (Cn) {
    for (const e of fs)
      window.removeEventListener(
        e,
        ms,
        hs
      );
    Cn = !1;
  }
}
const Uo = "replay", Gu = 200, Qu = 6e4, Zu = 5e3, el = 8e6, ys = 2, tl = 3, nl = 4, rl = 0, Ho = 3e3, gs = 5e3, ol = 3, il = 3e4, sl = 5e3, al = 16, cl = 100, ul = 4, ll = 30, Fo = 32, Bo = 250, fl = 36e4;
function dl() {
  if (typeof navigator > "u") return !1;
  const e = navigator.userAgent ?? "";
  return /iPhone|iPad|iPod/i.test(e) ? !0 : /Macintosh/i.test(e) && (navigator.maxTouchPoints ?? 0) > 1;
}
const pl = 3e5, ml = 9e5, hl = 1e3;
let ce = null, j = null, wt = null, ut = [], lt = 0, Ie = "", _s = "", Jr = !1, vs = 0, Gn = "", oe = 0, Le = Date.now(), le = !1, Kt = 0, ke = null, De = !1, et = null, ws = 0, te = [], W = 0, tt = null, ye = null, Pe = 0, Jt = 0, nt = null;
function Te() {
  return typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
}
const Gr = $u(
  () => (ce == null ? void 0 : ce.mirror) ?? null
);
let rt = null, Ce = null, ot = !1, Gt = !1, Qr = 0, dn = null, ie = null;
function yl() {
  tt && (clearTimeout(tt), tt = null), ye && (ye(), ye = null);
}
function Er(e, t) {
  yl();
  const n = t && !t.didTimeout ? Math.min(
    t.timeRemaining(),
    ll
  ) : null, r = e ? Te() + (n ?? ul) : Number.POSITIVE_INFINITY;
  for (; W < te.length; ) {
    const o = Math.min(
      W + Fo,
      te.length
    );
    for (; W < o; )
      Tr(
        te[W++]
      );
    if (Te() >= r) break;
  }
  if (W >= te.length) {
    te = [], W = 0;
    return;
  }
  W >= Fo * 8 && (te = te.slice(W), W = 0), Ss();
}
function Mn() {
  Er(!1);
}
function Ss() {
  if (!tt) {
    if (typeof requestIdleCallback < "u") {
      const e = requestIdleCallback(
        (t) => {
          ye = null, Er(!0, t);
        },
        { timeout: cl }
      );
      ye = () => cancelIdleCallback(e);
    }
    tt = setTimeout(() => {
      tt = null, ye && (ye(), ye = null), Er(!0);
    }, al);
  }
}
function Qt(e = !1) {
  if (De = !0, et) return;
  let t = 0;
  if (!e) {
    const n = Date.now() - Le, r = Math.max(
      0,
      gs - n
    ), o = Date.now() - ws, i = Math.max(
      0,
      sl - o
    );
    t = Math.max(
      r,
      i
    );
  }
  et = setTimeout(() => {
    et = null, gl();
  }, t);
}
function gl() {
  if (!De || !ce || !j || le) return;
  Kt++;
  const e = Pe > Bo ? 1 : ol;
  if (Kt > e) {
    El();
    return;
  }
  ws = Date.now(), oe = 0, Le = Date.now();
  try {
    Es(), D("replay_rebases"), Pe > Bo && D(
      "replay_expensive_snapshots"
    );
  } catch {
    dt(), ft();
  }
}
function Es() {
  if (!ce) return;
  ct();
  const e = Te();
  ce.takeFullSnapshot(!0), Pe = Te() - e, Ei(Pe);
}
function _l() {
  nt || Jt !== 0 && (Date.now() - Jt <= fl || (nt = setTimeout(() => {
    if (nt = null, !(!ce || !j) && !(le || De))
      try {
        Es();
      } catch {
        dt(), ft();
      }
  }, 0)));
}
function vl() {
  nt && (clearTimeout(nt), nt = null);
}
function qo() {
  D("replay_events_dropped");
}
function Ts() {
  if (Ie) return !1;
  Ie = fe(), vs = La(), _s = Ca() ? "" : hi();
  const e = Gn !== "" && Gn !== Ie;
  return Gn = Ie, e;
}
function tn() {
  if (Sl(), ut.length === 0) return;
  if (Dn(Uo)) {
    wl(), bs();
    return;
  }
  Ts();
  const e = Ie, t = vs, n = _s, r = ut.splice(0), o = lt;
  lt = 0, Ie = "", Jr = !0, qr(
    Uo,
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
function wl() {
  lt <= el || (D(
    "replay_events_dropped",
    ut.length
  ), ut.length = 0, lt = 0, Qt());
}
let it = null;
function Sl() {
  it && (clearTimeout(it), it = null);
}
function bs() {
  if (it) return;
  const e = x().replayFlushIntervalMs ?? Zu;
  it = setTimeout(() => {
    it = null, tn();
  }, e);
}
function Tr(e) {
  !Ie && !fe() || (Ts() && e.type !== ys && Qt(!0), ut.push(e), lt += mn(e), ut.length >= Gu || lt >= Qu ? tn() : bs());
}
function El() {
  le = !0, D("replay_overload_pauses"), dt(), ke && clearTimeout(ke), ke = setTimeout(() => {
    ke = null, le = !1, Kt = 0, oe = 0, Le = Date.now(), !ot && !Gt && ie && ft();
  }, il);
}
function Tl(e) {
  if (le) return;
  if (e.type === ys) {
    Mn(), De = !1, Jt = Date.now(), oe = 0, Le = Date.now(), Tr(e);
    return;
  }
  if (e.type === nl) {
    const o = e.data;
    typeof o.href == "string" && (o.href = ea(o.href));
  }
  if (e.type !== tl) {
    Mn(), Tr(e);
    return;
  }
  if (De) {
    qo(), Qt();
    return;
  }
  _l();
  const t = e.data;
  t && t.source === rl && Array.isArray(t.adds) && t.adds.length > 1 && (t.adds = ju(t.adds));
  const n = Date.now();
  n - Le > gs && (oe <= Ho && (Kt = 0), oe = 0, Le = n);
  const r = Gr.throttle(e);
  if (r.dropped > 0 && D(
    "replay_attributes_throttled",
    r.dropped
  ), !!r.event) {
    if (oe++, oe > Ho) {
      qo(), Qt();
      return;
    }
    te.push(r.event), Ss();
  }
}
async function ft() {
  if (ie && !le && !j)
    return wt || (wt = bl().finally(
      () => {
        wt = null;
      }
    ), wt);
}
async function bl() {
  if (!ie) return;
  const { record: e } = await import("./rrweb-B64n_NMF.js");
  if (!ie || le || j) return;
  ce = e, De = !1, oe = 0, Le = Date.now(), Gr.reset(), Jt = 0, ds(
    x().replayDeferMutations !== !1,
    (r) => e.mirror.getId(r) !== -1
  );
  const t = typeof document < "u" && document.readyState !== "loading", n = Te();
  j = e({
    sampling: {
      // Recording mousemove on iOS blocks the main
      // thread badly enough that Safari stalls, so it
      // is off rather than merely sampled there.
      mousemove: dl() ? !1 : 50,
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
        Tl(r);
      } catch {
        D("replay_emit_errors");
      }
    },
    /**
     * Applies the same containment to rrweb's own
     * observers, which are otherwise wrapped only when
     * a handler is supplied.
     */
    errorHandler: () => !0,
    maskAllInputs: ie.maskAllInputs,
    maskInputOptions: ie.maskInputOptions,
    maskTextFn: ie.maskTextContent ? () => "•••" : void 0,
    blockSelector: ii,
    maskTextSelector: si,
    recordCrossOriginIframes: !1
  }) ?? null, j && t && (Pe = Te() - n, Ei(Pe)), setTimeout(() => tn(), 200);
}
function dt() {
  vl(), ds(!1), j && (j(), j = null), Yu(), et && (clearTimeout(et), et = null), De = !1, Mn(), tn();
}
function Al() {
  const e = x(), t = e.replayIdlePauseMs ?? pl, n = e.replayIdleExpireMs ?? ml;
  rt && clearTimeout(rt), Ce && (clearTimeout(Ce), Ce = null), rt = setTimeout(() => {
    ot = !0, dt();
  }, t), Ce = setTimeout(() => {
    Gt = !0, dt();
  }, n);
}
function pn() {
  Qr = Te(), Al();
}
function Il() {
  if (Gt) {
    if (!gi()) return;
    Gt = !1, ot = !1, ft(), pn();
    return;
  }
  if (ot) {
    ot = !1, ft(), pn();
    return;
  }
  Te() - Qr >= hl && pn();
}
function kl() {
  const e = [
    "click",
    "mousemove",
    "keydown",
    "scroll"
  ], t = () => Il(), n = { passive: !0, capture: !0 };
  for (const r of e)
    window.addEventListener(r, t, n);
  dn = () => {
    for (const r of e)
      window.removeEventListener(
        r,
        t,
        n
      );
  };
}
function Cl() {
  dn && (dn(), dn = null), rt && (clearTimeout(rt), rt = null), Ce && (clearTimeout(Ce), Ce = null);
}
function Ml() {
  ct(), Mn(), tn();
}
async function Ll() {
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
  } : o = !1, ie = {
    privacyLevel: t,
    maskAllInputs: o,
    maskInputOptions: n,
    maskTextContent: r
  }, wc(() => {
    j && Qt();
  }), qi(Ml), await ft(), kl(), pn();
}
function Rl() {
  return j !== null && !le;
}
function Ol() {
  return Jr;
}
function xl() {
  dt(), Cl(), qi(null), ke && (clearTimeout(ke), ke = null), ot = !1, Gt = !1, Qr = 0, le = !1, Jr = !1, Kt = 0, oe = 0, Pe = 0, Jt = 0, te = [], W = 0, Gr.reset(), ie = null, ce = null;
}
let H = [], ne = null;
const Dl = [
  "error",
  "action",
  "console",
  "resource"
];
function Pl(e) {
  return Dl.includes(e) && (Dn(e) || !Hu(e)) ? (D("events_rate_limited"), !0) : !1;
}
function As(e, t) {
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
function Nl() {
  if (!ne) {
    const e = navigator.userAgent;
    ne = {
      device_type: pf(e),
      browser_name: mf(e),
      browser_version: hf(e),
      os_name: yf(e),
      os_version: gf(e),
      user_agent: e,
      language: navigator.language
    };
  }
}
function Ul() {
  const e = navigator.connection;
  return typeof (e == null ? void 0 : e.effectiveType) == "string" ? e.effectiveType : "";
}
function Is(e) {
  Nl();
  const t = xa(), n = Mc(), r = x(), o = e ?? fe(), i = {
    event_id: Ne(),
    session_id: o,
    tab_id: hi(),
    view_id: rs(),
    action_id: cu(),
    ...oa(
      Si(),
      Pa(),
      Na()
    ),
    user_status: Ua(),
    service: r.service,
    env: r.env ?? "",
    version: r.version ?? "",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    view_url: As(
      window.location,
      r.viewUrlQueryParams
    ),
    view_url_host: window.location.hostname,
    view_url_path: ge(window.location.pathname),
    referrer_url: ta(document.referrer),
    device_type: ne.device_type,
    browser_name: ne.browser_name,
    browser_version: ne.browser_version,
    os_name: ne.os_name,
    os_version: ne.os_version,
    user_agent: ra() ? ne.user_agent : "",
    language: ne.language,
    session_view_count: t.viewCount,
    session_error_count: t.errorCount,
    session_action_count: t.actionCount,
    replay_id: Rl() && Ol() ? o : ""
  };
  return Object.keys(n).length > 0 && (i.feature_flags = n), i;
}
function Hl(e) {
  typeof requestIdleCallback < "u" ? requestIdleCallback(e, { timeout: 1e3 }) : setTimeout(e, 0);
}
const ks = "events", Fl = ["session_id", "event_type", "timestamp"];
let Vo = !1;
function Cs(e) {
  const t = x().beforeSend;
  if (typeof t != "function") return e;
  const n = {};
  for (const r of Fl) n[r] = e[r];
  try {
    const r = t(e);
    if (r === null || r === !1) return null;
    if (Us(r))
      throw new Error("it returned a promise; it must be synchronous");
    return { ...r && typeof r == "object" ? r : e, ...n };
  } catch (r) {
    return Vo || (Vo = !0, Ir(
      `beforeSend failed. Events are dropped until it is fixed: ${String(r)}`
    )), null;
  }
}
function Ms(e) {
  Ma() && (e.session_is_new = 1);
}
function N(e) {
  if (!fe() || !yi() || Dn("events")) return;
  iu();
  const t = e(), n = t.event_type;
  if (Pl(n)) return;
  n === "resource" && ef(t), wi(n), Zc(t), uu(t);
  const r = { ...Is(), ...t };
  Ms(r);
  const o = Cs(r);
  o && qr(ks, o);
}
function Zr(e) {
  Hl(
    () => N(e)
  );
}
function Bl(e, t) {
  if (!yi() || Dn("events")) return;
  e.view_update_seq === 1 && wi("view");
  const n = {
    ...Is(t),
    ...e,
    action_id: "",
    connection_type: Ul(),
    screen_width: typeof screen < "u" ? screen.width : 0,
    screen_height: typeof screen < "u" ? screen.height : 0
  };
  e.view_update_seq === 1 && (n.view_is_new = 1), t === fe() && Ms(n);
  const r = Cs(n);
  r && Ac(
    ks,
    "view:" + String(e.view_id),
    r,
    (o, i) => {
      const s = { ...i }, a = o;
      return a.view_is_new === 1 && (s.view_is_new = 1), a.session_is_new === 1 && (s.session_is_new = 1), s;
    }
  );
}
function ql(e) {
  N(() => e);
}
function Vl() {
  ou(
    Bl,
    (e) => As(e, x().viewUrlQueryParams)
  ), Su(ql), $l(), Yl(), Jl(), af(), cf(), uf(), lf();
}
function $l() {
  const e = (n) => {
    N(() => {
      var i, s, a;
      const r = n.message ?? "", o = typeof ((i = n.error) == null ? void 0 : i.message) == "string" ? n.error.message : r;
      return {
        event_type: "error",
        error_message: $t(r),
        error_type: ((s = n.error) == null ? void 0 : s.name) ?? "Error",
        error_stack: Mr(
          ((a = n.error) == null ? void 0 : a.stack) ?? "",
          o
        ),
        error_source: "source",
        error_handling: "unhandled"
      };
    });
  }, t = (n) => Rs(n.reason);
  window.addEventListener("error", e), window.addEventListener(
    "unhandledrejection",
    t
  ), br = !0, H.push(() => {
    window.removeEventListener("error", e), window.removeEventListener(
      "unhandledrejection",
      t
    ), br = !1;
  });
}
let br = !1;
const $o = /* @__PURE__ */ new WeakSet(), Ls = /* @__PURE__ */ new WeakSet();
function Rs(e) {
  e !== null && typeof e == "object" && ($o.has(e) || ($o.add(e), Ls.has(e))) || N(() => {
    const t = (e == null ? void 0 : e.message) ?? String(e);
    return {
      event_type: "error",
      error_message: $t(t),
      error_type: (e == null ? void 0 : e.name) ?? "UnhandledRejection",
      error_stack: Mr((e == null ? void 0 : e.stack) ?? "", t),
      error_source: "promise",
      error_handling: "unhandled"
    };
  });
}
let jo = !1;
function Tf() {
  const e = globalThis.Zone;
  if (jo || !e || typeof e.__symbol__ != "function")
    return;
  jo = !0;
  const t = e.__symbol__("unhandledPromiseRejectionHandler"), n = e[t];
  e[t] = function(r) {
    if (br)
      try {
        Rs(
          r && typeof r == "object" && "rejection" in r && "promise" in r ? r.rejection : r
        );
      } catch {
      }
    if (typeof n == "function")
      return n.call(this, r);
  };
}
function Os(e) {
  return e instanceof Error || typeof e == "object" && e !== null && typeof e.message == "string" && typeof e.name == "string" && "stack" in e;
}
const st = 8192;
function jl(e) {
  var n;
  return `[${Array.isArray(e) ? "array" : ((n = e == null ? void 0 : e.constructor) == null ? void 0 : n.name) ?? "object"} over ${st} bytes omitted]`;
}
function zl(e) {
  if (typeof e == "string") return e;
  if (Os(e))
    return e.message ? `${e.name}: ${e.message}` : e.name;
  if (mn(
    e,
    st + 1
  ) > st)
    return jl(e);
  try {
    return JSON.stringify(e) ?? String(e);
  } catch {
    return String(e);
  }
}
function Xl(e) {
  let t = "";
  for (const n of e) {
    if (t.length >= st) break;
    t && (t += " "), t += zl(n);
  }
  return t.length > st ? t.slice(0, st) + "… [truncated]" : t;
}
function Yl() {
  for (const e of na()) {
    const t = console[e], n = (...r) => {
      try {
        const o = $t(Xl(r)), i = e === "error" ? r.find(Os) : void 0;
        i && typeof i == "object" && Ls.add(i), N(() => {
          const s = {
            event_type: "console",
            console_level: e,
            console_message: o
          };
          return i && (s.error_type = i.name, s.error_message = $t(i.message), s.error_stack = Mr(
            i.stack ?? "",
            i.message
          ), s.error_source = "console", s.error_handling = "handled"), s;
        });
      } catch {
      }
      t.apply(console, r);
    };
    n[ri] = t, console[e] = n, H.push(() => {
      console[e] = t;
    });
  }
}
const Ar = "oodle_rum_tab_hidden";
function zo(e) {
  try {
    e ? sessionStorage.setItem(Ar, "1") : sessionStorage.removeItem(Ar);
  } catch {
  }
}
function Wl() {
  try {
    return sessionStorage.getItem(Ar) === "1";
  } catch {
    return !1;
  }
}
function Kl() {
  if (typeof document > "u") return;
  document.visibilityState === "visible" && Wl() && (zo(!1), N(() => ({
    event_type: "visibility",
    action_type: "tab_visible"
  })));
  let e = document.visibilityState === "hidden";
  const t = () => {
    const n = document.visibilityState === "hidden";
    n !== e && (e = n, zo(n), N(() => ({
      event_type: "visibility",
      action_type: n ? "tab_hidden" : "tab_visible"
    })), n || ue());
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
function eo(e) {
  const t = x().endpoint;
  return e.startsWith(t);
}
function Jl() {
  if (typeof PerformanceObserver > "u")
    return;
  const e = new PerformanceObserver(
    (t) => {
      for (const n of t.getEntries()) {
        const r = n, o = r.initiatorType ?? "";
        if (o === "fetch" || o === "xmlhttprequest" || eo(r.name))
          continue;
        const i = Vt(r.name), s = xs(r), a = Gl(o, r.name);
        Zr(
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
function Gl(e, t) {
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
function xs(e) {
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
      Ps(e),
      "resource"
    );
    for (let r = n.length - 1; r >= 0; r--) {
      const o = n[r];
      if (o.startTime >= t - 2)
        return {
          ...xs(o),
          resource_size: o.transferSize ?? 0
        };
    }
  } catch {
  }
  return {};
}
function Ln(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), Array.from(t).map(
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
function Ps(e) {
  try {
    return new URL(e, location.href).href;
  } catch {
    return e;
  }
}
function Qn(e, t, n) {
  return n.some(
    (r) => typeof r == "string" ? e.startsWith(r) || t.startsWith(r) : r.test(e) || r.test(t)
  );
}
function Ns(e) {
  const t = Ps(e), n = x();
  let r = !1;
  const o = n.allowedTracingUrls;
  o && o.length > 0 && (r = Qn(
    t,
    e,
    o
  ));
  let i = null;
  const s = n.forwardNetworkBodies;
  s && Qn(
    t,
    e,
    s.urls
  ) && (i = s);
  let a = !1;
  const c = n.forwardNetworkHeaders;
  return c && (a = Qn(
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
let Xo = null, Yo = cs(void 0);
function qt(e) {
  const t = x().redactHeaders;
  return t !== Xo && (Xo = t, Yo = cs(t)), Yo(e);
}
function Ql(e) {
  const t = {};
  for (const n of Object.keys(e)) {
    const r = n.toLowerCase();
    qt(r) || (t[r] = e[n]);
  }
  return t;
}
const Wo = [
  "request_headers",
  "response_headers",
  "request_body",
  "response_body"
];
let Ko = !1;
function Us(e) {
  return !!e && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
function Jo(e) {
  if (!(typeof e != "string" || !e))
    try {
      const t = JSON.parse(e);
      return t && typeof t == "object" ? t : void 0;
    } catch {
      return;
    }
}
function Go(e) {
  if (!e || typeof e != "object") return "";
  const t = {};
  for (const [n, r] of Object.entries(e))
    r != null && (t[n.toLowerCase()] = String(r));
  return Object.keys(t).length > 0 ? JSON.stringify(t) : "";
}
let Qo = null, Zo = us(void 0);
function Zl() {
  const e = x().redactBodyKeys;
  return e !== Qo && (Qo = e, Zo = us(e)), Zo;
}
function ef(e) {
  var a;
  if (!Wo.some((c) => e[c])) return;
  for (const c of ["request_body", "response_body"])
    typeof e[c] == "string" && e[c] && (e[c] = Du(e[c], Zl()));
  const t = x().beforeSendNetwork;
  if (typeof t != "function") return;
  const n = {
    url: String(e.resource_url ?? ""),
    method: String(e.resource_method ?? ""),
    status: Number(e.resource_status ?? 0),
    requestHeaders: Jo(e.request_headers),
    responseHeaders: Jo(e.response_headers),
    requestBody: typeof e.request_body == "string" ? e.request_body : void 0,
    responseBody: typeof e.response_body == "string" ? e.response_body : void 0
  };
  let r;
  try {
    const c = t(n);
    if (Us(c))
      throw new Error("it returned a promise; it must be synchronous");
    r = c === void 0 ? n : c;
  } catch (c) {
    Ko || (Ko = !0, Ir(
      `beforeSendNetwork failed. Captured headers and bodies are dropped until it is fixed: ${String(c)}`
    )), r = null;
  }
  for (const c of Wo) delete e[c];
  if (!r || typeof r != "object") return;
  const o = ((a = x().forwardNetworkBodies) == null ? void 0 : a.maxBodySize) ?? 65536, i = Go(r.requestHeaders), s = Go(r.responseHeaders);
  i && (e.request_headers = i), s && (e.response_headers = s), typeof r.requestBody == "string" && r.requestBody && (e.request_body = ve(r.requestBody, o)), typeof r.responseBody == "string" && r.responseBody && (e.response_body = ve(r.responseBody, o));
}
function Hs(e) {
  const t = {};
  if (!e) return t;
  if (typeof e.forEach == "function" && typeof e.get == "function")
    e.forEach((n, r) => {
      const o = r.toLowerCase();
      qt(o) || (t[o] = n);
    });
  else if (Array.isArray(e))
    for (const [n, r] of e) {
      const o = n.toLowerCase();
      qt(o) || (t[o] = r);
    }
  else
    for (const n of Object.keys(
      e
    )) {
      const r = n.toLowerCase();
      qt(r) || (t[r] = e[n]);
    }
  return t;
}
function tf(e) {
  const t = {};
  for (const n of e.split(`\r
`)) {
    if (!n) continue;
    const r = n.indexOf(":");
    if (r < 0) continue;
    const o = n.slice(0, r).trim().toLowerCase();
    qt(o) || (t[o] = n.slice(r + 1).trim());
  }
  return t;
}
function ve(e, t) {
  return e.length <= t ? e : e.slice(0, t);
}
async function nf(e, t) {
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
function rf(e) {
  return typeof e == "string" ? e : e instanceof URL ? e.href : e.url;
}
function of(e) {
  if (!e) return "";
  try {
    return JSON.stringify(
      Hs(
        e
      )
    );
  } catch {
    return "";
  }
}
function ei(e) {
  try {
    return JSON.stringify(
      Hs(e)
    );
  } catch {
    return "";
  }
}
function Fs(e) {
  return e instanceof Request || typeof e == "object" && e !== null && "method" in e && "body" in e && "clone" in e && typeof e.clone == "function";
}
function sf(e, t, n) {
  return e != null && e.body ? typeof e.body == "string" ? {
    sync: ve(e.body, n),
    asyncP: null
  } : typeof URLSearchParams < "u" && e.body instanceof URLSearchParams ? {
    sync: ve(
      e.body.toString(),
      n
    ),
    asyncP: null
  } : { sync: "", asyncP: null } : Fs(t) && t.body !== null ? { sync: "", asyncP: t.clone().text().then((o) => ve(o, n)).catch(() => "") } : { sync: "", asyncP: null };
}
function Bs(e, t, n) {
  const r = function(o, i) {
    const s = rf(o);
    if (eo(s))
      return t.apply(e, [
        o,
        i
      ]);
    const a = Fs(o), c = ((i == null ? void 0 : i.method) ?? (a ? o.method : "GET")).toUpperCase(), l = performance.now(), u = Ns(s), f = Xi();
    let d = !1;
    const y = () => {
      d || (d = !0, Yi(f));
    };
    let m = "", _ = "";
    if (n.injectTracing) {
      const b = ls();
      if (b)
        m = b.traceId, _ = b.spanId;
      else if (u.trace) {
        m = Ln(16), _ = Ln(8);
        const E = new Headers(
          (i == null ? void 0 : i.headers) ?? {}
        );
        E.set(
          "traceparent",
          `00-${m}-${_}-01`
        ), i = { ...i, headers: E };
      }
    }
    let k = "", C = null;
    if (u.bodyCfg) {
      const b = u.bodyCfg.maxBodySize ?? 65536, E = sf(
        i,
        o,
        b
      );
      k = E.sync, C = E.asyncP;
    }
    let I = "";
    return u.captureHeaders && (i != null && i.headers ? I = of(
      i.headers
    ) : a && (I = ei(
      o.headers
    ))), t.apply(e, [o, i]).then((b) => {
      y();
      const E = b.status, M = Math.round(
        performance.now() - l
      );
      let g = "";
      u.captureHeaders && (g = ei(
        b.headers
      ));
      const v = (p) => {
        const T = {
          event_type: "resource",
          resource_url: Vt(s),
          resource_method: c,
          resource_status: E,
          resource_duration_ms: M,
          resource_size: 0,
          resource_type: "fetch",
          ...Ds(s, l)
        };
        return m && (T.trace_id = m, T.span_id = _), p && (T.request_body = p), I && (T.request_headers = I), g && (T.response_headers = g), T;
      }, h = C || Promise.resolve(k);
      if (u.bodyCfg) {
        const p = u.bodyCfg.maxBodySize ?? 65536;
        Promise.all([
          h,
          nf(
            b.clone(),
            p
          ).catch(() => "")
        ]).then(([T, Z]) => {
          N(() => {
            const R = v(T);
            return Z && (R.response_body = Z), R;
          });
        }).catch(() => {
          h.then((T) => {
            N(
              () => v(T)
            );
          });
        });
      } else
        h.then((p) => {
          N(() => v(p));
        });
      return b;
    }).catch((b) => {
      y();
      const E = Math.round(
        performance.now() - l
      );
      throw (C || Promise.resolve(k)).then((g) => {
        N(() => {
          const v = {
            event_type: "resource",
            resource_url: Vt(s),
            resource_method: c,
            resource_status: 0,
            resource_duration_ms: E,
            resource_size: 0,
            resource_type: "fetch"
          };
          return m && (v.trace_id = m, v.span_id = _), g && (v.request_body = g), I && (v.request_headers = I), v;
        });
      }), b;
    });
  };
  return e.fetch = r, () => {
    e.fetch = t;
  };
}
function qs(e, t, n) {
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
    if (eo(a))
      return o.apply(this, [s]);
    this.__oodleMethod;
    const c = Ns(a);
    let l = "", u = "";
    if (n.injectTracing) {
      const g = ls();
      g ? (l = g.traceId, u = g.spanId) : c.trace && (l = Ln(16), u = Ln(8), i.call(
        this,
        "traceparent",
        `00-${l}-${u}-01`
      ));
    }
    let f = "";
    if (c.bodyCfg && s) {
      const g = c.bodyCfg.maxBodySize ?? 65536;
      typeof s == "string" ? f = ve(
        s,
        g
      ) : typeof URLSearchParams < "u" && s instanceof URLSearchParams && (f = ve(
        s.toString(),
        g
      ));
    }
    let d = "";
    if (c.captureHeaders)
      try {
        const g = this.__oodleReqHeaders, v = g ? Ql(g) : {};
        Object.keys(v).length > 0 && (d = JSON.stringify(v));
      } catch {
      }
    const y = performance.now(), m = this, _ = Xi(), k = l, C = u, I = f, b = c.bodyCfg, E = d, M = c.captureHeaders;
    return this.addEventListener(
      "loadend",
      () => {
        Yi(_);
        const g = Math.round(
          performance.now() - y
        ), v = m.__oodleMethod ?? "GET";
        N(() => {
          const h = {
            event_type: "resource",
            resource_url: Vt(a),
            resource_method: v,
            resource_status: m.status,
            resource_duration_ms: g,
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
                tf(p)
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
const Vs = {
  injectTracing: !0
}, ti = {
  injectTracing: !1
};
function af() {
  if (typeof window > "u" || typeof window.fetch > "u")
    return;
  const e = Bs(
    window,
    window.fetch,
    Vs
  );
  H.push(e);
}
function cf() {
  if (typeof window > "u" || typeof XMLHttpRequest > "u")
    return;
  const e = qs(
    XMLHttpRequest.prototype,
    XMLHttpRequest.prototype.setRequestHeader,
    Vs
  );
  H.push(e);
}
const ni = /* @__PURE__ */ new WeakSet();
function Zn(e) {
  if (ni.has(e)) return;
  ni.add(e);
  const t = () => {
    try {
      const n = e.contentWindow;
      if (!n) return;
      n.document, n.fetch && !n.fetch.__oodleFetchPatched && (Bs(
        n,
        n.fetch,
        ti
      ), n.fetch.__oodleFetchPatched = !0);
      const r = n.XMLHttpRequest;
      r && !r.prototype.__oodleXHRPatched && (qs(
        r.prototype,
        r.prototype.setRequestHeader,
        ti
      ), r.prototype.__oodleXHRPatched = !0);
    } catch {
    }
  };
  t(), e.addEventListener("load", t), H.push(() => {
    e.removeEventListener("load", t);
  });
}
function uf() {
  if (typeof window > "u" || typeof MutationObserver > "u")
    return;
  document.querySelectorAll("iframe").forEach(Zn);
  const e = new MutationObserver(
    (t) => {
      for (const n of t)
        for (const r of n.addedNodes)
          if (r instanceof HTMLIFrameElement && Zn(r), r instanceof HTMLElement && r.childElementCount > 0) {
            const o = r.getElementsByTagName("iframe");
            for (let i = 0; i < o.length; i++)
              Zn(o[i]);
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
function lf() {
  if (!(typeof PerformanceObserver > "u") && !ff())
    try {
      const e = new PerformanceObserver(
        (t) => {
          for (const n of t.getEntries()) {
            if (n.duration < 50) continue;
            const r = Math.round(
              n.duration
            );
            Zr(() => ({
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
function ff() {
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
          Zr(() => ({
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
function df(e, t) {
  N(() => ({
    event_type: "custom",
    custom_event_name: e,
    custom_event_properties: t ? JSON.stringify(t) : ""
  }));
}
function pf(e) {
  return /iPad|Tablet/i.test(e) || /Android/i.test(e) && !/Mobi/i.test(e) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(e) ? "mobile" : "desktop";
}
const $s = [
  ["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
  ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari/]
];
function mf(e) {
  for (const [t, n] of $s) if (n.test(e)) return t;
  return e.includes("Safari") ? "Safari" : "Other";
}
function hf(e) {
  for (const [, t] of $s) {
    const n = e.match(t);
    if (n) return n[1];
  }
  return "";
}
function yf(e) {
  return /iPhone|iPad|iPod/.test(e) ? "iOS" : e.includes("Android") ? "Android" : e.includes("CrOS") ? "Chrome OS" : e.includes("Windows") ? "Windows" : e.includes("Mac OS") ? "macOS" : e.includes("Linux") ? "Linux" : "Other";
}
function gf(e) {
  let t = e.match(/OS (\d+[_.]\d+(?:[_.]\d+)?) like Mac OS X/);
  return t ? t[1].replace(/_/g, ".") : (t = e.match(/Android ([\d.]+)/), t || (t = e.match(/Windows NT ([\d.]+)/), t) ? t[1] : (t = e.match(/Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/), t ? t[1].replace(/_/g, ".") : ""));
}
function _f() {
  ss(), os();
  for (const e of H)
    e();
  H = [];
}
let be = !1;
const bf = {
  init(e) {
    be || ma(e) && (Fa(e.tags), wa(
      e.sessionSampleRate ?? 100,
      e.replaySampleRate ?? 100
    ), be = !0, pi(), Kl(), So(), Oa(), za(), Ic(() => {
      So();
    }), e.sessionReplay !== !1 && gi() && Ll(), Vl(), e.openTelemetry && import("./tracing-DAc10U3T.js").then(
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
    Ba(e);
  },
  identify(e) {
    Da(e);
  },
  trackEvent(e, t) {
    be && df(e, t);
  },
  addFeatureFlag(e, t) {
    Cc(e, t);
  },
  getSessionId() {
    return be ? fe() : "";
  },
  getUserId() {
    return Si();
  },
  flush() {
    be && ue();
  },
  stop() {
    be && (xl(), _f(), Xa(), vi(), ue(!0), Lc(), kc(), be = !1);
  }
};
export {
  bf as O,
  wf as a,
  Tf as c,
  vf as r,
  Sf as s,
  Ef as w
};
