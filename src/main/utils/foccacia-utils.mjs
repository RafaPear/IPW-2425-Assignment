/**
 * Utility functions for validation, logging, and token parsing.
 *
 * @module foccacia-utils
 */

import error from "../error/foccacia-error.mjs";
import dotenv from "dotenv";

dotenv.config({quiet: true});

// Constants
const USERNAME_MAX_LENGTH = 30;
const USERNAME_REGEX = /^[a-zA-Z0-9_ ]+$/;

/**
 * Validates if a value is a non-empty string.
 *
 * @param {any} value - The value to validate.
 * @returns {boolean} - True if the value is a valid string, false otherwise.
 */
function isValidString(value) {
    return value && typeof value === "string" && value.length > 0;
}

/**
 * Validates if a value is a valid number.
 *
 * @param {any} value - The value to validate.
 * @returns {boolean} - True if the value is a valid number, false otherwise.
 */
function isValidNumber(value) {
    return typeof value === "number" && !isNaN(value) && isFinite(value);
}

/**
 * Validates if a username is valid.
 *
 * @param {string} username - The username to validate.
 * @returns {boolean} - True if the username is valid, false otherwise.
 */
function isUsernameValid(username) {
    return (
        isValidString(username) &&
        username.length <= USERNAME_MAX_LENGTH &&
        USERNAME_REGEX.test(username)
    );
}

/**
 * Validates if a player object is valid.
 *
 * @param {Object} player - The player object to validate.
 * @returns {boolean} - True if the player object is valid, false otherwise.
 */
function isValidPlayer(player) {
    return (
        player &&
        isValidNumber(player.id) &&
        isValidString(player.name) &&
        isValidNumber(player.teamId) &&
        isValidString(player.teamName) &&
        isValidString(player.position) &&
        isValidString(player.nationality) &&
        isValidNumber(player.age)
    );
}

/**
 * Returns a number whose value is limited to the given range.
 *
 * @param {number} value - The value to clamp.
 * @param {number} min - The lower boundary of the range.
 * @param {number} max - The upper boundary of the range.
 * @returns {number} - A number in the range [min, max].
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Parses the authorization token from the request headers.
 *
 * @param {Object} req - The HTTP request object.
 * @returns {string} - The parsed token.
 */
function parseAuthToken(req) {
    const raw = req.headers.authorization;
    if (!raw || !raw.startsWith("Bearer ")) {
        error.Unauthorized("Authorization header is missing or invalid", "utils.parseAuthToken");
    }
    const token = raw.replace("Bearer ", "").trim();
    if (!isValidString(token)) {
        error.Unauthorized("Parsed token is invalid", "utils.parseAuthToken");
    }
    return token;
}

/**
 * Logs a warning message.
 * @param {string} message - The warning message to log.
 * @param {string} [method=''] - The method where the warning occurred.
 */
function logWarning(message, method = '') {
    console.warn(`[WARNING]${method ? ` (${method})` : ''} ${method ? '- ' : ''}${message}`);
}

/**
 * Logs an informational message.
 * @param {string} message - The informational message to log.
 * @param {string} [method=''] - The method where the log occurred.
 */
function logInfo(message, method = '') {
    console.log(`[INFO]${method ? ` (${method})` : ''} ${method ? '- ' : ''}${message}`);
}

/**
 * Logs an error message.
 * @param {string} message - The error message to log.
 * @param {string} [method=''] - The method where the error occurred.
 */
function logError(message, method = '') {
    console.error(`[ERROR]${method ? ` (${method})` : ''} ${method ? '- ' : ''}${message}`);
}

/**
 * Logs a critical error message.
 * @param {string} message - The critical error message to log.
 * @param {string} [method=''] - The method where the critical error occurred.
 */
function logCritical(message, method = '') {
    console.error(`[CRITICAL]${method ? ` (${method})` : ''} ${method ? '- ' : ''}${message}`);
}

/**
 * Validates a player object for builder functions.
 * @param {number} playerId
 * @param {string} playerName
 * @param {number} teamId
 * @param {string} teamName
 * @param {string} position
 * @param {string} nationality
 * @param {number} age
 * @param {Object} errorSheet - Error handler object
 */
function validatePlayerFields(playerId, playerName, teamId, teamName, position, nationality, age, errorSheet) {
    if (typeof playerId !== "number" || playerId <= 0) {
        errorSheet.InternalServerError(`Invalid playerId ${playerId}`, "data.playerObjectBuilder");
    }
    if (!isValidString(playerName)) {
        errorSheet.InternalServerError(`Invalid playerName ${playerName}`, "data.playerObjectBuilder");
    }
    if (typeof teamId !== "number" || teamId <= 0) {
        errorSheet.InternalServerError(`Invalid teamId ${teamId}`, "data.playerObjectBuilder");
    }
    if (!isValidString(teamName)) {
        errorSheet.InternalServerError(`Invalid teamName ${teamName}`, "data.playerObjectBuilder");
    }
    if (!isValidString(position)) {
        errorSheet.InternalServerError(`Invalid position ${position}`, "data.playerObjectBuilder");
    }
    if (!isValidString(nationality)) {
        errorSheet.InternalServerError(`Invalid nationality ${nationality}`, "data.playerObjectBuilder");
    }
    if (typeof age !== "number" || age <= 0) {
        errorSheet.InternalServerError(`Invalid age ${age}`, "data.playerObjectBuilder");
    }
}

export const utils = {
    isValidString,
    isValidNumber,
    isUsernameValid,
    isValidPlayer,
    clamp,
    parseAuthToken,
    logWarning,
    logInfo,
    logError,
    logCritical,
    validatePlayerFields,
};

export default utils;