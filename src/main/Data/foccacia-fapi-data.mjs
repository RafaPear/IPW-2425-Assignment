import dotenv from "dotenv";
import { errorSheet } from "../error/foccacia-error.mjs";

dotenv.config({ quiet: true });

const API_KEY = process.env.FOOTBALL_API_KEY;
const isDev = process.env.NODE_ENV === "development";

const requestsPerMinute = 12;
const lastRequestTimestamps = [];

const cacheState = {
    competitions: null,
    lastCompetitionsFetch: 0
};
const teamsCache = new Map(); // Cache for teams per competition/year
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour cache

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
        
        team: function ({ id }) {
            if (!id) {
                errorSheet.BadRequest("<id> parameter is required.", "apiConfig.endPoints.team");
            }
            return `teams/${id}`
        }
    },
}

/**
 * Checks if the API rate limit has been exceeded.
 * Throws a TooManyRequests error if the limit is reached.
 */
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

/**
 * Updates the rate limit tracker by adding the current timestamp.
 */
function updateRateLimit() {
    const currentTime = Date.now();
    lastRequestTimestamps.push(currentTime);
}

/**
 * Fetches the list of available competitions from the external API.
 * Uses in-memory caching to reduce API calls.
 * 
 * @returns {Promise<Array<{code: string, name: string}>>} List of competitions
 */
async function getCompetitions() {
    if (cacheState.competitions && (Date.now() - cacheState.lastCompetitionsFetch < CACHE_DURATION)) {
        return cacheState.competitions;
    }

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
        area: competition.area,
        emblem: competition.emblem,
    })).sort((a, b) => a.name.localeCompare(b.name));

    cacheState.competitions = simplifiedData;
    cacheState.lastCompetitionsFetch = Date.now();
    
    return simplifiedData;
}

/**
 * Fetches teams for a specific competition and season.
 * 
 * @param {string} competitionCode - The unique code of the competition
 * @param {number} year - The season year
 * @returns {Promise<Array>} List of teams with their players
 */
async function getTeams(competitionCode, year) {
    const cacheKey = `${competitionCode}-${year}`;
    if (teamsCache.has(cacheKey) && (Date.now() - teamsCache.get(cacheKey).timestamp < CACHE_DURATION)) {
        return teamsCache.get(cacheKey).data;
    }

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
        id: team.id,
        name: team.name,
        shortName: team.shortName,
        tla: team.tla,
        crest: team.crest || team.crestUrl,
        address: team.address,
        website: team.website,
        founded: team.founded,
        venue: team.venue,
        area: {
            name: team.area.name,
            flag: team.area.flag
        },
        players: (team.squad || []).map((player) => ({
            id: player.id,
            name: player.name,
            position: player.position,
            dateOfBirth: player.dateOfBirth,
            nationality: player.nationality,
            currentTeam: { id: team.id, name: team.name },
        })).sort((a, b) => a.name.localeCompare(b.name)),
    })).sort((a, b) => a.name.localeCompare(b.name));

    teamsCache.set(cacheKey, {
        timestamp: Date.now(),
        data: teamsData
    });

    return teamsData;
}

/**
 * Fetches details for a specific team.
 * 
 * @param {number} teamId - The unique ID of the team
 * @returns {Promise<Object>} Team details with squad
 */
async function getTeam(teamId) {
    const url = apiConfig.buildURL("team", { id: teamId });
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
            `Error fetching team ${teamId}`,
            dataJson.message,
            "fapi.getTeam"
        );
    }

    const team = dataJson;

    return {
        id: team.id,
        name: team.name,
        shortName: team.shortName,
        tla: team.tla,
        crest: team.crest || team.crestUrl,
        address: team.address,
        website: team.website,
        founded: team.founded,
        venue: team.venue,
        clubColors: team.clubColors,
        area: {
            name: team.area.name,
            flag: team.area.flag
        },
        coach: team.coach ? {
            id: team.coach.id,
            name: team.coach.name,
            nationality: team.coach.nationality
        } : null,
        runningCompetitions: team.runningCompetitions,
        players: (team.squad || []).map((player) => ({
            id: player.id,
            name: player.name,
            position: player.position,
            dateOfBirth: player.dateOfBirth,
            nationality: player.nationality,
            shirtNumber: player.shirtNumber
        })).sort((a, b) => {
            // Sort by position (GK, DF, MF, FW) then name? Or just name. 
            // User asked for alphabetical order for players generally, so by name.
            return a.name.localeCompare(b.name);
        }),
    };
}

function clearCache() {
    cacheState.competitions = null;
    cacheState.lastCompetitionsFetch = 0;
    teamsCache.clear();
    lastRequestTimestamps.length = 0;
}

export const fapi = {
    getCompetitions,
    getTeams,
    getTeam,
    clearCache
};

export default fapi;
export { apiConfig };