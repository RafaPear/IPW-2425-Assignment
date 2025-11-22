import error from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const API_KEY = process.env.FOOTBALL_API_KEY;


/**
 * Provides base URL and endpoint builders for accessing football data.
 * buildURL function constructs full API URLs based on endpoint and parameters.
 * @module apiConfig
 */
const apiConfig = {
    /**
     * Builds the full API URL for a given endpoint and parameters.
     * 
     * @param {string} endPoint - The endpoint identifier.
     * @param {Object} params - Parameters required to build the URL.
     * @returns {string} - The full API URL.
     * @throws Will throw an error if the endpoint is not found or required parameters are missing.
     */
    buildURL(endPoint, params = {}) {
        const path = this.endPoints[endPoint]

        if (!path) errorSheet.NotFound(`Endpoint ${endPoint} not found`, "apiConfig.buildURL");
        
        return this.baseUrl + path(params)
    },

    baseUrl: "http://api.football-data.org/v4/",

    endPoints: {
        competitions: ({ competitionCode }) => {
            return competitionCode ? `competitions/${competitionCode}/` : "competitions/"
        },

        teams: function ({ competitionCode, year }) 
        {
            if (!competitionCode) {
                errorSheet.BadRequest("<competitionCode> parameter is required.", "apiConfig.endPoints.teams");
            }
            if (!year) {
                errorSheet.BadRequest("<year> parameter is required.", "apiConfig.endPoints.teams");
            }
            const base = apiConfig.endPoints.competitions({ competitionCode })
            return `${base}teams?season=${year}`
        },
    },
}


async function getCompetitions() {
    const url = apiConfig.buildURL("competitions");
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,
        },
    });
    const data =  {}//// await response.json();
    if (!response.ok) {
        error.throwError(
            response.status, 
            `Error fetching competitions`,
            data.message,
            "fapi.getCompetitions"
        );
    }

    const simplifiedData = data.competitions.map((competition) => ({
        code: competition.code,
        name: competition.name,
    }));
    return simplifiedData;
}

async function getTeams(competitionCode, year) {
    const url = apiConfig.buildURL("teams", { competitionCode, year });
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,
        },
    });
    const dataJson = await response.json();
    if (!response.ok) {
        error.throwError(
            response.status, 
            `Error fetching teams`,
            dataJson.message,
            "fapi.getTeams"
        );
    }
    const teamsData = dataJson.teams.map((team) => ({
        name: team.name,
        country: team.area.name,
        players: team.squad.map((player) => ({
            id: player.id,
            name: player.name,
            position: player.position,
            dateOfBirth: player.dateOfBirth,
            nationality: player.nationality,
            currentTeam: { id: team.id, name: team.name },
        })),
    }));
    return teamsData;
}

export const fapi = {
    getCompetitions,
    getTeams,
};

export default fapi;
