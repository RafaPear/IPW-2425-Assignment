import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

// Usar foccacia-db-data.mjs para dados em base de dados

const baseURL = "http://localhost:9200/"
const authorization = `"Authorization": `
const accept = `"Accept": "application/json"`

// POR AMOR A DEUS, NINGUÉM ALTERE A ORDEM DAS FUNÇÕES, PARA FICAR COESIVO COM A DOCUMENTAÇÃO.

// ---------------- User Management ----------------

async function createUser(username, token) {
    const body = {
        text: username,
        token: token,
        groupAmount: 0
    }
    return fetch(baseURL + `users/_doc?refresh=wait_for`, {
        method : "POST",
        body : JSON.stringify(body),
        headers : {
            "Content-Type" : "application/json", 
            accept}
    })
    //.then(response => response.json())
    //.then(result => {return {id : result._id, text : text, userId : userId}})
}

async function deleteUser(token) {
    // dataWrapper
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token for user ${username}`, "data.deleteUser");
    }
    const index = users.findIndex((u) => u.token === token);
    if (index === -1) {
        errorSheet.NotFound(`User with token ${token} not found`, "data.deleteUser");
    }
    if (users[index].token !== token) {
        errorSheet.Unauthorized(`Invalid token for user with token ${token}`, "data.deleteUser");
    }

    return fetch(baseURL + `users/_doc?refresh=wait_for`, {
        method : "DELETE",
        body : JSON.stringify(body),
        headers : {
            authentication: authorization,
            "Content-Type" : "application/json", 
            accept}
    })
}

async function getAllUsers() {
    
}

async function checkUserToken(token) {
    
}

async function updateUserGroupAmount(token, delta) {
    
}

// ---------------- Group Management ----------------

async function createGroup(token, groupName, description, competition, year) {
    
}

async function validateGroupOwnership(token, id) {

}

async function listAllGroups(params) {
    
}

async function getGroupDetails(params) {
    
}

async function editGroup(params) {
    
}

async function deleteGroup(params) {
    
}

async function addPlayerToGroup(params) {
    
}

async function removePlayerFromGroup(params) {
    
}

export default dbData;

export const dbData = {
    // User management
    createUser,
    deleteUser,
    getAllUsers,
    checkUserToken,

    // Group management
    createGroup,
    deleteGroup,
    editGroup,
    getGroupDetails,
    listAllGroups,

    // Player management
    addPlayerToGroup,
    removePlayerFromGroup,
}