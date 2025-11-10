<<<<<<< HEAD
import { apiConfig } from "./apiConfig.js";
=======
import { apiConfig } from "./apiConfig";
import { errorSheet } from "./foccacia-error-sheet.mjs";
>>>>>>> 083023434edfb2ff4dbd34430392464a43c4b5b0

async function getCompetitions() 
{
    try {
        return await fetch(apiConfig.buildURL('competitions'))
    } catch (e) {
        errorSheet.NotFound("Error: Content Not Found", { cause: e })
    }
}

export const fapi = {
    getCompetitions,
}

export default fapi