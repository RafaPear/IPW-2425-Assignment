// Logic and verification

import fapi from "./fapi-teams-data.mjs"

async function getCompetitions ()
{
    return await fapi.getCompetitions()
}

export const services = {
     getCompetitions
 }
 
export default services