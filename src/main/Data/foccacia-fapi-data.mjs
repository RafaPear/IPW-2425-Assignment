import { apiConfig } from "./foccacia-api-config.js";
import { errorSheet } from "./foccacia-error-sheet.mjs";

async function getCompetitions ()
{
    try {
        const data = await fetch(apiConfig.buildURL('competitions'))
        // TODO: For each competition it must return the code and name.

    } catch (err) {
        if (err.errorCode == 404) {
            errorSheet.NotFound({ cause: err })
        } else {
            errorSheet.ServerError({ cause: err })
        }
    }
}

async function getTeams (competitionCode, year)
{
    try {
        const data = await fetch(apiConfig.buildURL('teams', { competitionCode, year }))
        // TODO: For each team, it must contain the team name, country and the name and position for all its players.
        
    } catch (err) {
        if (err.errorCode == 400) {
            errorSheet.BadRequest({ cause: err })
        } else if (err.errorCode == 404) {
            errorSheet.NotFound({ cause: err })
        } else {
            errorSheet.ServerError({ cause: err })
        }
    }
}

export const fapi = {
    getCompetitions,
    getTeams
}

export default fapi