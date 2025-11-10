/**
 * 
 * @param {string} error erro
 * @returns A json file.
 */
export function ErrorMap(error)
{
    const resp = {}
    switch (error.code) {
        case 404:
            return resp.status(404).json(error.message)
        case 500: 
        default:
            return resp.status(500).json(error.message)
    }
}