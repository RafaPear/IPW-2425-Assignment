/**
 * Maps an application error to an HTTP JSON response with the appropriate status code.
 *
 * @param {object} error - The error object, expected to have at least a 'code' (HTTP status code) and `message` property.
 * @param {object} res - The HTTP response object (Express.js 'res').
 * @returns {object} The HTTP response with the correct status and JSON error message.
 *
 */
export function ErrorMap (error, res) {
    if (!isValidError(error)) {
        return res.status(500).json({ error: 'Internal Server Error' })
    }
    return res.status(error.code).json({ error: error.message })
}

function isValidError(error) {
    return error && error.code && error.message;
}