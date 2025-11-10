/**
 * Ficheiro que guarda todos os erros da aplicação.
 *
 * Client - 400, 401, 403, 404
 * Server - 500
 */



/**
 * Throws an error with optional message and cause.
 * Use it when the server doesn't find the content searched.
 */
function NotFound(message, cause) {
    throw new Error(message, cause)
}

export const errorSheet = {
    NotFound
}

export default errorSheet