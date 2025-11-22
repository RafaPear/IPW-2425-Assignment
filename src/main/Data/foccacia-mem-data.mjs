import { util } from "chai";
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";
import env from "dotenv";

env.config({ quiet: true });

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

// Usar over foccacia-data-mem.mjs para dados em memória

// Retorna promisses
// Promisse Resolve; Promisse Reject

// Users and Groups storage
const users = [];
const groups = [];

if (ADMIN_TOKEN.length !== 0) {
    // Create admin user if ADMIN_TOKEN is set
    users.push({ username: "admin", token: ADMIN_TOKEN, groupAmount: 0 });
}

// ---------------- User Management ----------------

function addUser(username, token) {
    if (users.find((u) => u.username === username)) {
        errorSheet.Conflict(`User ${username} already exists`, "data.addUser");
    }
    if (!utils.isValidString(token)) {
        errorSheet.InternalServerError(`Invalid token for user ${username}`, "data.addUser");
    }
    if (!utils.isUsernameValid(username)) {
        errorSheet.InternalServerError(`Invalid username ${username}`, "data.addUser");
    }
    users.push({ username: username, token: token, groupAmount: 0 });
}

function deleteUser(token) {
    if (!utils.isValidString(token)) {
        errorSheet.InternalServerError(`Invalid token for user ${username}`, "data.deleteUser");
    }
    const index = users.findIndex((u) => u.token === token);
    if (index === -1) {
        errorSheet.NotFound(`User with token ${token} not found`, "data.deleteUser");
    }
    if (users[index].token !== token) {
        errorSheet.Unauthorized(`Invalid token for user with token ${token}`, "data.deleteUser");
    }
    users.splice(index, 1);
}

function getAllUsers() {
    utils.logInfo(`Retrieved all users`, "data.getAllUsers");
    return users;
}

// -- User Utils --

function checkUserToken(token) {
    const user = users.find((u) => u.token === token);
    if (!user) {
        return false;
    }
    return user.token === token;
}

/**
 * Updates the group amount for a user by delta
 * @param {string} token - The user's token
 * @param {number} delta - The amount to change the group count by
 * @returns {number} - The updated group amount
 */
function updateUserGroupAmount(token, delta) {
    const user = users.find((u) => u.token === token);  
    if (!user) {
        errorSheet.NotFound(`User with token ${token} not found`, "data.updateUserGroupAmount");
    }
    user.groupAmount = utils.clamp(((user.groupAmount || 0) + delta), 0, Infinity);
    return user.groupAmount;
}

// ---------------- Group Management ----------------

function createGroup(token, groupName, description, competition, year) {
    if (typeof groupName !== "string" || groupName.length === 0) {
        errorSheet.InternalServerError(`Invalid groupName ${groupName}`, "data.createGroup");
    }
    if (typeof description !== "string") {
        errorSheet.InternalServerError(`Invalid description ${description}`, "data.createGroup");
    }
    if (typeof competition !== "string" || competition.length === 0) {
        errorSheet.InternalServerError(`Invalid competition ${competition}`, "data.createGroup");
    } 
    if (typeof year !== "number" || year <= 0) {
        errorSheet.InternalServerError(`Invalid year ${year}`, "data.createGroup");
    }
    if (groups.find((g) => g.name === groupName && g.token === token)) {
        errorSheet.Conflict(`Group ${groupName} already exists for this user`, "data.createGroup");
    }
    // Amount of groups associated with user token
    const id = updateUserGroupAmount(token, 1);
    groups.push({ 
        token: token, 
        id: id,
        name: groupName, 
        description: description, 
        competition: competition.toUpperCase(), 
        year: year, 
        players: [] }
    );
}

function listAllGroups(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "data.listAllGroups");
    }
    return groups.filter((g) => g.token === token);
}

function getGroupDetails(token, id) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.getGroupDetails");
    }
    const groupIndex = validateGroupOwnership(token, id);
    return groups[groupIndex];
}

function editGroup(token, id, newName, newDescription) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.editGroup");
    }
    const groupIndex = validateGroupOwnership(token, id);
    if (newName){
        if (!utils.isValidString(newName)) {
            errorSheet.BadRequest(`Invalid new group name`, "data.editGroup");
        }
        groups[groupIndex].name = newName;
    }
    if (newDescription){
        if (!utils.isValidString(newDescription)) {
            errorSheet.BadRequest(`Invalid new group description`, "data.editGroup");
        }
        groups[groupIndex].description = newDescription;
    }
}

