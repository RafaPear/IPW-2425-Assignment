export default function webuiFunction(services) {
    function home(req, resp) {
        resp.render("home")
    }

    async function competitionsList(req, resp) {
        const competitions = await services.getCompetitions()
        resp.render("competitionsList", { competition: competitions })
    }

    return {
        home,
        competitionsList
    }
}