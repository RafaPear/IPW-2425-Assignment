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
    throw {
        code: 404,
        message: 'Error: Content Not Found',
        cause: cause
    }
}

function BadRequest (cause) {
    throw {
        code: 400,
        message: 'Error: Bad Request',
        cause: cause
    }
}

function Unauthorized (cause) {
    throw {
        code: 401,
        message: 'Error: Unauthorized',
        cause: cause
    }
}

function Forbidden (cause) {
    throw {
        code: 403,
        message: 'Error: Forbidden',
        cause: cause
    }
}

function InternalServerError (cause) {
    throw {
        code: 500,
        message: 'Error: Internal Server Error',
        cause: cause
    }
}

export const errorSheet = {
    NotFound,
    BadRequest,
    Unauthorized,
    Forbidden,
    InternalServerError
}

export default errorSheet