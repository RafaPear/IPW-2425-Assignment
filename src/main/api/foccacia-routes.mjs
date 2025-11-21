import services from "../services/foccacia-logic.mjs";
import utils from "../utils/foccacia-utils.mjs";

async function getCompetitions (req, res)
{
    const data = await services.getCompetitions()
    return res.status(200).json(data)
}

async function getTeams (req, res)
{
    const competitionCode = req.params.competitionCode
    const year = parseInt(req.query.season)
    const data = await services.getTeams(competitionCode, year)
    return res.status(200).json(data)
}

async function createUser (req, res)
{   
    const username = req.body.username;
    const token = crypto.randomUUID();
    await services.createUser(username, token);
    return res.status(201).json({ "username": username, "token": token });
}

async function deleteUser (req, res)
{
    const token = utils.parseAuthToken(req);
    await services.deleteUser(token);
    return res.status(204).end();
}

async function getAllUsers (req, res)
{
    const data = await services.getAllUsers();
    return res.status(200).json(data);
}

async function createGroup (req, res)
{
    const token = utils.parseAuthToken(req);
    const groupName = req.body.name;
    const description = req.body.description;
    const competition = req.body.competition;
    const year = req.body.year;
    await services.createGroup(token, groupName, description, competition, year);
    return res.status(201).end();
}

async function editGroup (req, res)
{
    const token = utils.parseAuthToken(req);
    const groupId = parseInt(req.params.groupId);
    const groupName = req.body.name;
    const description = req.body.description;
    await services.editGroup(token, groupId, groupName, description);
    return res.status(200).end();
}

async function listAllGroups (req, res)
{
    const token = utils.parseAuthToken(req);
    const data = await services.listAllGroups(token);
    return res.status(200).json(data);
}

async function deleteGroup (req, res)
{
    const token = utils.parseAuthToken(req);
    const groupId = parseInt(req.params.groupId);
    await services.deleteGroup(token, groupId);
    return res.status(204).end();
}

async function getGroupDetails (req, res)
{
    const token = utils.parseAuthToken(req);
    const groupId = parseInt(req.params.groupId);
    const data = await services.getGroupDetails(token, groupId);
    return res.status(200).json(data);
}

async function addPlayer (req, res)
{
    // Header authorization
    const token = utils.parseAuthToken(req);
    const groupId = parseInt(req.params.groupId);
    const playerId = parseInt(req.params.playerId);
    await services.addPlayer(token, groupId, playerId);
    return res.status(200).end();
}

async function removePlayer (req, res)
{
    const token = utils.parseAuthToken(req);
    const groupId = parseInt(req.params.groupId);
    const playerId = parseInt(req.params.playerId);
    await services.removePlayer(token, groupId, playerId);
    return res.status(200).end();
}

async function authUser (token)
{
    return services.authUser(token);
}

export const webApi = {
    getCompetitions,
    getTeams,
    createUser,
    deleteUser,
    getAllUsers,
    createGroup,
    editGroup,
    listAllGroups,
    deleteGroup,
    getGroupDetails,
    addPlayer,
    removePlayer,
    authUser,
}

export default webApi