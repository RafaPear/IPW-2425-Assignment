import services from "./foccacia-services.mjs";

async function getCompetitions ()
{
    try {
        return await services.getCompetitions()
    } catch (e) {
        // Chamar Error-Map

    }
}

async function getTeams ()
{
    
}

export const webApi = {
    getCompetitions,
    getTeams,
    // createUser,
    // createGroup,
    // editGroup,
    // listAllGroups,
    // deleteGroup,
    // getGroupDetails,
    // addPlayer,
    // removePlayer
}

export default webApi