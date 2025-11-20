import { apiConfig } from "./foccacia-api-config.mjs";
import { errorSheet } from "../error/foccacia-error.mjs";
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

async function getPerson(id) {
    const url = apiConfig.buildURL("person", { id });
    const response = await fetch(url, {
        headers: {
            "X-Auth-Token": API_KEY,    
        },
    });
    if (!response.ok) {
        errorSheet.InternalServerError(`Error fetching person: ${response.json}`);
    }
    const data = await response.json();
    return data;
}

export const fapi = {
    getCompetitions,
    getTeams,
    getPerson,
};

export default fapi;
