async function getCompetitions() 
{
    return await fetch(`http://api.football-data.org/v4/competitions`)
}

export const fapi = {
    getCompetitions
}

export default fapi