import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

// Usar foccacia-mem-data.mjs para dados em memória

// Users and Groups storage
const users = [];
const groups = [];

// ---------------- User Management ----------------

/**
 * Creates a new user in the database.
 * 
 * @param {string} username 
 * @param {string} token 
 * @param {string} password 
 */
function createUser(username, token, password) {
  if (users.find((u) => u.username === username)) {
    errorSheet.Conflict(`User ${username} already exists`, "data.addUser");
  }
  users.push({ username, token, password, groupAmount: 0 });
}

/**
 * Verifies user credentials against the database.
 * 
 * @param {string} username 
 * @param {string} password 
 * @returns {Object|null} User object or null
 */
function checkUserCredentials(username, password) {
  const user = users.find((u) => u.username === username && u.password === password);
  return user || null;
}

/**
 * Deletes a user from the database.
 * 
 * @param {string} token 
 */
function deleteUser(token) {
  const index = users.findIndex((u) => u.token === token);
  if (index === -1) {
    errorSheet.NotFound(`User with token ${token} not found`, "data.deleteUser");
  }
  users.splice(index, 1);
}

/**
 * Retrieves all users from the database.
 * @returns {Array} List of users
 */
function getAllUsers() {
  return users;
}

/**
 * Checks if a user token exists in the database.
 * 
 * @param {string} token 
 * @returns {boolean} True if valid
 */
function checkUserToken(token) {
  const user = users.find((u) => u.token === token);
  if (!user) {
    return false;
  }
  return true;
}

/**
 * Retrieves a user by their token.
 * 
 * @param {string} token 
 * @returns {Object|null} User object or null
 */
function getUserByToken(token) {
    return users.find(u => u.token === token) || null;
}

/**
 * Updates a user's password.
 * 
 * @param {string} token 
 * @param {string} oldPassword 
 * @param {string} newPassword 
 */
async function updateUserPassword(token, oldPassword, newPassword) {
    const user = users.find(u => u.token === token);
    if (!user) {
        errorSheet.NotFound("User with token " + token + " not found", "data.updateUserPassword");
    }
    if (user.password !== oldPassword) {
        errorSheet.Unauthorized("Invalid old password", "data.updateUserPassword");
    }
    user.password = newPassword;
}

/**
 * Updates the user's group count.
 * 
 * @param {string} token 
 * @param {number} delta - Amount to change
 * @returns {number} New group amount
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

/**
 * Creates a new group in the database and updates user's group count.
 * 
 * @param {string} token 
 * @param {string} groupName 
 * @param {string} description 
 * @param {string} competition 
 * @param {number} year 
 */
function createGroup(token, groupName, description, competition, year) {
  // Amount of groups associated with user token
  const id = updateUserGroupAmount(token, 1);
  groups.push({
    token,
    id,
    name: groupName,
    description,
    competition: competition.toUpperCase(),
    year,
    players: []
  });
}

/**
 * Validates if a user owns a group or is an admin.
 * 
 * @param {string} token 
 * @param {number} id 
 * @returns {number} Group index
 */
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
  if (group.token !== token && token !== process.env.ADMIN_TOKEN) {
    errorSheet.Unauthorized(`User is not authorized to modify group ${group.name}`, "data.validateGroupOwnership");
  }
  return groupIndex;
}

/**
 * Lists all groups for a user.
 * 
 * @param {string} token 
 * @returns {Array} List of groups
 */
function listAllGroups(token) {
  return groups.filter((g) => g.token === token);
}

/**
 * Retrieves details of a specific group.
 * 
 * @param {string} token 
 * @param {number} id 
 * @returns {Object} Group details
 */
function getGroupDetails(token, id) {
  const groupIndex = validateGroupOwnership(token, id);
  return groups[groupIndex];
}

/**
 * Edits a group's name or description.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {string} newName 
 * @param {string} newDescription 
 */
