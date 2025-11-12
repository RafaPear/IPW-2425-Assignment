/**
 * Maps an application error to an HTTP JSON response with the appropriate status code.
 *
 * @param {object} error - The error object, expected to have at least a `code` (HTTP status code) and `message` property.
 * @param {object} res - The HTTP response object (e.g., Express.js `res`).
 * @returns {object} The HTTP response with the correct status and JSON error message.
 *
 */
export function ErrorMap(error, res) {
    return res.status(error.code).json({ error: error.message })
}