/**
 * Ficheiro que guarda todos os erros da aplicação.
 *
 * Falta Fazer:
 * Client - 400, 401, 403
 * Server - 500
 */

/**
 * File that contains error functions, with each throwing an error 
 * with an internal message and code, and an optional cause.
 */

/**
 * 404
 * Use it when the external api doesn't find the content searched.
 */
function NotFound (cause) {
    throw new Error({ code: 404, message: 'Error: Content Not Found'}, cause)
}

/**
 * 500
 * Use it when the external api has bugged or an unhandled exception.
 */
function ServerError (cause) {
    throw new Error({ code: 500, message: 'Error: External API Error'}, cause)
}

export const errorSheet = {
    NotFound,
    ServerError
}

export default errorSheet