function editGroup(token, id, newName, newDescription) {
  const groupIndex = validateGroupOwnership(token, id);
  if (newName) {
    if (!utils.isValidString(newName)) {
      errorSheet.BadRequest(`Invalid new group name`, "data.editGroup");
    }
    groups[groupIndex].name = newName;
  }
  if (newDescription) {
    if (!utils.isValidString(newDescription)) {
      errorSheet.BadRequest(`Invalid new group description`, "data.editGroup");
    }
    groups[groupIndex].description = newDescription;
  }
}

/**
 * Deletes a group and decrements user's group count.
 * 
 * @param {string} token 
 * @param {number} id 
 */
function deleteGroup(token, id) {
  const groupIndex = validateGroupOwnership(token, id);
  updateUserGroupAmount(token, -1);
  groups.splice(groupIndex, 1);
}

/**
 * Adds a player to a group if not full and player valid.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {Object} player 
 */
function addPlayerToGroup(token, id, player) {
  const groupIndex = validateGroupOwnership(token, id);
  validatePlayerInGroup(player, groups[groupIndex]);
  if (groups[groupIndex].players.length >= 11) {
    errorSheet.BadRequest(`Group already has maximum number of players`, "data.addPlayerToGroup");
  }
  groups[groupIndex].players.push(player);
}

/**
 * Removes one or more players from a group.
 * 
 * @param {string} token 
 * @param {number} id 
 * @param {number|Array<number>} playerIds - Single ID or array of IDs
 */
function removePlayerFromGroup(token, id, playerIds) {
  const groupIndex = validateGroupOwnership(token, id);
  const groupsToEdit = groups[groupIndex]; // Reference to the group object

  const idsToRemove = Array.isArray(playerIds) ? playerIds : [playerIds];
  
  // Track missed IDs for error reporting
  const notFoundIds = [];
  
  // Create a new player list filtering out the ones to remove
  const initialCount = groupsToEdit.players.length;
  groupsToEdit.players = groupsToEdit.players.filter(p => {
    if (idsToRemove.includes(p.id)) {
      return false; // Remove this player
    }
    return true; // Keep this player
  });

  // Check if we removed the expected number of players
  const removedCount = initialCount - groupsToEdit.players.length;
  
  // If we wanted to remove players but none were removed (and we had IDs to remove)
  if (idsToRemove.length > 0 && removedCount === 0) {
     errorSheet.NotFound(`No matching players found with IDs [${idsToRemove.join(', ')}] in group ${id}`, "data.removePlayerFromGroup");
  }
}

// -- Player Utils --

/**
 * Validates a player object and checks if they are already in the group.
 * @param {Object} player 
 * @param {Object} group 
 */
function validatePlayerInGroup(player, group) {
  if (!utils.isValidPlayer(player)) {
    errorSheet.InternalServerError(`Invalid player object`, "data.validatePlayerInGroup");
  }
  validatePlayerIdInGroup(player.id, group);
}

/**
 * Checks if a player ID already exists in the group.
 * @param {number} playerId 
 * @param {Object} group 
 */
function validatePlayerIdInGroup(playerId, group) {
  const existingPlayer = group.players.find((p) => p.id === playerId);
  if (existingPlayer) {
    errorSheet.Conflict(`Player with id ${playerId} already in group`, "data.validatePlayerIdInGroup");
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
    teamId: teamId,
    teamName: teamName,
    position: position,
    nationality: nationality,
    age: age
  };
}


export const memData = {
  // User management
  createUser,
  deleteUser,
  getAllUsers,
  checkUserToken,
  checkUserCredentials,
  getUserByToken,
  updateUserPassword,

  // Group management
  createGroup,
  deleteGroup,
  editGroup,
  getGroupDetails,
  listAllGroups,

  // Player management
  addPlayerToGroup,
  removePlayerFromGroup,

  // Builders
  playerObjectBuilder
};

export default memData;

export const __test__ = {
  users,
  groups,
  validateGroupOwnership,
  validatePlayerInGroup,
  validatePlayerIdInGroup,
};
