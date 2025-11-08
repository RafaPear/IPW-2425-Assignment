// Handlers do express e disseca o pedido do rest client e retorna uma resposta em json

import services from "./foccacia-services.mjs";

async function getCompetitions (req, resp)
{
    try {
        const data = await services.getCompetitions(req)
        const simplifiedData = data.competitions.map( competition => ({
            code: competition.code,
            name: competition.name
        }))
        return resp.json(simplifiedData)
    } catch (error) {
        console.error(error)
        if (error.code == "e1") return resp.status(404).json(error.message)
        else resp.status(500).json("Internal Server Error")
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