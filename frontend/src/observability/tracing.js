import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { DocumentLoadInstrumentation } from '@opentelemetry/instrumentation-document-load';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { ZoneContextManager } from '@opentelemetry/context-zone';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';

let initialized = false;

const runtimeEnv = () => (typeof window !== 'undefined' && window.__ENV__ ? window.__ENV__ : {});

const getTraceEndpoint = () => {
    const endpoint =
        runtimeEnv().VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
        runtimeEnv().VITE_OTEL_EXPORTER_OTLP_ENDPOINT ||
        import.meta.env.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
        import.meta.env.VITE_OTEL_EXPORTER_OTLP_ENDPOINT ||
        'http://localhost:30081';

    return endpoint.endsWith('/v1/traces') ? endpoint : `${endpoint.replace(/\/$/, '')}/v1/traces`;
};

export const initializeFrontendTracing = async () => {
    if (initialized || import.meta.env.VITE_OTEL_DISABLED === 'true') {
        return;
    }

    const provider = new WebTracerProvider({
        resource: resourceFromAttributes({
            [ATTR_SERVICE_NAME]:
                runtimeEnv().VITE_OTEL_SERVICE_NAME ||
                import.meta.env.VITE_OTEL_SERVICE_NAME ||
                'neighborbuy-frontend',
            [ATTR_SERVICE_VERSION]: import.meta.env.VITE_APP_VERSION || '2.0.0',
            'deployment.environment': import.meta.env.MODE || 'development',
        }),
        spanProcessors: [new BatchSpanProcessor(new OTLPTraceExporter({ url: getTraceEndpoint() }))],
    });

    provider.register({
        contextManager: new ZoneContextManager(),
    });

    registerInstrumentations({
        instrumentations: [
            new DocumentLoadInstrumentation(),
            new FetchInstrumentation({
                propagateTraceHeaderCorsUrls: [/.*/],
            }),
        ],
    });

    initialized = true;
};