function deleteGroup(token, id) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.deleteGroup");
    }
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "data.deleteGroup");
    }
    const groupIndex = validateGroupOwnership(token, id);
    updateUserGroupAmount(token, -1);
    groups.splice(groupIndex, 1);
}

function getGroups() {
    return groups;
}

// -- Group Utils --

function validateGroupOwnership(token, id) {
    const groupIndex = groups.findIndex(
        (g) => g.id === id && 
        (g.token === token || token === process.env.ADMIN_TOKEN)
    );
    const group = groups[groupIndex];
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "data.validateGroupOwnership");
    }
    if (!group) {
        errorSheet.NotFound(`Group not found`, "data.validateGroupOwnership");
    }
    if (group.token !== token) {
        errorSheet.Unauthorized(`User is not authorized to modify group ${group.name}`, "data.validateGroupOwnership");
    }
    return groupIndex;
}

// ---------------- Player Management ----------------

function addPlayerToGroup(token, id, player) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.addPlayerToGroup");
    }

    const groupIndex = validateGroupOwnership(token, id);
    validatePlayerInGroup(player, groups[groupIndex]);
    if (groups[groupIndex].players.length >= 11) {
        errorSheet.BadRequest(`Group already has maximum number of players`, "data.addPlayerToGroup");
    }
    groups[groupIndex].players.push(player);
}

function removePlayerFromGroup(token, id, playerId) {
    const groupIndex = validateGroupOwnership(token, id);
    const playerIndex = groups[groupIndex].players.findIndex((p) => p.id === playerId);
    if (playerIndex === -1) {
        errorSheet.NotFound(`Player with ID ${playerId} not found in group ${id}`, "data.removePlayerFromGroup");
    }
    groups[groupIndex].players.splice(playerIndex, 1);
}

// -- Player Utils --

// Validates if a player can be added to a group
function validatePlayerInGroup(player, group) {
    if (!utils.isValidPlayer(player)) {
        errorSheet.InternalServerError(`Invalid player object`, "data.validatePlayerInGroup");
    }
    validatePlayerIdInGroup(player.id, group);
}

// Validates if a player ID exists in a group
function validatePlayerIdInGroup(playerId, group) {
    const existingPlayer = group.players.find((p) => p.id === playerId);
    if (existingPlayer) {
        errorSheet.Conflict(`Player with id ${playerId} already in group`, "data.validatePlayerIdInGroup");
    }
}

// ---------------- Builders ----------------

function playerObjectBuilder(
    playerId,
    playerName,
    teamId,
    teamName,
    position,
    nationality,
    age
) {
    if (typeof playerId !== "number" || playerId <= 0) {
        errorSheet.InternalServerError(`Invalid playerId ${playerId}`, "data.playerObjectBuilder");
    }
    if (!utils.isValidString(playerName)) {
        errorSheet.InternalServerError(`Invalid playerName ${playerName}`, "data.playerObjectBuilder");
    }
    if (typeof teamId !== "number" || teamId <= 0) {
        errorSheet.InternalServerError(`Invalid teamId ${teamId}`, "data.playerObjectBuilder");
    }
    if (!utils.isValidString(teamName)) {
        errorSheet.InternalServerError(`Invalid teamName ${teamName}`, "data.playerObjectBuilder");
    }
    if (!utils.isValidString(position)) {
        errorSheet.InternalServerError(`Invalid position ${position}`, "data.playerObjectBuilder");
    }
    if (!utils.isValidString(nationality)) {
        errorSheet.InternalServerError(`Invalid nationality ${nationality}`, "data.playerObjectBuilder");
    }
    if (typeof age !== "number" || age <= 0) {
        errorSheet.InternalServerError(`Invalid age ${age}`, "data.playerObjectBuilder");
    }
    return {
        id: playerId,
        name: playerName,
        teamId: teamId,
        teamName: teamName,
        position: position,
        nationality: nationality,
        age: age
    };
}

export const memData = {
    // User management
    addUser,
    deleteUser,
    getAllUsers,
    checkUserToken,

    // Group management
    createGroup,
    deleteGroup,
    editGroup,
    getGroupDetails,
    listAllGroups,
    getGroups,

    // Player management
    addPlayerToGroup,
    removePlayerFromGroup,

    // Builders
    playerObjectBuilder
};

export default memData;
