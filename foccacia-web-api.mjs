// Handlers do express e disseca o pedido do rest client e retorna uma resposta em json

import services from "./foccacia-services.mjs";

async function getCompetitions (req, resp)
{
    try {
        const data = await services.getCompetitions(req)
        const simplified = data.competitions.map( competition => ({
            code: competition.code,
            name: competition.name
        }))
        return resp.json(simplified)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: 'Erro ao obter competições' })
    }
}

async function getTeams ()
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