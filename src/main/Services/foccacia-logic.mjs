import fapi from "../Data/foccacia-fapi-data.mjs";
import { errorSheet } from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

export default async function servicesFunction(data) {

  // Initialize admin user
  if (utils.isValidString(ADMIN_TOKEN)) {
    try {
      await data.createUser("admin", ADMIN_TOKEN)
      utils.logInfo("Admin user created successfully", "servicesFunction");
    } catch (err) {
      if (err.code === 409) utils.logInfo("Admin user already exists", "servicesFunction");
      else utils.logWarning(`Failed to create admin user: ${err.message || err}`, "servicesFunction");
    }
  }

  // Helper function for validation
  function validate(condition, message, context) {
    if (!condition) errorSheet.BadRequest(message, context);
  }

  async function getCompetitions() {
    return fapi.getCompetitions();
  }

  async function getTeams(competitionCode, year) {
    validate(utils.isValidString(competitionCode), `Invalid competitionCode ${competitionCode}`, "services.getTeams");
    validate(utils.isValidNumber(year) && year > 0, `Invalid year ${year}`, "services.getTeams");
    return fapi.getTeams(competitionCode, year);
  }

  async function createUser(username, token) {
    validate(utils.isValidString(token), `Invalid token ${token}`, "services.createUser");
    validate(utils.isValidString(username), `Invalid user ${username}`, "services.createUser");
    return data.createUser(username, token);
  }

  async function deleteUser(token) {
    validate(utils.isValidString(token), `Invalid token ${token}`, "services.deleteUser");
    return data.deleteUser(token);
  }

  function getAllUsers() {
    return data.getAllUsers();
  }

  async function authUser(token) {
    validate(utils.isValidString(token), `Invalid token ${token}`, "services.authUser");
    return data.checkUserToken(token);
  }

  async function createGroup(token, groupName, description, competition, year) {
    const context = "services.createGroup";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidString(groupName), `Invalid groupName ${groupName}`, context);
    validate(utils.isValidString(description), `Invalid description ${description}`, context);
    validate(utils.isValidString(competition), `Invalid competition ${competition}`, context);
    validate(utils.isValidNumber(year) && year > 0, `Invalid year ${year}`, context);
    return data.createGroup(token, groupName, description, competition, year);
  }

  async function editGroup(token, groupId, newName, newDescription) {
    const context = "services.editGroup";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
    if (newName !== undefined) validate(utils.isValidString(newName), `Invalid newName ${newName}`, context);
    if (newDescription !== undefined) validate(utils.isValidString(newDescription), `Invalid newDescription ${newDescription}`, context);
    return data.editGroup(token, groupId, newName, newDescription);
  }

  async function listAllGroups(token) {
    const context = "services.listAllGroups";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    const values = await data.listAllGroups(token);
    utils.logInfo(`listAllGroups found ${values.length} groups for token`, context);
    return values;
  }

  async function deleteGroup(token, groupId) {
    const context = "services.deleteGroup";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
    return data.deleteGroup(token, groupId);
  }

  async function getGroupDetails(token, groupId) {
    const context = "services.getGroupDetails";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
    return data.getGroupDetails(token, groupId);
  }

  async function addPlayer(token, groupId, playerId) {
    const context = "services.addPlayer";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
    validate(utils.isValidNumber(playerId), `Invalid playerId ${playerId}`, context);

    const groupDetails = await data.getGroupDetails(token, groupId);
    if (!groupDetails) errorSheet.NotFound(`Group with ID ${groupId} not found`, context);

    const response = await fapi.getTeams(groupDetails.competition, groupDetails.year);
    if (!response) errorSheet.InternalServerError(`Failed to fetch teams for competition ${groupDetails.competition}`, context);

    const playerDetails = response.flatMap(team => team.players).find(p => p.id === playerId);
    if (!playerDetails) {
      errorSheet.BadRequest(`Player with id ${playerId} not found in competition ${groupDetails.competition} for year ${groupDetails.year}`, context);
    }

    const age = playerDetails.dateOfBirth
      ? new Date(Date.now() - new Date(playerDetails.dateOfBirth)).getUTCFullYear() - 1970
      : null;

    if (age === null) errorSheet.InternalServerError(`Invalid player data`, context);

    const parsedPlayer = data.playerObjectBuilder(
      playerDetails.id,
      playerDetails.name,
      playerDetails.currentTeam.id,
      playerDetails.currentTeam.name,
      playerDetails.position,
      playerDetails.nationality,
      age
    );

    return data.addPlayerToGroup(token, groupId, parsedPlayer);
  }

  async function removePlayer(token, groupId, playerId) {
    const context = "services.removePlayer";
    validate(utils.isValidString(token), `Invalid token ${token}`, context);
    validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
    validate(utils.isValidNumber(playerId), `Invalid playerId ${playerId}`, context);
    return data.removePlayerFromGroup(token, groupId, playerId);
  }

  return {
    getCompetitions,
    getTeams,
    createUser,
    deleteUser,
    getAllUsers,
    authUser,
    createGroup,
    editGroup,
    listAllGroups,
    deleteGroup,
    getGroupDetails,
    addPlayer,
    removePlayer,
  }
}
