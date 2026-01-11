import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";
import env from "dotenv";

env.config({ quiet: true });

const DB_HOST = process.env.DB_HOST;

if (!DB_HOST) {
  errorSheet.throwError(
    500,
    "Undefined database path",
    "Database host is not defined in .env file"
  );
}

// ---------------- Elasticsearch Base ----------------

async function fetchDB(req, options = {}) {
  if (!utils.isValidString(req)) {
    errorSheet.InternalServerError(
      "Database request parameter is not a valid string",
      "database.fetchDB"
    );
  }

  if (["DELETE", "PUT"].includes(options.method)) {
    const separator = req.includes("?") ? "&" : "?";
    req += `${separator}refresh=wait_for`;
  }

  const response = await fetch(`${DB_HOST}${req}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    const detailedError = data.error?.reason || data.error || "Unknown Elasticsearch Error";

    utils.logError(
      `Elasticsearch error details: ${detailedError}`,
      "foccacia-db-data.fetchDB"
    );

    errorSheet.InternalServerError(
      `Database responded with status ${response.status}`,
      "database.fetchDB"
    );
  }

  return data;
}

// ---------------- User Management ----------------

/**
 * Creates a new user in the database.
 * 
 * @param {string} username 
 * @param {string} token 
 * @param {string} password 
 */
async function createUser(username, token, password) {
  if (!utils.isValidString(username) || !utils.isValidString(token)) {
    errorSheet.BadRequest("Invalid username or token", "data.createUser");
  }

  const existing = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { "username": username } }
    })
  });

  if (existing.hits.total.value > 0) {
    errorSheet.Conflict(`User ${username} already exists`, "data.addUser");
  }

  await fetchDB(`/users/_doc/${token}`, {
    method: "PUT",
    body: JSON.stringify({ username, token, password, groupAmount: 0 })
  });
}

/**
 * Verifies user credentials against the database.
 * 
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object|null>} User object or null
 */
async function checkUserCredentials(username, password) {
  if (!utils.isValidString(username) || !utils.isValidString(password)) {
    return null;
  }

  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { 
        bool: {
          must: [
            { term: { "username": username } },
            { term: { "password.keyword": password } }
          ]
        }
      }
    })
  });

  if (res.hits.total.value > 0) {
     return res.hits.hits[0]._source;
  }
  return null;
}

/**
 * Deletes a user from the database.
 * 
 * @param {string} token 
 */
async function deleteUser(token) {
  if (!utils.isValidString(token)) {
    errorSheet.BadRequest("Invalid token", "data.deleteUser");
  }

  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { token } }
    })
  });

  if (res.hits.total.value === 0) {
    errorSheet.NotFound(`User with token ${token} not found`, "data.deleteUser");
  }

  await fetchDB(`/users/_doc/${token}`, { method: "DELETE" });
}

/**
 * Retrieves all users from the database.
 * @returns {Promise<Array>} List of users
 */
async function getAllUsers() {
  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { match_all: {} },
      size: 10000
    })
  });

  return res.hits.hits.map(h => h._source);
}

/**
 * Checks if a user token exists in the database.
 * 
 * @param {string} token 
 * @returns {Promise<boolean>} True if valid
 */
async function checkUserToken(token) {
  if (!utils.isValidString(token)) return false;

  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { token } }
    })
  });

  return res.hits.total.value > 0;
}

/**
 * Retrieves a user by their token.
 * 
 * @param {string} token 
 * @returns {Promise<Object|null>} User object or null
 */
async function getUserByToken(token) {
    if (!utils.isValidString(token)) return null;

    const res = await fetchDB(`/users/_search`, {
        method: "POST",
        body: JSON.stringify({
            query: { term: { token } }
        })
    });

    if (res.hits.total.value > 0) {
        return res.hits.hits[0]._source;
    }
    return null;
}

/**
 * Updates the user's group count.
 * 
 * @param {string} token 
 * @param {number} delta - Amount to change
 * @returns {Promise<number>} New group amount
 */
async function updateUserGroupAmount(token, delta) {
  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { token } }
    })
  });

  if (res.hits.total.value === 0) {
    errorSheet.NotFound(
      `User with token ${token} not found`,
      "data.updateUserGroupAmount"
    );
  }

  const user = res.hits.hits[0]._source;

  const newAmount = utils.clamp(
    (user.groupAmount || 0) + delta,
    0,
    Infinity
  );

  await fetchDB(`/users/_update/${token}?refresh=wait_for`, {
    method: "POST",
    body: JSON.stringify({
      doc: { groupAmount: newAmount }
    })
  });

  return newAmount;
}

// ---------------- Group Management ----------------

/**
 * Creates a new group in the database and updates user's group count.
 * 
 * @param {string} token 
 * @param {string} groupName 
 * @param {string} description 
 * @param {string} competition 
 * @param {number} year 
 */
async function createGroup(token, groupName, description, competition, year) {
  const id = await updateUserGroupAmount(token, 1);

  await fetchDB(`/groups/_doc/${token}_${id}`, {
    method: "PUT",
    body: JSON.stringify({
      token,
      id,
      name: groupName,
      description,
      competition: competition.toUpperCase(),
      year,
      players: []
    })
  });
}

/**
 * Validates if a user owns a group or is an admin.
 * 
 * @param {string} token 
 * @param {number} id 
 * @returns {Promise<Object>} Elasticsearch hit object
 */
async function validateGroupOwnership(token, id) {
  if (!utils.isValidString(token)) {
    errorSheet.BadRequest(`Invalid token ${token}`, "data.validateGroupOwnership");
  }

  const res = await fetchDB(`/groups/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: {
        bool: {
          must: [{ term: { id } }],
          should: [
            { term: { token } },
            { term: { token: process.env.ADMIN_TOKEN } }
          ],
          minimum_should_match: 1
        }
      }
    })
  });

  if (res.hits.total.value === 0) {
    errorSheet.NotFound("Group not found", "data.validateGroupOwnership");
  }

  const group = res.hits.hits[0];

  if (group._source.token !== token && token !== process.env.ADMIN_TOKEN) {
    errorSheet.Unauthorized(
      `User is not authorized to modify group ${group._source.name}`,
      "data.validateGroupOwnership"
    );
  }

  return group;
}

