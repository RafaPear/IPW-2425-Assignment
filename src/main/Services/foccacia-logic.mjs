import fapi from "../Data/foccacia-fapi-data.mjs";
import {errorSheet} from "../error/foccacia-error.mjs";
import utils from "../utils/foccacia-utils.mjs";

export default async function servicesFunction(data) {

    /**
     * Helper function for validation.
     * Throws a BadRequest error if condition is false.
     */
    function validate(condition, message, context) {
        if (!condition) errorSheet.BadRequest(message, context);
    }

    /**
     * Retrieves all available competitions.
     * @returns {Promise<Array>} List of competitions
     */
    async function getCompetitions() {
        return fapi.getCompetitions();
    }

    /**
     * Retrieves teams for a specific competition and season.
     *
     * @param {string} competitionCode - Competition identifier
     * @param {number} year - Season year
     * @returns {Promise<Array>} List of teams
     */
    async function getTeams(competitionCode, year) {
        validate(utils.isValidString(competitionCode), `Invalid competition code: expected non-empty string, received ${competitionCode}`, "services.getTeams");
        validate(utils.isValidNumber(year) && year > 0, `Invalid year: expected positive number, received ${year}`, "services.getTeams");
        return fapi.getTeams(competitionCode, year);
    }

    /**
     * Retrieves specific team details.
     *
     * @param {number} teamId - Team unique identifier
     * @returns {Promise<Object>} Team details
     */
    async function getTeam(teamId) {
        // teamId might come as string from URL params, convert to number
        const id = Number(teamId);
        validate(utils.isValidNumber(id), `Invalid team ID: expected number, received ${teamId}`, "services.getTeam");
        return fapi.getTeam(id);
    }

    /**
     * Creates a new user.
     *
     * @param {string} username - User's name
     * @param {string} token - User's unique token
     * @param {string} password - User's password
     * @returns {Promise<Object>} Created user object
     */
    async function createUser(username, token, password) {
        validate(utils.isValidString(token), `Invalid token: expected non-empty string, received ${token}`, "services.createUser");
        validate(utils.isValidString(username), `Invalid username: expected non-empty string, received ${username}`, "services.createUser");
        return data.createUser(username, token, password);
    }

    /**
     * Verifies user credentials.
     *
     * @param {string} username
     * @param {string} password
     * @returns {Promise<Object|null>} User object if verified, null otherwise
     */
    async function verifyUser(username, password) {
        validate(utils.isValidString(username), "Invalid username: expected non-empty string", "services.verifyUser");
        validate(utils.isValidString(password), "Invalid password: expected non-empty string", "services.verifyUser");
        // This assumes data layer has checkUserCredentials
        if (data.checkUserCredentials) {
            return data.checkUserCredentials(username, password);
        }
        return null;
    }

    /**
     * Retrieves a user by their token.
     *
     * @param {string} token
     * @returns {Promise<Object|null>} User object or null
     */
    async function getUserByToken(token) {
        if (data.getUserByToken) {
            return data.getUserByToken(token);
        }
        return null;
    }

    /**
     * Updates a user's password.
     *
     * @param {string} token - User's token
     * @param {string} oldPassword - Current password
     * @param {string} newPassword - New password
     * @returns {Promise<void>}
     */
    async function updatePassword(token, oldPassword, newPassword) {
        validate(utils.isValidString(token), `Invalid token`, "services.updatePassword");
        validate(utils.isValidString(oldPassword), `Invalid old password`, "services.updatePassword");
        validate(utils.isValidString(newPassword), `Invalid new password`, "services.updatePassword");

        if (data.updateUserPassword) {
            return data.updateUserPassword(token, oldPassword, newPassword);
        }
        throw new Error("Data layer does not support password update");
    }

    /**
     * Deletes a user account.
     *
     * @param {string} token
     * @returns {Promise<boolean>} True if deleted
     */
    async function deleteUser(token) {
        validate(utils.isValidString(token), `Invalid token ${token}`, "services.deleteUser");
        return data.deleteUser(token);
    }

    /**
     * Retrieves all users (Admin only likely).
     * @returns {Promise<Array>} List of users
     */
    function getAllUsers() {
        return data.getAllUsers();
    }

    /**
     * Authenticates a user based on token.
     *
     * @param {string} token
     * @returns {Promise<Object|null>} User object if valid
     */
    async function authUser(token) {
        validate(utils.isValidString(token), `Invalid token ${token}`, "services.authUser");
        return data.checkUserToken(token);
    }

    /**
     * Creates a new group.
     *
     * @param {string} token - Creator's token
     * @param {string} groupName
     * @param {string} description
     * @param {string} competition
     * @param {number} year
     * @returns {Promise<Object>} Created group
     */
    async function createGroup(token, groupName, description, competition, year) {
        const context = "services.createGroup";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        validate(utils.isValidString(groupName), `Invalid groupName ${groupName}`, context);
        validate(utils.isValidString(description), `Invalid description ${description}`, context);
        validate(utils.isValidString(competition), `Invalid competition ${competition}`, context);
        validate(utils.isValidNumber(year) && year > 0, `Invalid year ${year}`, context);
        return data.createGroup(token, groupName, description, competition, year);
    }

    /**
     * Edits an existing group.
     *
     * @param {string} token - Owner's token
     * @param {number} groupId
     * @param {string} newName
     * @param {string} newDescription
     * @returns {Promise<Object>} Updated group
     */
    async function editGroup(token, groupId, newName, newDescription) {
        const context = "services.editGroup";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
        if (newName !== undefined) validate(utils.isValidString(newName), `Invalid newName ${newName}`, context);
        if (newDescription !== undefined) validate(utils.isValidString(newDescription), `Invalid newDescription ${newDescription}`, context);
        return data.editGroup(token, groupId, newName, newDescription);
    }

    /**
     * Lists all groups associated with a user.
     *
     * @param {string} token
     * @returns {Promise<Array>} List of groups
     */
    async function listAllGroups(token) {
        const context = "services.listAllGroups";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        const values = await data.listAllGroups(token);
        utils.logInfo(`listAllGroups found ${values.length} groups for token`, context);
        return values;
    }

    /**
     * Deletes a group.
     *
     * @param {string} token - Owner's token
     * @param {number} groupId
     * @returns {Promise<boolean>} True if deleted
     */
    async function deleteGroup(token, groupId) {
        const context = "services.deleteGroup";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
        return data.deleteGroup(token, groupId);
    }

    /**
     * Retrieves details of a specific group.
     *
     * @param {string} token
     * @param {number} groupId
     * @returns {Promise<Object>} Group details
     */
    async function getGroupDetails(token, groupId) {
        const context = "services.getGroupDetails";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);
        return data.getGroupDetails(token, groupId);
    }

    /**
     * Adds a player to a group.
     * Validates if player exists in the competition.
     *
     * @param {string} token - Creator's token
     * @param {number} groupId
     * @param {number} playerId
     * @returns {Promise<Object>} Updated group
     */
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

    /**
     * Removes one or more players from a group.
     *
     * @param {string} token - Owner's token
     * @param {number} groupId
     * @param {number|Array<number>} playerIds
     * @returns {Promise<Object>} Updated group
     */
    async function removePlayer(token, groupId, playerIds) {
        const context = "services.removePlayer";
        validate(utils.isValidString(token), `Invalid token ${token}`, context);
        validate(utils.isValidNumber(groupId), `Invalid groupId ${groupId}`, context);

        const ids = Array.isArray(playerIds) ? playerIds : [playerIds];
        if (ids.length === 0) errorSheet.BadRequest("No players specified for removal", context);
        ids.forEach(id => validate(utils.isValidNumber(id), `Invalid playerId ${id}`, context));

        return data.removePlayerFromGroup(token, groupId, playerIds);
    }

    return {
        getCompetitions,
        getTeams,
        getTeam,
        createUser,
        verifyUser,
        getUserByToken,
        updatePassword,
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
