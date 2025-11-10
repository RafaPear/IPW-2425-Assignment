/**
 * Maps an application error to an HTTP JSON response with the appropriate status code.
 *
 * @param {object} error - The error object, expected to have at least a `code` (HTTP status code) and `message` property.
 * @param {object} res - The HTTP response object (e.g., Express.js `res`).
 * @returns {object} The HTTP response with the correct status and JSON error message.
 *
 */
export function ErrorMap(error, res) {
    switch (error.code) {
        case 400:
            return res.status(400).json({ error: error.message })
        case 401:
            return res.status(401).json({ error: error.message })
        case 402:
            return res.status(402).json({ error: error.message })
        case 403:
            return res.status(403).json({ error: error.message })
        case 404:
            return res.status(404).json({ error: error.message })
        case 500:
        default:
            return res.status(500).json({ error: error.message })
    }
}