/**
 * Lists all groups for a user.
 * 
 * @param {string} token 
 * @returns {Promise<Array>} List of groups
 */
async function listAllGroups(token) {
  const res = await fetchDB(`/groups/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { token } },
      size: 10000
    })
  });

  return res.hits.hits.map(h => h._source);
}

/**
 * Retrieves details of a specific group.
 * 
 * @param {string} token 
 * @param {number} id 
 * @returns {Promise<Object>} Group details
 */
async function getGroupDetails(token, id) {
  const group = await validateGroupOwnership(token, id);
  return group._source;
}

/**
 * Edits a group's name or description.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {string} newName 
 * @param {string} newDescription 
 */
async function editGroup(token, id, newName, newDescription) {
  const group = await validateGroupOwnership(token, id);

  const updates = {};
  if (newName) updates.name = newName;
  if (newDescription) updates.description = newDescription;

  if (Object.keys(updates).length > 0) {
    await fetchDB(`/groups/_update/${group._id}?refresh=wait_for`, {
      method: "POST",
      body: JSON.stringify({ doc: updates })
    });
  }
}

/**
 * Deletes a group and decrements user's group count.
 * 
 * @param {string} token 
 * @param {number} id 
 */
async function deleteGroup(token, id) {
  const group = await validateGroupOwnership(token, id);
  await updateUserGroupAmount(token, -1);
  await fetchDB(`/groups/_doc/${group._id}`, { method: "DELETE" });
}

// ---------------- Player Management ----------------

/**
 * Adds a player to a group if not full and player valid.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {Object} player 
 */
async function addPlayerToGroup(token, id, player) {
  const group = await validateGroupOwnership(token, id);

  validatePlayerInGroup(player, group._source);

  if (group._source.players.length >= 11) {
    errorSheet.BadRequest(
      "Group already has maximum number of players",
      "data.addPlayerToGroup"
    );
  }

  await fetchDB(`/groups/_update/${group._id}?refresh=wait_for`, {
    method: "POST",
    body: JSON.stringify({
      doc: {
        players: [...group._source.players, player]
      }
    })
  });
}

/**
 * Removes one or more players from a group.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {number|Array<number>} playerIds - Single ID or array of IDs
 */
async function removePlayerFromGroup(token, id, playerIds) {
  const group = await validateGroupOwnership(token, id);
  
  const idsToRemove = Array.isArray(playerIds) ? playerIds : [playerIds];
  const originalCount = group._source.players.length;

  const players = group._source.players.filter(p => !idsToRemove.includes(p.id));

  // Check if anything was actually removed
  if (players.length === originalCount) {
    // If we tried to remove specific IDs and none were found
    const idsString = idsToRemove.join(', ');
    errorSheet.NotFound(
      `No matching players found with IDs [${idsString}] in group ${id}`,
      "data.removePlayerFromGroup"
    );
  }

  await fetchDB(`/groups/_update/${group._id}?refresh=wait_for`, {
    method: "POST",
    body: JSON.stringify({ doc: { players } })
  });
}

// ---------------- Player Utils ----------------

/**
 * Validates a player object and checks if they are already in the group.
 * @param {Object} player 
 * @param {Object} group 
 */
function validatePlayerInGroup(player, group) {
  if (!utils.isValidPlayer(player)) {
    errorSheet.InternalServerError("Invalid player object", "data.validatePlayerInGroup");
  }
  validatePlayerIdInGroup(player.id, group);
}

/**
 * Checks if a player ID already exists in the group.
 * @param {number} playerId 
 * @param {Object} group 
 */
function validatePlayerIdInGroup(playerId, group) {
  if (group.players.find(p => p.id === playerId)) {
    errorSheet.Conflict(
      `Player with id ${playerId} already in group`,
      "data.validatePlayerIdInGroup"
    );
  }
}

// ---------------- Builders ----------------

/**
 * Constructs a player object with validation.
 * @param {number} playerId 
 * @param {string} playerName 
 * @param {number} teamId 
 * @param {string} teamName 
 * @param {string} position 
 * @param {string} nationality 
 * @param {number} age 
 * @returns {Object} Player object
 */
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
    teamId,
    teamName,
    position,
    nationality,
    age
  };
}

/**
 * Updates a user's password.
 * 
 * @param {string} token 
 * @param {string} oldPassword 
 * @param {string} newPassword 
 */
async function updateUserPassword(token, oldPassword, newPassword) {
  const res = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { _id: token } }
    })
  });

  if (res.hits.total.value === 0) {
    errorSheet.NotFound(
      `User with token ${token} not found`,
      "data.updateUserPassword"
    );
  }

  const user = res.hits.hits[0]._source;

  if (user.password !== oldPassword) {
    errorSheet.Unauthorized("Invalid old password", "data.updateUserPassword");
  }

  await fetchDB(`/users/_update/${token}?refresh=wait_for`, {
    method: "POST",
    body: JSON.stringify({
      doc: { password: newPassword }
    })
  });
}

// ---------------- Exports ----------------

export const dbData = {
  createUser,
  deleteUser,
  getAllUsers,
  checkUserToken,
  checkUserCredentials,
  getUserByToken,
  updateUserPassword,

  createGroup,
  deleteGroup,
  editGroup,
  getGroupDetails,
  listAllGroups,

  addPlayerToGroup,
  removePlayerFromGroup,

  playerObjectBuilder
};

export default dbData;
