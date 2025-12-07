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

// ---------------- User Management ----------------

async function addUser(params) {
    // Destructure the data
    const { username, token } = params;

    try {
        const result = await client.index({
            index: 'users',       // The "Table"
            id: token,         // IMPORTANT: We use username as the ID. This prevents duplicates!
            refresh: 'wait_for',  // <--- The "magic" flag you asked for
            document: {           // The JSON body
                userName: username,
                token: token,
                groupAmount: 0
            }
        });
        // Elastic returns a result object. usually you just want to return true or the ID.
        return result; 
    } catch (err) {
        errorSheet.Conflict
    }
}

async function deleteUser(params) {
    
}

async function getAllUsers(params) {
    
}

async function checkUserToken(params) {
    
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