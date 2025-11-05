async function getCompetitions() 
{
    try {
        const data = await fetch(`http://api.football-data.org/v4/competitions`)
        const simplifiedData = data.competitions.map( competition => ({
            code: competition.code,
            name: competition.name
        }))
        //TODO, fix this
        const body = {}
        return body.json(simplifiedData)
        //
    } catch (e) {
        // Ver melhor a cause
        return e.throw(errorSheet.NotFound(), { cause: e })
    }
}

export const fapi = {
    getCompetitions
}

export default fapi