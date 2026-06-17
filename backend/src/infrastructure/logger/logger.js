import winston from 'winston';
import { context, trace } from '@opentelemetry/api';

const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

const enrichWithTraceContext = winston.format((info) => {
    const span = trace.getSpan(context.active());

    if (span) {
        const spanContext = span.spanContext();

        if (spanContext?.traceId) {
            info.traceId = spanContext.traceId;
        }

        if (spanContext?.spanId) {
            info.spanId = spanContext.spanId;
        }
    }

    return info;
});

const format = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    enrichWithTraceContext(),
    winston.format.json(),
);

const transports = [new winston.transports.Console()];

if (process.env.NODE_ENV !== 'test') {
    transports.push(
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            format,
        }),

        new winston.transports.File({
            filename: 'logs/combined.log',
            format,
        }),
    );
}

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'error' : 'debug'),
    levels,
    format,
    transports,
    silent: process.env.NODE_ENV === 'test',
    exitOnError: false,
});

logger.stream = {
    write(message) {
        logger.http(message.trim());
    },
};

export const log = {
    error: (message, meta = {}) => {
        logger.error(message, meta);
    },

    warn: (message, meta = {}) => {
        logger.warn(message, meta);
    },

    info: (message, meta = {}) => {
        logger.info(message, meta);
    },

    http: (message, meta = {}) => {
        logger.http(message, meta);
    },

    debug: (message, meta = {}) => {
        logger.debug(message, meta);
    },
};

export default logger;
