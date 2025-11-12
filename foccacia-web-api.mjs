import { ErrorMap } from "./foccacia-error-map.mjs";
import services from "./foccacia-services.mjs";

async function getCompetitions (req, resp)
{
    try {
        const data = await services.getCompetitions()
        return await data.json(resp)
    } catch (e) {
        return ErrorMap(e, resp)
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