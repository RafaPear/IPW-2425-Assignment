// Logic and verification

import fapi from "./fapi-teams-data.mjs"

async function getCompetitions ()
{
    //throw {code: 500, message: "Not implemented"}
    return await fapi.getCompetitions()
}

export const services = {
     getCompetitions
 }
 
export default services