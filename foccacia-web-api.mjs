// Handlers do express e disseca o pedido do rest client e retorna uma resposta em json

import services from "./foccacia-services.mjs";

async function getCompetitions (req, resp)
{
    try {
        return await resp.status(200)
    } catch (e) {
        // Chamar Error-Map
        //  if (e == "e1") return resp.status(404).json(e.message)
        //  else resp.status(500).json("Internal Server Error")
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