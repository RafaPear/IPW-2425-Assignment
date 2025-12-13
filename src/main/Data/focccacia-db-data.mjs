import res from "express/lib/response";
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

// Usar foccacia-db-data.mjs para dados em base de dados

const authorization = `"Authorization": `
const accept = `"Accept": "application/json"`

/* TODO: decidir se o elastic vai definir o id ou nós defenimos (para o delete apenas com o id) */
class ElasticClient {

    async initzialize() {
        if (!this.existsIndex("users")) {
            this.createUsersIndex();
        }
        if (!this.existsIndex("groups")) {
            this.createGroupsIndex();
        }
    }

    #baseURL = "http://localhost:9200/"

    #settings = {
        number_of_shards: 1,
        number_of_replicas: 0
    };

    #usersMapping = {
        properties: {
            username: {
                type: "text"
            },
            token: {
                type: "keyword"
            }
        }
    }

    #groupsMapping = {
        properties: {
            token: { type: "keyword" },
            id: { type: "keyword" },

            name: {
                type: "text",
                fields: {
                    raw: { "type": "keyword" }
                }
            },

            description: { type: "text" },

            competition: { type: "keyword" },

            year: { type: "integer" },

            players: { type: "nested" }
        }
    }

    async #existsIndex(indexName) {
        try {
            const response = await fetch(this.#baseURL + indexName, {
                method: "HEAD",
                headers: {
                    "Accept": "application/json"
                }
            })
            return response.ok;
        } catch (err) {
            utils.logError(
                `Error checking index existence: ${err.message}`,
                "ElasticClient.existsIndex"
            );
            return false;
        }
    }

    async #createUsersIndex() {
        const body = {
            settings: this.#settings,
            mappings: this.#usersMapping
        };
        try {
            const response = await fetch(this.#baseURL + `users`, {
                method: "PUT",

                body: JSON.stringify(body),
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            })

            if (!response.ok) throw response;
        } catch (response) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error creating users index`,
                errorData.message,
                "ElasticClient.createUsersIndex"
            );
        }
    }

    async #createGroupsIndex() {
        const body = {
            settings: this.#settings,
            mappings: this.#groupsMapping
        };
        try {
            const response = await fetch(this.#baseURL + `groups`, {
                method: "PUT",

                body: JSON.stringify(body),
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            })

            if (!response.ok) throw response;
        } catch (response) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error creating groups index`,
                errorData.message,
                "ElasticClient.createGroupsIndex"
            );
        }
    }

    async getUser(token) {
        try {
            const response = await fetch(this.#baseURL + `users/_search?q=token:${token}`, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            })
            if (!response.ok) throw response;
        } catch (responde) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error fetching user with token ${token}`,
                errorData.message,
                "ElasticClient.getUser"
            );
        }
    }

    async getGroup(id) {
        try {
            const response = await fetch(this.#baseURL + `groups/_search?q=id:${id}`, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            })
            if (!response.ok) throw response;
        } catch (responde) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error fetching group with id ${id}`,
                errorData.message,
                "ElasticClient.getGroup"
            );
        }
    }

    async getUserWithQuery(query) {
        try {
            const response = await fetch(this.#baseURL + `users/_search?${query}`, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            })
            if (!response.ok) throw response;
        } catch (responde) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error fetching user with query ${query}`,
                errorData.message,
                "ElasticClient.getUserWithQuery"
            );
        }
    }

    async getGroupWithQuery(query) {
        try {
            const response = await fetch(this.#baseURL + `groups/_search?${query}`, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            })
            if (!response.ok) throw response;
        } catch (responde) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error fetching group with query ${query}`,
                errorData.message,
                "ElasticClient.getGroupWithQuery"
            );
        }
    }

    async createUser(username, token) {
        const body = {
            username: username,
            token: token
        }
        try {
            return fetch(this.#baseURL + `users/_doc?refresh=wait_for`, {
                method: "POST",
                body: JSON.stringify(body),
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            })
        } catch (response) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error creating user ${username}`,
                errorData.message,
                "ElasticClient.createUser"
            );
        }
    }

    async createGroup(token, groupName, description, competition, year) {
        const body = {
            token: token,
            name: groupName,
            description: description, 
            competition: competition,
            year: year,
            players: []
        }
        try {
            return fetch(this.#baseURL + `groups/_doc?refresh=wait_for`, {
                method: "POST",
                body: JSON.stringify(body),
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            })
        } catch (response) {
            const errorData = await response.json();
            errorSheet.throwError(
                response.status,
                `Error creating group ${groupName}`,
                errorData.message,
                "ElasticClient.createGroup"
            );
        }
    }
}

// POR AMOR A DEUS, NINGUÉM ALTERE A ORDEM DAS FUNÇÕES, PARA FICAR COESIVO COM A DOCUMENTAÇÃO.

// ---------------- User Management ----------------

async function createUser(username, token) {
    const body = {
        text: username,
        token: token,
        groupAmount: 0
    }
    return fetch(baseURL + `users/_doc?refresh=wait_for`, {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
            "Content-Type": "application/json",
            accept
        }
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
        method: "DELETE",
        body: JSON.stringify(body),
        headers: {
            authentication: authorization,
            "Content-Type": "application/json",
            accept
        }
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

const el = new ElasticClient();
console.log(el.createUsersIndex());