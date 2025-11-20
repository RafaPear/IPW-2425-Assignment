import fapi from "../Data/foccacia-fapi-data.mjs";
import memData from "../Data/foccacia-mem-data.mjs";
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

async function getCompetitions() {
    return await fapi.getCompetitions();
}

async function getTeams(competitionCode, year) {
    if (!utils.isValidString(competitionCode)) {
        errorSheet.BadRequest(`Invalid competitionCode ${competitionCode}`);
    }
    if (!utils.isValidNumber(year) || year <= 0) {
        errorSheet.BadRequest(`Invalid year ${year}`);
    }
    return await fapi.getTeams(competitionCode, year);
}

async function createUser(user, token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`);
    }
    if (!utils.isValidString(user)) {
        errorSheet.BadRequest(`Invalid user ${user}`);
    }
    memData.addUser(user, token);
}

async function deleteUser(user, token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`);
    }
    if (!utils.isValidString(user)) {
        errorSheet.BadRequest(`Invalid user ${user}`);
    }
    memData.deleteUser(user, token);
}

async function getAllUsers() {
    return memData.getAllUsers();
}

async function authUser(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`);
    }
    return memData.checkUserToken(token);
}

async function createGroup(token, groupName, description, competition, year) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token`);
    }
    if (!utils.isValidString(groupName)) {
        errorSheet.BadRequest(`Invalid groupName`);
    }
    if (!utils.isValidString(description)) {
        errorSheet.BadRequest(`Invalid description`);
    }
    if (!utils.isValidString(competition)) {
        errorSheet.BadRequest(`Invalid competition`);
    }
    if (!utils.isValidNumber(year) || year <= 0) {
        errorSheet.BadRequest(`Invalid year`);
    }
    memData.createGroup(token, groupName, description, competition, year);
}

async function editGroup() {}

async function listAllGroups() {
    return memData.getAllGroups();
}

async function deleteGroup() {}

async function getGroupDetails() {}

async function addPlayer(token, groupName, player) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token`);
    }
    if (!utils.isValidString(groupName)) {
        errorSheet.BadRequest(`Invalid groupName`);
    }
    if (!utils.isValidRequestPlayer(player)) {
        errorSheet.BadRequest(`Invalid player`);
    }

    const playerDetails = await fapi.getPerson(player.id);

    const parsedPlayer = {
        id: playerDetails.id,
        name: playerDetails.name,
        teamId: playerDetails.currentTeam.id,
        teamName: playerDetails.currentTeam.name,
        position: playerDetails.position
    }
    
    memData.addPlayerToGroup(token, groupName, parsedPlayer);
}

async function removePlayer() {}

export const services = {
    getCompetitions,
    getTeams,
    createUser,
    deleteUser,
    getAllUsers,
    authUser,
    createGroup,
    editGroup,
    listAllGroups,
    deleteGroup,
    getGroupDetails,
    addPlayer,
    removePlayer,
};

export default services;
