/**
 * Ficheiro que guarda todos os erros da aplicação.
 *
 * Falta Fazer:
 * Client - 400, 401, 403
 * Server - 500
 */

/**
 * Throws an error with optional message and cause.
 * Use it when the server doesn't find the content searched.
 */
function NotFound (cause) {
    throw new Error({ message: 'Error: Content Not Found', code: 404 }, cause)
}

export const errorSheet = {
    NotFound
}

export default errorSheet