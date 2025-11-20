import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

// Usar over foccacia-data-mem.mjs para dados em memória

// Retorna promisses
// Promisse Resolve; Promisse Reject

const users = [];
const groups = [];

function checkToken(token) {
    return typeof token === "string" && token.length !== 0;
}

function checkUserToken(token) {
    const user = users.find((u) => u.token === token);
    if (!user) {
        return false;
    }
    return user.token === token;
}

function addUser(username, token) {
    if (users.find((u) => u.username === username)) {
        errorSheet.Conflict(`User ${username} already exists`);
    }
    if (!checkToken(token)) {
        errorSheet.InternalServerError(`Invalid token for user ${username}`);
    }
    if (!utils.isUsernameValid(username)) {
        errorSheet.InternalServerError(`Invalid username ${username}`);
    }
    users.push({ username, token });
}

function deleteUser(username, token) {
    if (!checkToken(token)) {
        errorSheet.InternalServerError(`Invalid token for user ${username}`);
    }
    const index = users.findIndex((u) => u.username === username);
    if (index === -1) {
        errorSheet.NotFound(`User ${username} not found`);
    }
    if (users[index].token !== token) {
        errorSheet.Unauthorized(`Invalid token for user ${username}`);
    }
    users.splice(index, 1);
}


function getAllUsers() {
    return users;
}

function buildPlayerObject(
    playerId,
    playerName,
    teamId,
    teamName,
    position,
    nationality,
    age
) {
    if (typeof playerId !== "number" || playerId <= 0) {
        errorSheet.InternalServerError(`Invalid playerId ${playerId}`);
    }
    if (typeof playerName !== "string" || playerName.length === 0) {
        errorSheet.InternalServerError(`Invalid playerName ${playerName}`);
    }
    if (typeof teamId !== "number" || teamId <= 0) {
        errorSheet.InternalServerError(`Invalid teamId ${teamId}`);
    }
    if (typeof teamName !== "string" || teamName.length === 0) {
        errorSheet.InternalServerError(`Invalid teamName ${teamName}`);
    }
    if (typeof position !== "string" || position.length === 0) {
        errorSheet.InternalServerError(`Invalid position ${position}`);
    }
    if (typeof nationality !== "string" || nationality.length === 0) {
        errorSheet.InternalServerError(`Invalid nationality ${nationality}`);
    }
    if (typeof age !== "number" || age <= 0) {
        errorSheet.InternalServerError(`Invalid age ${age}`);
    }
    return {
        playerId: playerId,
        playerName: playerName,
        teamId: teamId,
        teamName: teamName,
        position: position,
        nationality: nationality,
        age: age,
    };
}

function createGroup(token, groupName, description, competition, year) {
    if (typeof groupName !== "string" || groupName.length === 0) {
        errorSheet.InternalServerError(`Invalid groupName ${groupName}`);
    }
    if (typeof description !== "string") {
        errorSheet.InternalServerError(`Invalid description ${description}`);
    }
    if (typeof competition !== "string" || competition.length === 0) {
        errorSheet.InternalServerError(`Invalid competition ${competition}`);
    }
    if (typeof year !== "number" || year <= 0) {
        errorSheet.InternalServerError(`Invalid year ${year}`);
    }
    groups.push({ 
        token: token, 
        groupName: groupName, 
        description: description, 
        competition: competition, 
        year: year, 
        players: [] }
    );
}

function addPlayerToGroup(token, groupName, player) {
    const groupIndex = groups.findIndex((g) => g.groupName === groupName);
    if (groupIndex === -1) {
        errorSheet.NotFound(`Group ${groupName} not found`);
    }
    if (groups[groupIndex].token !== token) {
        errorSheet.Unauthorized(`User is not authorized to modify group ${groupName}`);
    }
    if (!utils.isValidPlayer(player)) {
        errorSheet.InternalServerError(`Invalid player`);
    }
    groups[groupIndex].players.push(player);
}

function getGroups() {
    return groups;
}

export const memData = {
    addUser,
    deleteUser,
    getAllUsers,
    checkUserToken,
    createGroup,
    addPlayerToGroup,
    getGroups,
};

export default memData;
