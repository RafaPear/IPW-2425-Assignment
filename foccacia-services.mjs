// Logic and verification

import fapi from "./fapi-teams-data.mjs"

async function getCompetitions ()
{
    try {
        return await fapi.getCompetitions()
    } catch (e) {
        next(e)
    }
    
}

export const services = {
     getCompetitions
 }
 
export default services