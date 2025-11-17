import { apiConfig } from "./apiConfig.js";
import { errorSheet } from "./foccacia-error-sheet.mjs";

async function getCompetitions()
{
    try {
        return await fetch(apiConfig.buildURL('competitions'))
    } catch (e) {
        if (e.errorCode == 404) {
            errorSheet.NotFound({ cause: e })
        } else {
            errorSheet.ServerError({ cause: e})
        }
    }
}

async function getTeams()
{
    
}

export const fapi = {
    getCompetitions,
    getTeams
}

export default fapi