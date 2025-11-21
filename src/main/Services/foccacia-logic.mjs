import fapi from "../Data/foccacia-fapi-data.mjs";
import memData from "../Data/foccacia-mem-data.mjs";
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

async function getCompetitions() {
    return await fapi.getCompetitions();
}

async function getTeams(competitionCode, year) {
    if (!utils.isValidString(competitionCode)) {
        errorSheet.BadRequest(`Invalid competitionCode ${competitionCode}`, "services.getTeams");
    }
    if (!utils.isValidNumber(year) || year <= 0) {
        errorSheet.BadRequest(`Invalid year ${year}`, "services.getTeams");
    }
    return await fapi.getTeams(competitionCode, year);
}

async function createUser(user, token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.createUser");
    }
    if (!utils.isValidString(user)) {
        errorSheet.BadRequest(`Invalid user ${user}`, "services.createUser");
    }
    memData.addUser(user, token);
}

async function deleteUser(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.deleteUser");
    }
    memData.deleteUser(token);
}

async function getAllUsers() {
    return memData.getAllUsers();
}

async function authUser(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.authUser");
    }
    return memData.checkUserToken(token);
}

async function createGroup(token, groupName, description, competition, year) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.createGroup");
    }
    if (!utils.isValidString(groupName)) {
        errorSheet.BadRequest(`Invalid groupName ${groupName}`, "services.createGroup");
    }
    if (!utils.isValidString(description)) {
        errorSheet.BadRequest(`Invalid description ${description}`, "services.createGroup");
    }
    if (!utils.isValidString(competition)) {
        errorSheet.BadRequest(`Invalid competition ${competition}`, "services.createGroup");
    }
    if (!utils.isValidNumber(year) || year <= 0) {
        errorSheet.BadRequest(`Invalid year ${year}`, "services.createGroup");
    }
    memData.createGroup(token, groupName, description, competition, year);
}

async function editGroup(token, groupId, newName, newDescription) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.editGroup");
    }
    if (!utils.isValidNumber(groupId)) {
        errorSheet.BadRequest(`Invalid groupId ${groupId}`, "services.editGroup");
    }
    if (!newName && !utils.isValidString(newName)) {
        errorSheet.BadRequest(`Invalid newName ${newName}`, "services.editGroup");
    }
    if (!newDescription && !utils.isValidString(newDescription)) {
        errorSheet.BadRequest(`Invalid newDescription ${newDescription}`, "services.editGroup");
    }
    memData.editGroup(token, groupId, newName, newDescription);
}

async function listAllGroups(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.listAllGroups");
    }
    return memData.listAllGroups(token);
}

async function deleteGroup(token, groupId) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.deleteGroup");
    }
    if (!utils.isValidNumber(groupId)) {
        errorSheet.BadRequest(`Invalid groupId ${groupId}`, "services.deleteGroup");
    }
    memData.deleteGroup(token, groupId);
}

async function getGroupDetails(token, groupId) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.getGroupDetails");
    }
    if (!utils.isValidNumber(groupId)) {
        errorSheet.BadRequest(`Invalid groupId ${groupId}`, "services.getGroupDetails");
    }
    return memData.getGroupDetails(token, groupId);
}

async function addPlayer(token, groupId, playerId) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.addPlayer");
    }
    if (!utils.isValidNumber(groupId)) {
        errorSheet.BadRequest(`Invalid groupId ${groupId}`, "services.addPlayer");
    }
    if (!utils.isValidNumber(playerId)) {
        errorSheet.BadRequest(`Invalid playerId ${playerId}`, "services.addPlayer");
    }

    const groupDetails = memData.getGroupDetails(token, groupId);
    const groupYear = groupDetails.year;
    const groupCompetition = groupDetails.competition;

    const response = await fapi.getTeams(groupCompetition, groupYear);

    // Player must have the group year and competition
    const playerDetails = response
    .flatMap(team => team.players)
    .find(p => p.id === playerId);

    if (!playerDetails) {
        errorSheet.BadRequest(`Player with id ${playerId} not found in competition ${groupCompetition} for year ${groupYear}`, "services.addPlayer");
    }

    const age = playerDetails.dateOfBirth
    ? new Date(Date.now() - new Date(playerDetails.dateOfBirth)).getUTCFullYear() - 1970
    : null;

    if (age === null)
        errorSheet.InternalServerError(`Invalid player data`, "services.addPlayer");

    const parsedPlayer = memData.playerObjectBuilder(
        playerDetails.id,
        playerDetails.name,
        playerDetails.currentTeam.id,
        playerDetails.currentTeam.name,
        playerDetails.position,
        playerDetails.nationality,
        age,
    );
    
    memData.addPlayerToGroup(token, groupId, parsedPlayer);
}

async function removePlayer(token, groupId, playerId) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "services.removePlayer");
    }
    if (!utils.isValidNumber(groupId)) {
        errorSheet.BadRequest(`Invalid groupId ${groupId}`, "services.removePlayer");
    }
    if (!utils.isValidNumber(playerId)) {
        errorSheet.BadRequest(`Invalid playerId ${playerId}`, "services.removePlayer");
    }
    memData.removePlayerFromGroup(token, groupId, playerId);
}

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
