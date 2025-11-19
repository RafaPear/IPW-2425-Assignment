import { ErrorMap } from './foccacia-error-map.mjs';

/**
 * Wrap an async route handler so you don't need try/catch in every handler.
 * The wrapped function will call the handler and, on rejection, delegate
 * to `ErrorMap(err, res)` so errors are converted to HTTP responses.
 * 
 * @param {function} handler - The async route handler function.
 * @param {object} req - The HTTP request object (Express.js 'req').
 * @param {object} res - The HTTP response object (Express.js 'res').
 * @returns {function} The wrapped handler function that handles errors.
 */
export function wrap (handler) {
    return async function (req, res) {
        try {
            await handler(req, res);
        } catch (err) {
            return ErrorMap(err, res);
        }
    };
}
