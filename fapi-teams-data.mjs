import { apiConfig } from "./apiConfig.js";
import { errorSheet } from "./foccacia-error-sheet.mjs";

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