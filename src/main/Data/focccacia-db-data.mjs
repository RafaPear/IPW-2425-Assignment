//async dbData
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";
import env from "dotenv";

env.config({ quiet: true });

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

// Usar foccacia-db-data.mjs para dados em base de dados

if (ADMIN_TOKEN.length !== 0) {
    // Create admin user if ADMIN_TOKEN is set
    users.push({ username: "admin", token: ADMIN_TOKEN, groupAmount: 0 });
}

const baseURL = "http://localhost:9200/"
const authentication = `"Authorization": `
const accept = `"Accept": "application/json"`

// ---------------- User Management ----------------

async function addUser(username, token) {
    // dataWrapper
    if (users.find((u) => u.username === username)) {
        errorSheet.Conflict(`User ${username} already exists`, "data.addUser");
    }
    if (!utils.isValidString(token)) {
        errorSheet.BadRequest(`Invalid token for user ${username}`, "data.addUser");
    }
    if (!utils.isUsernameValid(username)) {
        errorSheet.BadRequest(`Invalid username ${username}`, "data.addUser");
    }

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
            authentication,
            "Content-Type" : "application/json", 
            accept}
    })
}

async function getAllUsers() {
    
}

async function checkUserToken(token) {
    
}

// ---------------- Group Management ----------------

async function createGroup(params) {
    
}

async function deleteGroup(params) {
    
}

async function editGroup(params) {
    
}

async function getGroupDetails(params) {
    
}

async function listAllGroups(params) {
    
}

async function addPlayerToGroup(params) {
    
}

async function removePlayerFromGroup(params) {
    
}

export default dbData;

export const dbData = {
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

    // Player management
    addPlayerToGroup,
    removePlayerFromGroup,
}