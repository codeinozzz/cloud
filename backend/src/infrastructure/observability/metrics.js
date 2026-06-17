import { metrics } from '@opentelemetry/api';
import os from 'node:os';

const meter = metrics.getMeter('neighborbuy-backend', process.env.npm_package_version || '1.0.0');

const httpRequestsTotal = meter.createCounter('http.server.requests.total', {
    description: 'Total number of HTTP requests handled by the API',
});

const httpRequestDuration = meter.createHistogram('http.server.request.duration', {
    description: 'HTTP request duration in milliseconds',
    unit: 'ms',
});

const processMemoryRss = meter.createObservableGauge('process.memory.rss', {
    description: 'Resident set size in bytes',
});

const processMemoryHeapUsed = meter.createObservableGauge('process.memory.heap_used', {
    description: 'Used heap size in bytes',
});

const processMemoryHeapTotal = meter.createObservableGauge('process.memory.heap_total', {
    description: 'Total heap size in bytes',
});

const processCpuUser = meter.createObservableGauge('process.cpu.user_time', {
    description: 'User CPU time in microseconds',
});

const processCpuSystem = meter.createObservableGauge('process.cpu.system_time', {
    description: 'System CPU time in microseconds',
});

const systemMemoryFree = meter.createObservableGauge('system.memory.free', {
    description: 'Free system memory in bytes',
});

const systemMemoryTotal = meter.createObservableGauge('system.memory.total', {
    description: 'Total system memory in bytes',
});

const registerObservableMetrics = (observable, getter) => {
    observable.addCallback((result) => {
        result.observe(getter());
    });
};

registerObservableMetrics(processMemoryRss, () => process.memoryUsage().rss);
registerObservableMetrics(processMemoryHeapUsed, () => process.memoryUsage().heapUsed);
registerObservableMetrics(processMemoryHeapTotal, () => process.memoryUsage().heapTotal);
registerObservableMetrics(processCpuUser, () => process.cpuUsage().user);
registerObservableMetrics(processCpuSystem, () => process.cpuUsage().system);
registerObservableMetrics(systemMemoryFree, () => os.freemem());
registerObservableMetrics(systemMemoryTotal, () => os.totalmem());

export const recordHttpRequestMetrics = ({ method, route, status, durationMs }) => {
    const attributes = {
        method,
        route,
        status: String(status),
    };

    httpRequestsTotal.add(1, attributes);
    httpRequestDuration.record(durationMs, attributes);
};
