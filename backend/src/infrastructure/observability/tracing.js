import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';

let sdk;

const getTraceExporterUrl = () => {
    const endpoint =
        process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
        process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
        'http://localhost:4318';

    return endpoint.endsWith('/v1/traces') ? endpoint : `${endpoint.replace(/\/$/, '')}/v1/traces`;
};

const getMetricExporterUrl = () => {
    const endpoint =
        process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ||
        process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
        'http://localhost:4318';

    return endpoint.endsWith('/v1/metrics') ? endpoint : `${endpoint.replace(/\/$/, '')}/v1/metrics`;
};

export const initializeTracing = async () => {
    if (process.env.OTEL_SDK_DISABLED === 'true') {
        return null;
    }

    if (sdk) {
        return sdk;
    }

    sdk = new NodeSDK({
        traceExporter: new OTLPTraceExporter({
            url: getTraceExporterUrl(),
        }),
        metricReader: new PeriodicExportingMetricReader({
            exporter: new OTLPMetricExporter({
                url: getMetricExporterUrl(),
            }),
        }),
        instrumentations: [getNodeAutoInstrumentations()],
        resource: resourceFromAttributes({
            'service.name': process.env.OTEL_SERVICE_NAME || 'neighborbuy-backend',
            'service.version': process.env.npm_package_version || '1.0.0',
            'deployment.environment': process.env.NODE_ENV || 'development',
        }),
    });

    await sdk.start();

    return sdk;
};

export const shutdownTracing = async () => {
    if (!sdk) {
        return;
    }

    await sdk.shutdown();
    sdk = undefined;
};
