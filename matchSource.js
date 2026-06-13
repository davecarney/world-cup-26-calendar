import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = 'https://worldcup26.ir/get';
const CACHE_MS = 5 * 60 * 1000;
const CHICAGO_TZ = 'America/Chicago';

const STADIUM_TIMEZONES = {
    '1': 'America/Mexico_City',
    '2': 'America/Mexico_City',
    '3': 'America/Mexico_City',
    '4': 'America/Chicago',
    '5': 'America/Chicago',
    '6': 'America/Chicago',
    '7': 'America/New_York',
    '8': 'America/New_York',
    '9': 'America/New_York',
    '10': 'America/New_York',
    '11': 'America/New_York',
    '12': 'America/Toronto',
    '13': 'America/Vancouver',
    '14': 'America/Los_Angeles',
    '15': 'America/Los_Angeles',
    '16': 'America/Los_Angeles',
};

const TYPE_DESCRIPTIONS = {
    group: (game) => `Group ${game.group}`,
    r32: 'Round of 32',
    r16: 'Round of 16',
    qf: 'Quarter-final',
    sf: 'Semi-final',
    third: 'Match for third place',
    final: 'Final',
};

const TYPE_UID_PREFIX = {
    r32: 'R32',
    r16: 'R16',
    qf: 'QF',
    sf: 'SF',
};

const chicagoFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: CHICAGO_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

let cache = { data: null, fetchedAt: 0 };

export async function getMatchData() {
    if (cache.data && Date.now() - cache.fetchedAt < CACHE_MS) {
        return cache.data;
    }

    try {
        const data = await fetchFromApi();
        cache = { data, fetchedAt: Date.now() };
        return data;
    } catch (error) {
        console.error('API fetch failed, using matchData.json fallback:', error.message);
        return loadFallbackData();
    }
}

async function fetchFromApi() {
    const [gamesResponse, stadiumsResponse] = await Promise.all([
        fetch(`${API_BASE}/games`),
        fetch(`${API_BASE}/stadiums`),
    ]);

    if (!gamesResponse.ok || !stadiumsResponse.ok) {
        throw new Error(`API returned ${gamesResponse.status}/${stadiumsResponse.status}`);
    }

    const { games } = await gamesResponse.json();
    const { stadiums } = await stadiumsResponse.json();
    const stadiumMap = Object.fromEntries(stadiums.map((stadium) => [stadium.id, stadium]));

    return games
        .map((game) => mapGameToMatch(game, stadiumMap))
        .sort((a, b) => a.start.localeCompare(b.start));
}

function mapGameToMatch(game, stadiumMap) {
    const stadium = stadiumMap[game.stadium_id];
    const stadiumTz = STADIUM_TIMEZONES[game.stadium_id] ?? CHICAGO_TZ;
    const kickoff = parseLocalDateInTimezone(game.local_date, stadiumTz);
    const start = toChicagoIcs(kickoff);
    const end = toChicagoIcs(new Date(kickoff.getTime() + 2 * 60 * 60 * 1000));

    const home = game.home_team_name_en ?? game.home_team_label;
    const away = game.away_team_name_en ?? game.away_team_label;

    return {
        uid: makeUid(game, start, home, away),
        start,
        end,
        summary: buildSummary(home, away, game.home_score, game.away_score, game.finished),
        description: makeDescription(game, home, away, game.home_score, game.away_score, game.finished),
        location: stadium?.city_en ?? 'TBD',
    };
}

function buildSummary(home, away, homeScore, awayScore, finished) {
    return `${home} vs ${away}`;
}

function makeDescription(game, home, away, homeScore, awayScore, finished) {
    const description = TYPE_DESCRIPTIONS[game.type];
    const roundLabel = typeof description === 'function'
        ? description(game)
        : (description ?? game.group);

    if (finished !== 'TRUE') {
        return roundLabel;
    }

    const homeLabel = homeScore > awayScore ? `${home} ${homeScore} (W)` : `${home} ${homeScore}`;
    const awayLabel = awayScore > homeScore ? `${away} ${awayScore} (W)` : `${away} ${awayScore}`;

    return `${roundLabel}\nResult:\n${homeLabel} vs ${awayLabel}`;
}

function makeUid(game, start, home, away) {
    if (game.type === 'final') {
        return 'FINAL@worldcup2026';
    }

    if (game.type === 'third') {
        return '3RD@worldcup2026';
    }

    const prefix = TYPE_UID_PREFIX[game.type];
    if (prefix) {
        return `${prefix}-${game.id}@worldcup2026`;
    }

    return `${start}-${slug(home)}v${slug(away)}@worldcup2026`;
}

function slug(name) {
    return name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'TBD';
}

function parseLocalDateInTimezone(localDate, timeZone) {
    const [datePart, timePart] = localDate.split(' ');
    const [month, day, year] = datePart.split('/').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    let guess = Date.UTC(year, month - 1, day, hour, minute);

    for (let i = 0; i < 10; i++) {
        const date = new Date(guess);
        const parts = Object.fromEntries(
            new Intl.DateTimeFormat('en-US', {
                timeZone,
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                hour12: false,
            }).formatToParts(date).map((part) => [part.type, Number(part.value)])
        );

        const deltaMinutes =
            (hour - parts.hour) * 60 +
            (minute - parts.minute) +
            (day - parts.day) * 24 * 60 +
            (month - parts.month) * 28 * 24 * 60;

        if (deltaMinutes === 0) {
            return date;
        }

        guess += deltaMinutes * 60 * 1000;
    }

    return new Date(guess);
}

function toChicagoIcs(date) {
    const parts = Object.fromEntries(
        chicagoFormatter.formatToParts(date).map((part) => [part.type, part.value])
    );

    return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}00`;
}

async function loadFallbackData() {
    const data = await readFile(path.join(__dirname, 'matchData.json'), 'utf8');
    return JSON.parse(data);
}
