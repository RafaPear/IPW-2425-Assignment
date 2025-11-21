import utils from "../utils/foccacia-utils.mjs";
/**
 * File that contains error functions, with each throwing an error
 * with an internal message and code, and an optional cause.
 */

/**
 * 400
 * Used when the client sends a malformed request.
 */
function BadRequest(cause, method) {
    createError(400, "Error: Bad Request", cause, method);
}

/**
 * 401
 * Used when the client is not authorized to perform the requested action.
 */
function Unauthorized(cause, method) {
    createError(401, "Error: Unauthorized", cause, method);
}

/**
 * 403
 * Used when the client is forbidden from accessing the requested resource.
 */
function Forbidden(cause, method) {
    createError(403, "Error: Forbidden", cause, method);
}

/**
 * 404
 * Used when the requested resource could not be found.
 */
function NotFound(cause, method) {
    createError(404, "Error: Not Found", cause, method);
}

/** 409
 * Used when there is a conflict with the current state of the resource.
 */
function Conflict(cause, method) {
    createError(409, "Error: Conflict", cause, method);
}

/** 429
 * Used when the client has sent too many requests in a given amount of time.
 */
function TooManyRequests(cause, method) {
    createError(429, "Error: Too Many Requests", cause, method);
}

/**
 * 500
 * Used when the server encounters an unexpected condition that prevents it 
 * from fulfilling the request.
 */
function InternalServerError(cause, method) {
    createError(500, "Error: Internal Server Error", cause, method);
}

/** 501
 * Used when the server does not support the functionality required to 
 * fulfill the request.
 */
function NotImplemented(cause, method) {
    createError(501, "Error: Not Implemented", cause, method);
}

function createError(code, message, cause, method) {
    throw {
        code: code,
        message: message,
        cause: cause,
        method: method || null,
    };
}

/**
 * Maps an application error to an HTTP JSON response with the appropriate status code.
 *
 * @param {object} error - The error object, expected to have at least a 'code' (HTTP status code) and `message` property.
 * @param {object} res - The HTTP response object (Express.js 'res').
 * @returns {object} The HTTP response with the correct status and JSON error message.
 *
 */
function ErrorMap(error, res, fallbackCode = 500, fallbackMessage = "Internal Server Error", fallbackCause = "") {
    if (!isValidError(error)) {
        return res.status(fallbackCode).json({ error: fallbackMessage, cause: fallbackCause });
    }
    return res
        .status(error.code)
        .json({ error: error.message, cause: error.cause });
}

function isValidError(error) {
    return (
        error &&
        typeof error.code === "number" &&
        typeof error.message === "string"
    );
}

/**
 * Wrap an async route handler so you don't need try/catch in every handler.
 * The wrapped function will call the handler and, on rejection, delegate
 * to `ErrorMap(err, res)` so errors are converted to HTTP responses.
 *
 * @param {function} handler - The async route handler function.
 * @param {object} req - The HTTP request object (Express.js 'req').
 * @param {object} res - The HTTP response object (Express.js 'res').
 * @param {function} next - The next middleware function in the Express.js chain.
 * @returns {function} The wrapped handler function that handles errors.
 */
function wrap(handler) {
    return async function (req, res, next) {
        try {
            utils.logInfo(`Handling ${req.method} ${req.url}`, handler.name);
            const got = await handler(req, res, next);
            utils.logInfo(`Handled request and got ${got}`, handler.name);
            return got;
        } catch (err) {
            utils.logError(`Error in ${req.method} ${req.url}: ${err.message}: ${err.cause}`, err.method || handler.name);
            return ErrorMap(err, res);
        }
    };
}

export const errorSheet = {
    NotFound,
    BadRequest,
    Unauthorized,
    Forbidden,
    InternalServerError,
    Conflict,
    TooManyRequests,
    createError,
    NotImplemented,
    ErrorMap,
    wrap,
};

export default errorSheet;
