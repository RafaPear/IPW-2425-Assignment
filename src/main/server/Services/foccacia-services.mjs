import fapi from "../Data/fapi-teams-data.mjs"

async function getCompetitions ()
{
    return await fapi.getCompetitions()
}

async function getTeams ()
{
    return await fapi.getTeams()
}

async function createUser ()
{

}

async function createGroup ()
{

}

async function editGroup ()
{

}

async function listAllGroups ()
{

}

async function deleteGroup ()
{

}

async function getGroupDetails ()
{

}

async function addPlayer ()
{

}

async function removePlayer ()
{

}

export const services = {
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
 
export default services