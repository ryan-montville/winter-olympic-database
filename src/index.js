import { initApp } from "./app.js";
import { loadCsv, makeElement } from "./utils.js";

const main = document.querySelector("main");
const tabsBar = document.getElementById("tabs");
const athletesSection = document.getElementById("athletes");
const teamsSection = document.getElementById("teams");

await initApp();
const athleteData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/athlete.csv");
const participatesInData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/participates_in.csv");
const competesInData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/competes_in.csv");
const eventsData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/event.csv");
const teamData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/team.csv");
//team_id,team_name,gender_category
const teamMembersData = await loadCsv("https://raw.githubusercontent.com/ryan-montville/winter-olympic-database/refs/heads/main/datasets/team_member.csv");

function getEventName(eventId) {
    //event_id,sport_id,event_name,gender_category,date,time,event_type,venue_id
    const eventResult = eventsData.find(event => event["event_id"] === eventId);
    if (eventResult) {
        return eventResult["event_name"];
    } else {
        return eventId;
    }
}

function getMedalEmoji(ranking) {
    if (ranking === 1) {
        return "🥇";
    } else if (ranking === 2) {
        return "🥈";
    } else if (ranking === 3) {
        return "🥉";
    } else {
        return "";
    }
}

function getSport(sportId) {
    switch(sportId) {
        case 1:
            return "Alpine Skiing";
        case 2:
            return "Biathlon";
        case 3:
            return "Bobsleigh";
        case 4:
            return "Cross-Country Skiing";
        case 5:
            return "Curling";
        case 6:
            return "Figure Skating";
        case 7:
            return "Freestyle Skiing";
        case 8:
            return "Ice Hockey";
        case 9:
            return "Luge";
        case 10:
            return "Nordic Combined";
        case 11:
            return "Short Track Speed Skating";
        case 12:
            return "Skeleton";
        case 13:
            return "Ski Jumping";
        case 14:
            return "Ski Mountaineering";
        case 15:
            return "Snowboard";
        case 16:
            return "Speed Skating";
    }
}

function createEventsUl(resultsArray) {
    return resultsArray.reduce((acc, currentEvent) => {
        const eventDetails = events.get(currentEvent["eventId"]);
        if (eventDetails["eventName"] !== "To be defined") {
            acc.append(makeElement("li", null, null, `${eventDetails["date"]} ${eventDetails["eventName"]} ${getMedalEmoji(currentEvent["ranking"])}`));
        }
        return acc;
    }, document.createElement("ul"));
}

const events = new Map();
eventsData.forEach(event => {
    events.set(event["event_id"], {sportName: getSport(event["sport_id"]), eventName: event["event_name"], genderCategory: event["gender_category"], date: event["date"], time: event["time"], eventType: event["event_type"]});
});

const athletes = new Map();
athleteData.forEach(athlete => {
    const resultsData = participatesInData.filter(row => row["athlete_id"] === athlete["athlete_id"]);
    const results = resultsData.reduce((acc, currentEvent) => {
        acc.push({eventId: currentEvent["event_id"], ranking: currentEvent["ranking"]});
        return acc;
    }, []);
    athletes.set(athlete["athlete_id"], {Name: athlete["athlete_name"], gender: athlete["gender"], DOB: athlete["date_of_birth"], countryCode: athlete["country_code"], indResults: results});
});

const teams = new Map();
teamData.forEach(team => {
    const resultsData = competesInData.filter(row => row["team_id"] === team["team_id"]);
    const results = resultsData.reduce((acc, currentEvent) => {
        acc.push({eventId: currentEvent["event_id"], ranking: currentEvent["ranking"]});
        return acc;
    }, []);
    const teamMembers = teamMembersData.filter(member => member["team_id"] === team["team_id"]);
    let members = [];
    teamMembers.forEach(member => {
        const athlete = athletes.get(member["athlete_id"]);
        members.push(member["athlete_id"]);
        athlete["teamResults"] = results;
    });
    teams.set(team["team_id"], {teamName: team["team_name"], genderCategory: team["gender_category"], teamMembers: members, results: results});
    //team_id,team_name,gender_category
});

function displayAthletes() {
    athletes.forEach(athlete => {
        const flagImg = document.createElement("img");
        flagImg.src = `https://flagsapi.com/${athlete["countryCode"]}/flat/64.png`;
        const athleteArticle = makeElement("article", null, null, null);
        const athleteH3 = makeElement("h3", null, null, athlete["Name"]);
        const athleteInfo = makeElement("section", null, null, null);
        const athleteStats = makeElement("p", null, null, `gender: ${athlete["gender"]} | DOB: ${athlete["DOB"]}`);
        const tempEventsP = makeElement("p", null, null, JSON.stringify(athlete["indResults"]));
        athleteInfo.append(athleteH3, athleteStats, createEventsUl(athlete["indResults"]));
        if (athlete["teamResults"]) athleteInfo.appendChild(createEventsUl(athlete["teamResults"]));
        //, createEventsUl(athlete["indResults"])
        athleteArticle.append(flagImg, athleteInfo);
        athletesSection.appendChild(athleteArticle);
    });
}

function displayTeams() {
    teams.forEach(team => {
        let countryCode = "";
        let sport = "";
        const teamArticle = document.createElement("article");
        const teamInfo = document.createElement("div");
        
        
        const members = team["teamMembers"].reduce((acc, athleteId) => {
            const athleteInfo = athletes.get(athleteId);
            if (countryCode === "") {
                countryCode = athleteInfo["countryCode"];
            }
            acc.appendChild(makeElement("li", null, null, athleteInfo["Name"]));
            return acc;
        }, document.createElement("ul"));
        const flagImg = document.createElement("img");
        flagImg.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
        const teamEvents = team["results"].reduce((acc, currentResult) => {
            const event = events.get(currentResult["eventId"]);
            if (sport === "") {
                sport = event["sportName"];
                acc.append(makeElement("li", null, null, `${event["date"]} ${event["eventName"]} ${getMedalEmoji(currentResult["ranking"])}`));
                return acc;
            }

        }, document.createElement("ul"));

        const teamTitle = makeElement("h2", null, null, `${team["teamName"]} | ${sport} - ${team["genderCategory"]}`);
        teamInfo.append(teamTitle, members, document.createElement("hr"), teamEvents);
        teamArticle.append(flagImg, teamInfo);
        teamsSection.appendChild(teamArticle);
    });
}

displayAthletes();
displayTeams();

const athleteTab = makeElement("button", null, "active", "Athletes");
athleteTab.addEventListener("click", () => {
    athletesSection.classList.remove("hide");
    athleteTab.classList.add("active");
    teamsTab.classList.remove("active");
    teamsSection.classList.add("hide");
});
const teamsTab = makeElement("button", null, null, "Teams");
teamsTab.addEventListener("click", () => {
    athletesSection.classList.add("hide");
    athleteTab.classList.remove("active");
    teamsTab.classList.add("active");
    teamsSection.classList.remove("hide");
});
tabsBar.append(athleteTab, teamsTab);