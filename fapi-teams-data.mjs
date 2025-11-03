async function getCompetitions() 
{
    try {
        return await fetch(`http://api.football-data.org/v4/competitions`)
    } catch {
        console.error(error);
        return 
    }

}

export const fapi = {
    getCompetitions
}

export default fapi