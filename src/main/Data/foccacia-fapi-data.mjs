import { apiConfig } from "./foccacia-api-config.js";
import { errorSheet } from "./foccacia-error-sheet.mjs";

const API_KEY = process.env.FOOTBALL_API_KEY;

async function getCompetitions ()
{
    try {
        const data = await fetch(apiConfig.buildURL('competitions'))
        const simplifiedData = data.competitions.map( competition => ({
            code: competition.code,
            name: competition.name
        }))
        return simplifiedData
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
        const url = apiConfig.buildURL('teams', { competitionCode, year })
        const data = await fetch(url, {
            headers: {
                'X-Auth-Token': API_KEY
            }
        })
        const teamsData = data.teams.map( team => ({
            name: team.name,
            country: team.area.name,
        }))
        const allData = teamsData.squad.map( player => ({
            name: player.name,
            position: player.position
        }))
        return allData
        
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