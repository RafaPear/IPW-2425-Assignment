import error from "../error/foccacia-error.mjs";
import webApi from "../services/foccacia-logic.mjs";
import dotenv from "dotenv";

dotenv.config({ quiet: true });
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (!ADMIN_TOKEN || ADMIN_TOKEN.length === 0) {
    console.warn("WARNING: ADMIN_TOKEN is not set. Admin routes will be unsecured.");
}

function isValidString(value) {
    return value && typeof value === "string" && value.length > 0
}

function isValidNumber(value) {
    return value && typeof value === "number" && !isNaN(value) && isFinite(value);
}

function isUsernameValid(username) {
    const regex = /^[a-zA-Z0-9_ ]+$/;
    return (
        isValidString(username) &&
        username.length <= 30 &&
        regex.test(username)
    );
}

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
 * Example: limit the output of this computation to between 0 and 255
 * (x * 255).clamp(0, 255)
 *
 * @param {Number} min The lower boundary of the output range
 * @param {Number} max The upper boundary of the output range
 * @returns A number in the range [min, max]
 * @type Number
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
};

function parseAuthToken(req) {
    const raw = req.headers.authorization;
    const token = raw.replace("Bearer ", "").trim();
    logInfo(`Parsed token: ${token}`, "parseAuthToken");
    return token;
}

function adminAuthMiddleware(req, res, next) {
    const token = parseAuthToken(req);
    if (ADMIN_TOKEN.length == 0 || token !== ADMIN_TOKEN) {
        res.status(401).send("Unauthorized");
    } else {
        next();
    }
}

async function userAuthMiddleware(req, res, next) {
    try {
        const token = parseAuthToken(req);
        const authenticated = await webApi.authUser(token);
        if (authenticated) {
            next();
        } 
        else if (ADMIN_TOKEN.length > 0 && token === ADMIN_TOKEN) {
            next();
        } 
        else {
            res.status(401).send("Unauthorized");
        }
    } catch (err) {
        utils.logError(`Error in userAuthMiddleware: ${err.message}`, "userAuthMiddleware");
        error.ErrorMap(
            err, 
            res,
            400,
            "Bad Request",
            "Invalid or missing authentication parameters"
        );
    }
}

function logWarning(message, method = null) {
    if (method) {
        console.warn(`[WARNING] (${method}) - ${message}`);
    } else {
        console.warn(`[WARNING] ${message}`);
    }
}

function logInfo(message, method = null) {
    if (method) {
        console.log(`[INFO] (${method}) - ${message}`);
    } else {
        console.log(`[INFO] ${message}`);
    }
}

function logError(message, method = null) {
    if (method) {
        console.error(`[ERROR] (${method}) - ${message}`);
    } else {
        console.error(`[ERROR] ${message}`);
    }
}

export const utils = {
    isValidString,
    isValidNumber,
    isUsernameValid,
    isValidPlayer,
    adminAuthMiddleware,
    userAuthMiddleware,
    clamp,
    parseAuthToken,
    logWarning,
    logInfo,
    logError,
};

export default utils;