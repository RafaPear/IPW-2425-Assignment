import { errorSheet } from "../error/foccacia-error.mjs";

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

        if (!path) errorSheet.NotFound(`Endpoint ${endPoint} not found`)
        
        return this.baseUrl + path(params)
    },

    baseUrl: "http://api.football-data.org/v4/",

    endPoints: {
        competitions: ({ competitionCode }) => {
            return competitionCode ? `competitions/${competitionCode}/` : "competitions/"
        },

        teams: function ({ competitionCode, year }) 
        {
            if (!competitionCode) {
                errorSheet.BadRequest("<competitionCode> parameter is required.");
            }
            if (!year) {
                errorSheet.BadRequest("<year> parameter is required.");
            }
            const base = apiConfig.endPoints.competitions({ competitionCode })
            return `${base}teams?season=${year}`
        },

        person: ({ id }) => {
            if (!id) {
                errorSheet.BadRequest("<id> parameter is required.");
            }
            return `persons/${id}`
        },
    },
}
