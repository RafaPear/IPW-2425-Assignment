/**
 * Provides base URL and endpoint builders for accessing football data.
 * buildURL function constructs full API URLs based on endpoint and parameters.
 *  @module apiConfig
 */
export const apiConfig = {
    baseUrl: "http://api.football-data.org/v4/",

    endPoints: {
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
                path = apiConfig.endPoints.competitions({ competitionCode }) + "teams?";
            } else {
                throw new Error("Competition code parameter is required");
            }
            return `${path}season=${year}`
        },
    },

    /**
     * Builds the full API URL for a given endpoint and parameters.
     * @param {string} endPoint - The endpoint identifier (e.g., 'competitions', 'teams').
     * @param {Object} params - Parameters required to build the URL.
     * @returns {string} - The full API URL.
     * @throws Will throw an error if the endpoint is not found or required parameters are missing.
     */
    buildURL(endPoint, params = {}) {
        const path = this.endPoints[endPoint]

        if (!path) throw new Error(`Endpoint ${endPoint} not found`)
        
        return this.baseUrl + path(params)
    }

    //Fazer um buildError?

}

export function getCompetition(code) {
    apiConfig.endPoints.competitions({ competitionCode: code})
}

export function getTeams(competitionCode, teamId, year) {
    apiConfig.endPoints.teams({ competitionCode, teamId, year })
}

apiConfig.buildURL('competitions', { competitionCode: '2166' })
apiConfig.buildURL('teams', { competitionCode: '2166',teamId: '1234', year: 2021 })