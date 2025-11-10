import { ErrorMap } from "./foccacia-error-map.mjs";
import services from "./foccacia-services.mjs";

async function getCompetitions (res)
{
    try {
        const data = await services.getCompetitions()
        return await data.json(res)
    } catch (e) {
        return ErrorMap(e, res)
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