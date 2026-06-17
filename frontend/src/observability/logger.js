import { context, trace } from '@opentelemetry/api';

const SERVICE_NAME = 'neighborbuy-frontend';

let consoleInstalled = false;
let originalConsole = null;

const serializeError = (error) => {
    if (!(error instanceof Error)) {
        return error;
    }

    return {
        name: error.name,
        message: error.message,
        stack: error.stack,
    };
};

const serializeValue = (value) => {
    if (value instanceof Error) {
        return serializeError(value);
    }

    if (value === undefined) {
        return null;
    }

    if (typeof value === 'bigint') {
        return value.toString();
    }

    if (typeof value === 'function') {
        return '[Function]';
    }

    if (value && typeof value === 'object') {
        try {
            return JSON.parse(JSON.stringify(value));
        } catch {
            return String(value);
        }
    }

    return value;
};

const getTraceContext = () => {
    const span = trace.getSpan(context.active());

    if (!span) {
        return {};
    }

    const spanContext = span.spanContext();

    if (!spanContext) {
        return {};
    }

    return {
        traceId: spanContext.traceId,
        spanId: spanContext.spanId,
    };
};

const buildRecord = (level, message, details = {}) => ({
    timestamp: new Date().toISOString(),
    level,
    service: SERVICE_NAME,
    environment: import.meta.env.MODE || 'development',
    message,
    ...getTraceContext(),
    ...details,
});

const emitStructuredRecord = (level, record) => {
    const sink = originalConsole?.[level] || console[level] || console.log;

    sink(JSON.stringify(record));
};

const createStructuredConsoleMethod = (level, original) => (...args) => {
    const [firstArg, ...restArgs] = args;
    const record = buildRecord(level, typeof firstArg === 'string' ? firstArg : 'application_log', {
        error:
            firstArg instanceof Error ? serializeError(firstArg) : undefined,
        args:
            restArgs.length > 0
                ? restArgs.map((value) => serializeValue(value))
                : undefined,
        data:
            firstArg && typeof firstArg === 'object' && !(firstArg instanceof Error)
                ? serializeValue(firstArg)
                : undefined,
    });

    original(JSON.stringify(record));
};

export const installStructuredConsoleLogging = () => {
    if (consoleInstalled || typeof window === 'undefined') {
        return;
    }

    originalConsole = {
        log: console.log.bind(console),
        info: console.info.bind(console),
        warn: console.warn.bind(console),
        error: console.error.bind(console),
        debug: console.debug ? console.debug.bind(console) : console.log.bind(console),
    };

    console.log = createStructuredConsoleMethod('info', originalConsole.log);
    console.info = createStructuredConsoleMethod('info', originalConsole.info);
    console.warn = createStructuredConsoleMethod('warn', originalConsole.warn);
    console.error = createStructuredConsoleMethod('error', originalConsole.error);
    console.debug = createStructuredConsoleMethod('debug', originalConsole.debug);

    window.__structuredConsoleOriginal = originalConsole;
    consoleInstalled = true;
};

export const frontendLogger = {
    info(message, details = {}) {
        emitStructuredRecord('info', buildRecord('info', message, details));
    },

    warn(message, details = {}) {
        emitStructuredRecord('warn', buildRecord('warn', message, details));
    },

    error(message, details = {}) {
        emitStructuredRecord('error', buildRecord('error', message, details));
    },

    debug(message, details = {}) {
        emitStructuredRecord('debug', buildRecord('debug', message, details));
    },

    http(message, details = {}) {
        emitStructuredRecord('info', buildRecord('info', message, { kind: 'http', ...details }));
    },
};
