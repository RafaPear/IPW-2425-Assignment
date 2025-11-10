import { apiConfig } from "./apiConfig.js";

async function getCompetitions() 
{
    try {
        return await fetch(apiConfig.buildURL('competitions'))
    } catch {
        console.error(error);
        return 
    }
}

export const fapi = {
    getCompetitions,
}

export default fapi