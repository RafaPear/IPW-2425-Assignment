import services from "../Services/foccacia-logic.mjs";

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

}

async function createGroup (req, res)
{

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

}

async function removePlayer (req, res)
{

}

export const webApi = {
    getCompetitions,
    getTeams,
    createUser,
    createGroup,
    editGroup,
    listAllGroups,
    deleteGroup,
    getGroupDetails,
    addPlayer,
    removePlayer
}

export default webApi