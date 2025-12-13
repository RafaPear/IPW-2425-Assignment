import utils from "../utils/foccacia-utils.mjs";
import { errorSheet } from "../error/foccacia-error.mjs";
import env from "dotenv";

env.config({ quiet: true });

const module =
    process.env.STORAGE_TYPE === 'mem'
        ? await import('./foccacia-mem-data.mjs')
        : await import('./focccacia-db-data.mjs');

const dataAccess = module.default;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

// POR AMOR A DEUS, NINGUÉM ALTERE A ORDEM DAS FUNÇÕES, PARA FICAR COESIVO COM A DOCUMENTAÇÃO.

// Create admin user if ADMIN_TOKEN is set
if (ADMIN_TOKEN.length !== 0) {
    dataAccess.createUser("admin", ADMIN_TOKEN)
}

function createUser(username, token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token for user ${username}`, "data.createUser");
    }
    if (!utils.isUsernameValid(username)) {
        errorSheet.BadRequest(`Invalid username ${username}`, "data.createUser");
    }
    dataAccess.createUser(username, token)
}

//
function deleteUser(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token for user ${username}`, "data.deleteUser");
    }
    dataAccess.deleteUser(token)
}

//
function getAllUsers() {
    dataAccess.getAllUsers()
}

//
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
    dataAccess.createGroup(token, groupName, description, competition, year)
}

//
function listAllGroups(token) {
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "data.listAllGroups");
    }
    dataAccess.listAllGroups(token)
}

//
function getGroupDetails(token, id) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.getGroupDetails");
    }
    dataAccess.getGroupDetails(token, id)
}

//
function editGroup(token, id, newName, newDescription) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.editGroup");
    }
    dataAccess.editGroup(token, id, newName, newDescription)
}

//
function deleteGroup(token, id) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.deleteGroup");
    }
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token ${token}`, "data.deleteGroup");
    }
    dataAccess.deleteGroup(token, id)
}

//
function addPlayerToGroup(token, id, player) {
    if (!utils.isValidNumber(id)) {
        errorSheet.BadRequest(`Invalid group id`, "data.addPlayerToGroup");
    }
    dataAccess.addPlayerToGroup(token, id, player)
}

//
function removePlayerFromGroup(token, id, player) {
    dataAccess.removePlayerFromGroup(token, id, player)
}

export const dataWrapper = {
    createUser,
    deleteUser,
    getAllUsers,
    createGroup,
    listAllGroups,
    getGroupDetails,
    editGroup,
    deleteGroup,
    addPlayerToGroup,
    removePlayerFromGroup
};

export default dataWrapper;