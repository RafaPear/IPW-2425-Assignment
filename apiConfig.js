/**
 * Provides base URL and endpoint builders for accessing football data.
 * buildURL function constructs full API URLs based on endpoint and parameters.
 *  @module apiConfig
 */
export const apiConfig = {
    baseUrl: "http://api.football-data.org/v4/",

    endPointers: {
        competitions: ({ competitionCode }) => {
            return competitionCode ? `competitions/${competitionCode}/`
                : `competitions/`
        },

        teams: function ({ competitionCode, teamId, year }) {
            let path = "";
            if (!year) throw new Error("Year parameter is required");

            if (teamId) {
                path = `teams/${teamId}?`;
            } else if (competitionCode) {
                path = apiConfig.endPointers.competitions({ competitionCode }) + "teams?";
            } else {
                throw new Error("Competition code parameter is required");
            }
            return `${path}season=${year}`
        },
    },

    /**
     * Builds the full API URL for a given endpoint and parameters.
     * @param {string} endPointer - The endpoint identifier (e.g., 'competitions', 'teams').
     * @param {Object} params - Parameters required to build the URL.
     * @returns {string} - The full API URL.
     * @throws Will throw an error if the endpoint is not found or required parameters are missing.
     */
    buildURL(endPointer, params = {}) {
        const path = this.endPointers[endPointer]

        if (!path) throw new Error(`Endpoint ${endPointer} not found`)
        
        return this.baseUrl + path(params)
    }

    //Fazer um buildError?

}
