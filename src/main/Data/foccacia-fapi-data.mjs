import { apiConfig } from "./foccacia-api-config.mjs";
import error from "../error/foccacia-error.mjs";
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
    const data = await response.json();
    if (!response.ok) {
        error.createError(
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
        error.createError(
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
