import crypto from 'node:crypto';
import utils from "../../utils/foccacia-utils.mjs";

export default function webapiFunction(services) {
    /**
     * Retrieves a list of competitions.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function getCompetitions(req, res) {
        const data = await services.getCompetitions();
        res.status(200).json(data);
    }

    /**
     * Retrieves a list of teams for a specific competition and season.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function getTeams(req, res) {
        const season = parseInt(req.query.season);

        // Validate season parameter
        if (isNaN(season)) {
            return res.status(400).json({
                error: "Bad Request",
                cause: "Season must be a valid number"
            });
        }

        const data = await services.getTeams(req.params.competitionCode, season);
        res.status(200).json(data);
    }

    /**
     * Creates a new user with a randomly generated token.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function createUser(req, res) {
        const {username, password} = req.body;

        // Validate required fields
        if (!utils.isValidString(username) || !utils.isValidString(password)) {
            return res.status(400).json({
                error: "Bad Request",
                cause: "Missing required fields: username and password"
            });
        }

        const token = crypto.randomUUID();
        await services.createUser(username, token, password);
        res.status(201).json({username, token});
    }

    /**
     * Deletes a user based on their authentication token.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function deleteUser(req, res) {
        await services.deleteUser(utils.parseAuthToken(req));
        res.status(204).end();
    }

    /**
     * Creates a new group for a user.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function createGroup(req, res) {
        const {name, description, competition, year} = req.body;

        // Validate required fields
        if (!name || !description || !competition || !year) {
            return res.status(400).json({
                error: "Bad Request",
                cause: "Missing required fields: name, description, competition, and year"
            });
        }

        await services.createGroup(utils.parseAuthToken(req), name, description, competition, year);
        res.status(201).end();
    }

    /**
     * Edits the details of an existing group.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function editGroup(req, res) {
        const {name, description} = req.body;
        const groupId = parseInt(req.params.groupId);

        // Validate group ID
        if (isNaN(groupId)) {
            return res.status(400).json({
                error: "Bad Request",
                cause: "Group ID must be a valid number"
            });
        }

        await services.editGroup(utils.parseAuthToken(req), groupId, name, description);
        res.status(200).end();
    }

    /**
     * Lists all groups associated with a user.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function listAllGroups(req, res) {
        res.status(200).json(await services.listAllGroups(utils.parseAuthToken(req)));
    }

    /**
     * Deletes a group based on its ID.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function deleteGroup(req, res) {
        await services.deleteGroup(utils.parseAuthToken(req), parseInt(req.params.groupId));
        res.status(204).end();
    }

    /**
     * Retrieves the details of a specific group.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function getGroupDetails(req, res) {
        res.status(200).json(await services.getGroupDetails(utils.parseAuthToken(req), parseInt(req.params.groupId)));
    }

    /**
     * Adds a player to a group.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function addPlayer(req, res) {
        await services.addPlayer(utils.parseAuthToken(req), parseInt(req.params.groupId), parseInt(req.params.playerId));
        res.status(200).end();
    }

    /**
     * Removes a player from a group.
     *
     * @param {Object} req - The HTTP request object.
     * @param {Object} res - The HTTP response object.
     * @returns {Promise<void>} - A promise that resolves when the response is sent.
     */
    async function removePlayer(req, res) {
        await services.removePlayer(utils.parseAuthToken(req), parseInt(req.params.groupId), parseInt(req.params.playerId));
        res.status(200).end();
    }

    /**
     * Authenticates a user based on their token.
     * @param {string} token - The user's authentication token.
     * @returns {Promise<boolean>} - A promise that resolves to true if the user is authenticated, false otherwise.
     */
    const authUser = (token) => services.authUser(token);

    return {
        getCompetitions,
        getTeams,
        createUser,
        deleteUser,
        createGroup,
        editGroup,
        listAllGroups,
        deleteGroup,
        getGroupDetails,
        addPlayer,
        removePlayer,
        authUser,
    }
}
