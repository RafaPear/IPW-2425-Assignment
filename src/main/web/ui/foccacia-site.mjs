import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {

  function home(req, resp) {
    resp.render("index")
  }
  
  function getLogIn(req, resp) {
    resp.render("users/logIn")
  }
  
  async function createUser(req, resp) {
    const token = crypto.randomUUID()
    await services.createUser(req.body.username, token)
    resp.status(201).json({ username: req.body.username, token });
  }

  async function postLogIn(req, resp) {
    const username = req.body.username;
    const token = req.body.token;
    try {
        // SET THE COOKIE
        resp.cookie('username', req.user.username, { httpOnly: false, secure: false });
        resp.cookie('token', req.user.token, { httpOnly: true, secure: false });
        resp.redirect('/');
    } catch (err) {
        // If auth fails, show the login page again with an error
        resp.render("users/logIn", { error: "Invalid Token or Username" });
    }
  }

  function postLogOut(req, resp) {
    req.logout(() => {
      resp.clearCookie('username');
      resp.clearCookie('token');
      resp.redirect('/');
    });
  }

  async function getCompetitions(req, resp) {
    const competitions = await services.getCompetitions()
    resp.render("competitions/getCompetitions", { competition: competitions })
  }

  async function getTeams(req, resp) {
    const teams = await services.getTeams(req.params.competitionCode, parseInt(req.query.season));
    resp.render("competitions/getTeams", { teams: teams })
  }

  async function listAllGroups(req, resp) {
    const groups = await services.listAllGroups(req.user.token)
    resp.render("groups/groupsList", { groups: groups })
  }

  async function getCreateGroup(req, resp) {
    resp.render("groups/createGroup")
  }

  async function createGroup(req, resp) {
    const { name, description, competition, year } = req.body;
    await services.createGroup(req.user.token, name, description, competition, parseInt(year));
    resp.redirect('/groups');
  }
  async function getGroupDetails(req, resp) {
    const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
    resp.render("groups/groupDetails", { group });
  }

  async function getEditGroup(req, resp) {
    const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
    resp.render("groups/editGroup", { group });
  }

  async function editGroup(req, resp) {
    const { name, description, competition, year } = req.body;
    await services.editGroup(req.user.token, parseInt(req.params.groupId), name, description, competition, parseInt(year));
    resp.redirect('/groups');
  }

  async function deleteGroup(req, resp) {
    await services.deleteGroup(req.user.token, parseInt(req.params.groupId));
    resp.redirect('/groups');
  }

  async function getAddPlayer(req, resp) {
    const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
    resp.render("groups/addPlayer", { group });
  }

  async function addPlayer(req, resp) {
    const { playerId } = req.body;
    await services.addPlayer(req.user.token, parseInt(req.params.groupId), parseInt(playerId));
    resp.redirect(`/groups/${req.params.groupId}`);
  }

  async function getRemovePlayer(req, resp) {
    const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
    resp.render("groups/removePlayer", { group });
  }

  async function removePlayer(req, resp) {
    const { playerId } = req.body;
    await services.removePlayer(req.user.token, parseInt(req.params.groupId), parseInt(playerId));
    resp.redirect(`/groups/${req.params.groupId}`);
  }

  return {
    // Home
    home,
    
    // Competitions
    getCompetitions,
    getTeams,

    // Login
    getLogIn,
    postLogIn,
    postLogOut,

    // Users
    createUser,
    //deleteUser,
    //getAllUsers,

    // Groups
    listAllGroups,
    getCreateGroup,
    createGroup,
    getGroupDetails,
    getEditGroup,
    editGroup,
    deleteGroup,
    getAddPlayer,
    addPlayer,
    getRemovePlayer,
    removePlayer,
  }
}
