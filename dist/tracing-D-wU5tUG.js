import { r as g, s as U, c as P, a as h, b as A } from "./index-DhURKwGD.js";
const E = ["url.full", "http.url"], C = {
  onStart() {
  },
  onEnd(e) {
    const t = e.attributes;
    for (const r of E) {
      const n = t[r];
      typeof n == "string" && (t[r] = A(n));
    }
  },
  forceFlush: () => Promise.resolve(),
  shutdown: () => Promise.resolve()
};
async function R(e) {
  const t = e.openTelemetry;
  if (!t) return;
  const r = typeof t == "boolean" ? { enabled: t } : t;
  if (!r.enabled) return;
  let n, s, a, i, l, c, o;
  try {
    [
      n,
      s,
      a,
      i,
      l,
      c,
      o
    ] = await Promise.all([
      import("@opentelemetry/sdk-trace-web"),
      import("@opentelemetry/exporter-trace-otlp-http"),
      import("@opentelemetry/context-zone"),
      import("@opentelemetry/resources"),
      import("@opentelemetry/auto-instrumentations-web"),
      import("@opentelemetry/core"),
      import("@opentelemetry/api")
    ]);
  } catch (x) {
    console.warn(
      "[@oodle-ai/rum] Failed to load OpenTelemetry. Browser tracing is off:",
      x
    );
    return;
  }
  const p = r.tracesEndpoint || `${e.endpoint}/v1/rum/traces`, v = {
    "service.name": e.service,
    ...e.env && {
      "deployment.environment": e.env
    },
    ...e.version && {
      "service.version": e.version
    },
    "oodle.instance_id": e.instanceId,
    ...r.customAttributes || {}
  }, T = i.resourceFromAttributes(
    v
  ), w = new s.OTLPTraceExporter({
    url: p,
    headers: {
      "X-OODLE-INSTANCE": e.instanceId,
      "X-API-KEY": e.apiKey
    }
  }), u = new n.WebTracerProvider({
    resource: T,
    spanProcessors: [
      ...g() ? [C] : [],
      new n.BatchSpanProcessor(
        w
      )
    ]
  }), m = f(e), d = [
    new RegExp(
      O(e.endpoint) + "/v1/rum/"
    )
  ];
  u.register({
    contextManager: new a.ZoneContextManager(),
    propagator: new c.W3CTraceContextPropagator()
  }), U(o.trace, o.context), P();
  const b = l.getWebAutoInstrumentations(
    {
      "@opentelemetry/instrumentation-fetch": {
        propagateTraceHeaderCorsUrls: m,
        ignoreUrls: d
      },
      "@opentelemetry/instrumentation-xml-http-request": {
        propagateTraceHeaderCorsUrls: m,
        ignoreUrls: d
      },
      "@opentelemetry/instrumentation-user-interaction": { enabled: !1 },
      "@opentelemetry/instrumentation-document-load": { enabled: !1 }
    }
  ), { registerInstrumentations: y } = await import("@opentelemetry/instrumentation");
  y({
    instrumentations: b,
    tracerProvider: u
  }), h(
    "OpenTelemetry tracing initialized, exporting to:",
    p
  );
}
function O(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function f(e) {
  return e.allowedTracingUrls && e.allowedTracingUrls.length > 0 ? e.allowedTracingUrls : [/.*/];
}
export {
  R as initOtelTracing,
  C as urlMaskingProcessor
};
