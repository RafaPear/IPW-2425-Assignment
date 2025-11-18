/**
 * Provides base URL and endpoint builders for accessing football data.
 * buildURL function constructs full API URLs based on endpoint and parameters.
 * @module apiConfig
 */
export const apiConfig = {
    /**
     * Builds the full API URL for a given endpoint and parameters.
     * 
     * @param {string} endPoint - The endpoint identifier.
     * @param {Object} params - Parameters required to build the URL.
     * @returns {string} - The full API URL.
     * @throws Will throw an error if the endpoint is not found or required parameters are missing.
     */
    buildURL(endPoint, params = {}) {
        const path = this.endPoints[endPoint]

        if (!path) throw new Error(`Endpoint ${endPoint} not found`)
        
        return this.baseUrl + path(params)
    },

    baseUrl: "http://api.football-data.org/v4/",

    endPoints: {
        competitions: ({ competitionCode }) => {
            return competitionCode ? `competitions/${competitionCode}/` : "competitions/"
        },

        teams: function ({ competitionCode, year }) 
        {
            let path = ""
            if (competitionCode) {
                path = apiConfig.endPoints.competitions({ competitionCode }) + "teams?"
            } else if (!competitionCode) {
                throw new Error("<competitionCode> parameter is required.")
            } 
            if (year) {
                path += `season=${year}`
            } else {
                throw new Error("<year> parameter is required.");
            }
            return `${path}`
        },
    },
}
