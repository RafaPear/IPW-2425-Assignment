import services from "../services/foccacia-logic.mjs";

async function getCompetitions (req, res)
{
    const data = await services.getCompetitions()
    return res.status(200).json(data)
}

async function getTeams (req, res)
{
    const competitionCode = req.params.competitionCode
    const year = req.query.season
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
    const username = req.body.username;
    const token = req.headers.authorization;
    await services.deleteUser(username, token);
    return res.status(200).end();
}

async function getAllUsers (req, res)
{
    const data = await services.getAllUsers();
    return res.status(200).json(data);
}

async function createGroup (req, res)
{
    const token = req.headers.authorization;
    const groupName = req.body.groupName;
    const description = req.body.description;
    const competition = req.body.competition;
    const year = req.body.year;
    await services.createGroup(token, groupName, description, competition, year);
    return res.status(201).end();
}

async function editGroup (req, res)
{

}

async function listAllGroups (req, res)
{

}

async function deleteGroup (req, res)
{

}

async function getGroupDetails (req, res)
{

}

async function addPlayer (req, res)
{
    // Header authorization
    const token = req.headers.authorization;
    const groupName = req.params.groupName;
    const player = req.body.player;
    await services.addPlayer(token, groupName, player);
    return res.status(200).end();
}

async function removePlayer (req, res)
{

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