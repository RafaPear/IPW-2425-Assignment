import fapi from "../Data/foccacia-fapi-data.mjs"

async function getCompetitions ()
{
    return await fapi.getCompetitions()
}

async function getTeams (competitionCode, year)
{
    return await fapi.getTeams(competitionCode, year)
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