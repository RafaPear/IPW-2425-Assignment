/**
 * File that contains error functions, with each throwing an error 
 * with an internal message and code, and an optional cause.
 */


/**
 * 400
 * Use it when the external api doesn't find the content searched.
*/
function BadRequest (cause) {
    throw {
        code: 400,
        message: 'Error: Bad Request',
        cause: cause
    }
}

/**
 * 401
 * Use it when the external api doesn't find the content searched.
 */
function Unauthorized (cause) {
    throw {
        code: 401,
        message: 'Error: Unauthorized',
        cause: cause
    }
}

/**
 * 403
 * Use it when the external api doesn't find the content searched.
*/
function Forbidden (cause) {
    throw {
        code: 403,
        message: 'Error: Forbidden',
        cause: cause
    }
}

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

/**
 * 500
 * Use it when the external api doesn't find the content searched.
*/
function InternalServerError (cause) {
    throw {
        code: 500,
        message: 'Error: Internal Server Error',
        cause: cause
    }
}

/**
 * 500
 * Use it when the external api doesn't find the content searched.
*/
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
    InternalServerError,
    EndpointNotFound
}

export default errorSheet