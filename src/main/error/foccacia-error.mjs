/**
 * File that contains error functions, with each throwing an error
 * with an internal message and code, and an optional cause.
 */

/**
 * 400
 * Use it when the external api doesn't find the content searched.
 */
function BadRequest(cause) {
    createError(400, "Error: Bad Request", cause);
}

/**
 * 401
 * Use it when the external api doesn't find the content searched.
 */
function Unauthorized(cause) {
    createError(401, "Error: Unauthorized", cause);
}

/**
 * 403
 * Use it when the external api doesn't find the content searched.
 */
function Forbidden(cause) {
    createError(403, "Error: Forbidden", cause);
}

/**
 * 404
 * Use it when the external api doesn't find the content searched.
 */
function NotFound(cause) {
    createError(404, "Error: Not Found", cause);
}

/** 409
 * Use it when the external api doesn't find the content searched.
 */
function Conflict(cause) {
    createError(409, "Error: Conflict", cause);
}

/** 429
 * Use it when the external api doesn't find the content searched.
 */
function TooManyRequests(cause) {
    createError(429, "Error: Too Many Requests", cause);
}

/**
 * 500
 * Use it when the external api doesn't find the content searched.
 */
function InternalServerError(cause) {
    createError(500, "Error: Internal Server Error", cause);
}

/** 501
 * Use it when the external api doesn't find the content searched.
 */
function NotImplemented(cause) {
    createError(501, "Error: Not Implemented", cause);
}

function createError(code, message, cause) {
    throw {
        code: code,
        message: message,
        cause: cause,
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
export function ErrorMap(error, res, fallbackCode = 500, fallbackMessage = "Internal Server Error", fallbackCause = "") {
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
export function wrap(handler) {
    return async function (req, res, next) {
        try {
            return await handler(req, res, next);
        } catch (err) {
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
};

export default errorSheet;
