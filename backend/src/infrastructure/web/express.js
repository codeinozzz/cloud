import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import multer from 'multer';
import { swaggerDocs } from '../swagger/swagger.config.js';
import { getEnvironmentConfig } from '../../config/environment.js';
import logger from '../logger/logger.js';
import { recordHttpRequestMetrics } from '../observability/metrics.js';

const storage = multer.memoryStorage();

/**
 * Configure multer for file uploads
 * @description Multer configuration for image uploads
 */
export const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    },
});

/**
 * Configure CORS options
 * @description Sets up CORS configuration based on environment
 * @returns {object} CORS configuration object
 */
const getCorsOptions = () => {
    const envConfig = getEnvironmentConfig();
    const allowedOrigins = envConfig.corsOrigins;

    return {
        origin: function (origin, callback) {
            console.log('REQUEST_ORIGIN:', origin);
            console.log('NODE_ENV:', envConfig.nodeEnv);
            console.log('RAW_CORS_ORIGINS:', process.env.CORS_ORIGINS);
            console.log('PARSED_CORS_ORIGINS:', allowedOrigins);

            if (!origin) {
                return callback(null, true);
            }

            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                logger.warn('CORS rejected origin', { origin, allowedOrigins });
                callback(new Error(`Origin ${origin} not allowed by CORS`));
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'X-Requested-With',
            'Accept',
            'Origin',
            'traceparent',
            'tracestate',
            'baggage',
        ],
        exposedHeaders: ['Content-Range', 'X-Content-Range'],
        maxAge: 86400,
    };
};

/**
 * Setup Express application
 * @description Configures Express middleware and base routes
 * @param {object} app - Express application instance
 * @returns {void}
 */
const setupExpress = (app) => {
    const envConfig = getEnvironmentConfig();
    const corsOptions = getCorsOptions();

    console.log('NODE_ENV:', envConfig.nodeEnv);
    console.log('RAW_CORS_ORIGINS:', process.env.CORS_ORIGINS);
    console.log('PARSED_CORS_ORIGINS:', envConfig.corsOrigins);

    logger.info('CORS configured', {
        origins: envConfig.corsOrigins,
        originCount: envConfig.corsOrigins.length,
    });

    app.use(cors(corsOptions));

    app.use(
        helmet({
            crossOriginResourcePolicy: { policy: 'cross-origin' },
            crossOriginEmbedderPolicy: false,
        }),
    );

    if (envConfig.nodeEnv !== 'production') {
        app.use(
            morgan((tokens, req, res) => {
                logger.http('http_request', {
                    method: tokens.method(req, res),
                    url: tokens.url(req, res),
                    status: Number.parseInt(tokens.status(req, res) || '0', 10),
                    responseTimeMs: Number.parseFloat(tokens['response-time'](req, res) || '0'),
                    contentLength: tokens.res(req, res, 'content-length'),
                    remoteAddress: tokens['remote-addr'](req, res),
                });

                return null;
            }),
        );
    } else {
        app.use(
            morgan((tokens, req, res) => {
                logger.http('http_request', {
                    method: tokens.method(req, res),
                    url: tokens.url(req, res),
                    status: Number.parseInt(tokens.status(req, res) || '0', 10),
                    responseTimeMs: Number.parseFloat(tokens['response-time'](req, res) || '0'),
                    contentLength: tokens.res(req, res, 'content-length'),
                    remoteAddress: tokens['remote-addr'](req, res),
                });

                return null;
            }),
        );
    }

    app.use((req, res, next) => {
        const startedAt = process.hrtime.bigint();

        res.once('finish', () => {
            const durationMs = Number(process.hrtime.bigint() - startedAt) / 1000000;

            recordHttpRequestMetrics({
                method: req.method,
                route: req.path,
                status: res.statusCode,
                durationMs,
            });
        });

        next();
    });

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    if (envConfig.enableSwagger) {
        swaggerDocs(app);
    }

    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'OK',
            timestamp: new Date().toISOString(),
            environment: envConfig.nodeEnv,
            service: 'neighbor-service',
            supabase: 'connected',
            mongodb: 'connected',
            ably: envConfig.ablyApiKey ? 'configured' : 'not configured',
        });
    });

    app.get('/', (req, res) => {
        const endpoints = {
            health: '/health',
            auth: '/api/auth',
            users: '/api/users',
            categories: '/api/categories',
            products: '/api/products',
            chat: '/api/chat',
            reviews: '/api/reviews',
            sellerRequests: '/api/seller-requests',
            admin: '/api/admin',
        };

        if (envConfig.enableSwagger) {
            endpoints.docs = '/api-docs';
        }

        res.json({
            message: 'NeighborBuy API Service',
            version: '1.0.0',
            environment: envConfig.nodeEnv,
            status: 'running',
            endpoints,
        });
    });
};

export default setupExpress;
