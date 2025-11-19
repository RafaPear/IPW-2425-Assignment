import { apiConfig } from "./foccacia-api-config.js";
import { errorSheet } from "./foccacia-error-sheet.mjs";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const API_KEY = process.env.FOOTBALL_API_KEY;

async function getCompetitions() {
    const url = apiConfig.buildURL("competitions");
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,
        },
    });
    if (!response.ok) {
        errorSheet.InternalServerError(`Error fetching competitions: ${response.json}`);
    }
    const data = await response.json();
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
    if (!response.ok) {
        errorSheet.InternalServerError(
            `Error fetching teams: ${response.json}`
        );
    }
    const dataJson = await response.json();
    const teamsData = dataJson.teams.map((team) => ({
        name: team.name,
        country: team.area.name,
        players: team.squad.map((player) => ({
            name: player.name,
            position: player.position,
        })),
    }));
    return teamsData;
}

export const fapi = {
    getCompetitions,
    getTeams,
};

export default fapi;
