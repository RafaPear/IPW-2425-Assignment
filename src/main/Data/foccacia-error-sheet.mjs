/**
 * File that contains error functions, with each throwing an error 
 * with an internal message and code, and an optional cause.
 */


/**
 * 400
 * Use it when the external api doesn't find the content searched.
*/
function BadRequest (cause) {
    createError(400, 'Error: Bad Request', cause)
}


/**
 * 401
 * Use it when the external api doesn't find the content searched.
 */
function Unauthorized (cause) {
    createError(401, 'Error: Unauthorized', cause)
}

/**
 * 403
 * Use it when the external api doesn't find the content searched.
*/
function Forbidden (cause) {
    createError(403, 'Error: Forbidden', cause)
}


/**
 * 404
 * Use it when the external api doesn't find the content searched.
 */
function NotFound (cause) {
    createError(404, 'Error: Not Found', cause)
}

/**
 * 500
 * Use it when the external api doesn't find the content searched.
*/
function InternalServerError (cause) {
    createError(500, 'Error: Internal Server Error', cause)
}

function createError (code, message, cause) {
    throw {
        code: code,
        message: message,
        cause: cause
    }
}

export const errorSheet = {
    NotFound,
    BadRequest,
    Unauthorized,
    Forbidden,
    InternalServerError,
    createError
}

export default errorSheet