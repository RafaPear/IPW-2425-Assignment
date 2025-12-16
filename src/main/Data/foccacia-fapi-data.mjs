import dotenv from "dotenv";
import { errorSheet } from "../error/foccacia-error.mjs"; // ✅ CORRIGIDO

dotenv.config({ quiet: true });

const API_KEY = process.env.FOOTBALL_API_KEY;
const isDev = process.env.NODE_ENV === "development";

const requestsPerMinute = 10;
const lastRequestTimestamps = [];

const apiConfig = {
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

        teams: function ({ competitionCode, year }) {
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

function checkRateLimit() {
    const currentTime = Date.now();
    const oneMinuteAgo = currentTime - 60000;
    while (lastRequestTimestamps.length > 0 && lastRequestTimestamps[0] < oneMinuteAgo) {
        lastRequestTimestamps.shift();
    }
    if (lastRequestTimestamps.length >= requestsPerMinute) {
        errorSheet.TooManyRequests(`Server is handling too many requests. Please try again later.`, "fapi.getCompetitions");
    }
}

function updateRateLimit() {
    if (isDev) return;
    const currentTime = Date.now();
    lastRequestTimestamps.push(currentTime);
}

async function getCompetitions() {
    const url = apiConfig.buildURL("competitions");
    checkRateLimit();
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,
        },
    });
    updateRateLimit();
    const data = await response.json();
    if (!response.ok) {
        errorSheet.throwError(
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
    checkRateLimit();
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,
        },
    });
    updateRateLimit();
    const dataJson = await response.json();
    if (!response.ok) {
        errorSheet.throwError(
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
export { apiConfig };