import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {
  function home(req, resp) {
    resp.render("index")
  }

  function logIn(req, resp) {
    resp.render("logIn/logIn")
  }

  async function getCompetitions(req, resp) {
    const competitions = await services.getCompetitions()
    resp.render("competitions/getCompetitions", { competition: competitions })
  }

  async function getTeams(req, resp) {
    const teams = await services.getTeams(req.params.competitionCode, parseInt(req.query.season));
    resp.render("competitions/getTeams", teams)
  }

    async function listAllGroups(req, resp) {
        const groups = await services.listAllGroups(utils.parseAuthToken(req))
    }

    return {
        home,
        logIn,
        getCompetitions,
        getTeams,
        listAllGroups,
        //createUser,
        //deleteUser,
        //getAllUsers,
        //createGroup,
        //editGroup,
        //deleteGroup,
        //getGroupDetails,
        //addPlayer,
        //removePlayer,
    }
}
