// Create a string that holds the HTML
const navBarHTML = `
    <nav class="navbar fixed-top navbar-dark bg-black">
        <div class="grid-container w-100">
            <div class="text-start">
                <span class="navbar-brand mb-0 h1 ps-3">FOCCACIA</span>
            </div>
            <div class="text-center">
                <a href="../home/homepage.html" class="btn btn-outline-light btn-sm mx-1">Home</a>
                <a href="../competitions/competitionsList.html" class="btn btn-outline-light btn-sm mx-1">Competitions</a>
                <a href="../groups/groupList.html" class="btn btn-outline-light btn-sm mx-1">Groups</a>
            </div>
            <div class="text-end">
                <a href="../groups/logIn.html" class="btn btn-outline-light btn-sm mx-1">Log In</a>
            </div>
        </div>
    </nav>
`;

// Injects the HTML into the placeholder div
document.getElementById('navBar').innerHTML = navBarHTML;