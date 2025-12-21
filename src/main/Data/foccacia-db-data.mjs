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
    );

    errorSheet.InternalServerError(
      `Database responded with status ${response.status}`,
      "database.fetchDB"
    );
  }

  return data;
}

// ===================================================
// POR AMOR A DEUS, NÃO ALTERAR A ORDEM DAS FUNÇÕES
// ===================================================

// ---------------- User Management ----------------

async function createUser(username, token) {
  if (!utils.isValidString(username) || !utils.isValidString(token)) {
    errorSheet.BadRequest("Invalid username or token", "data.createUser");
  }

  const existing = await fetchDB(`/users/_search`, {
    method: "POST",
    body: JSON.stringify({
      query: { term: { username } }
    })
  });

  if (existing.hits.total.value > 0) {
    errorSheet.Conflict(`User ${username} already exists`, "data.addUser");
  }

  await fetchDB(`/users/_doc/${token}`, {
    method: "PUT",
    body: JSON.stringify({ username, token, groupAmount: 0 })
  });
}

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

  await fetchDB(`/users/_update/${token}`, {
    method: "POST",
    body: JSON.stringify({
      doc: { groupAmount: newAmount }
    })
  });

  return newAmount;
}

// ---------------- Group Management ----------------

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

async function getGroupDetails(token, id) {
  const group = await validateGroupOwnership(token, id);
  return group._source;
}

async function editGroup(token, id, newName, newDescription) {
  const group = await validateGroupOwnership(token, id);

  const updates = {};
  if (newName) updates.name = newName;
  if (newDescription) updates.description = newDescription;

  if (Object.keys(updates).length > 0) {
    await fetchDB(`/groups/_update/${group._id}`, {
      method: "POST",
      body: JSON.stringify({ doc: updates })
    });
  }
}

async function deleteGroup(token, id) {
  const group = await validateGroupOwnership(token, id);
  await updateUserGroupAmount(token, -1);
  await fetchDB(`/groups/_doc/${group._id}`, { method: "DELETE" });
}

// ---------------- Player Management ----------------

async function addPlayerToGroup(token, id, player) {
  const group = await validateGroupOwnership(token, id);

  validatePlayerInGroup(player, group._source);

  if (group._source.players.length >= 11) {
    errorSheet.BadRequest(
      "Group already has maximum number of players",
      "data.addPlayerToGroup"
    );
  }

  await fetchDB(`/groups/_update/${group._id}`, {
    method: "POST",
    body: JSON.stringify({
      doc: {
        players: [...group._source.players, player]
      }
    })
  });
}

async function removePlayerFromGroup(token, id, playerId) {
  const group = await validateGroupOwnership(token, id);

  const players = group._source.players.filter(p => p.id !== playerId);

  if (players.length === group._source.players.length) {
    errorSheet.NotFound(
      `Player with ID ${playerId} not found in group ${id}`,
      "data.removePlayerFromGroup"
    );
  }

  await fetchDB(`/groups/_update/${group._id}`, {
    method: "POST",
    body: JSON.stringify({ doc: { players } })
  });
}

// ---------------- Player Utils ----------------

function validatePlayerInGroup(player, group) {
  if (!utils.isValidPlayer(player)) {
    errorSheet.InternalServerError("Invalid player object", "data.validatePlayerInGroup");
  }
  validatePlayerIdInGroup(player.id, group);
}

function validatePlayerIdInGroup(playerId, group) {
  if (group.players.find(p => p.id === playerId)) {
    errorSheet.Conflict(
      `Player with id ${playerId} already in group`,
      "data.validatePlayerIdInGroup"
    );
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
    teamId,
    teamName,
    position,
    nationality,
    age
  };
}

// ---------------- Exports ----------------

export const dbData = {
  createUser,
  deleteUser,
  getAllUsers,
  checkUserToken,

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
