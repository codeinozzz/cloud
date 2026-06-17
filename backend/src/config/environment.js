/**
 * Environment configuration
 * @description Centralized configuration for different environments
 */

const parseCorsOrigins = () =>
    process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',')
              .map((origin) => origin.trim())
              .filter(Boolean)
        : [];

const environments = {
    local: {
        apiUrl: 'http://localhost:3000',
        uiUrl: 'http://localhost:8080',
        enableSwagger: true,
        logLevel: 'debug',
    },
    development: {
        apiUrl: 'https://apidev-neighborbuy.devops.jala.university',
        uiUrl: 'https://dev-neighborbuy.devops.jala.university',
        enableSwagger: true,
        logLevel: 'debug',
    },
    production: {
        apiUrl: 'https://api-neighborbuy.devops.jala.university',
        uiUrl: 'https://neighborbuy.devops.jala.university',
        enableSwagger: false,
        logLevel: 'error',
    },
    test: {
        apiUrl: 'http://localhost:5000',
        uiUrl: 'http://localhost:3000',
        enableSwagger: false,
        logLevel: 'silent',
    },
};

/**
 * Get current environment configuration
 * @returns {object} Environment configuration
 */
const getEnvironmentConfig = () => {
    const env = process.env.NODE_ENV || 'development';
    const config = environments[env];

    if (!config) {
        throw new Error(`Unknown environment: ${env}`);
    }

    return {
        ...config,
        nodeEnv: env,
        corsOrigins: parseCorsOrigins(),
        port: parseInt(process.env.PORT || '3000', 10),
        // Database
        dbUrl: process.env.DB_URL,
        // Supabase
        supabaseUrl: process.env.SUPABASE_URL,
        supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
        supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'NeighborBuy',
        // Ably
        ablyApiKey: process.env.ABLY_API_KEY,
    };
};

/**
 * Validate required environment variables
 * @throws {Error} If required variables are missing
 */
const validateEnvironment = () => {
    const required = [
        'DB_URL',
        'SUPABASE_URL',
        'SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY',
        'ABLY_API_KEY',
    ];

    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
};

export { getEnvironmentConfig, validateEnvironment };
