/**
 * Centralized application configuration
 * All environment variables are loaded and validated here
 *
 * @module app-config
 */

import dotenv from "dotenv";

dotenv.config({quiet: true});

/**
 * Application configuration object
 */
const config = {
    // Server configuration
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Data storage configuration
    DATA_SOURCE: process.env.DATA || 'mem',
    DB_HOST: process.env.DB_HOST,

    // Session configuration
    SESSION_SECRET: process.env.SESSION_SECRET || 'foccacia-session-secret',

    // Validation constants
    USERNAME_MAX_LENGTH: 30,
    ONE_DAY_IN_MS: 1000 * 60 * 60 * 24,
};

export default config;

