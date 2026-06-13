import express from 'express';
import { getMatchData } from './matchSource.js';
import { renderLanding } from './landing.js';
import { escapeIcsText, sanitizeIcsDateTime, sanitizeIcsUid } from './ics.js';

const app = express();
const PORT = process.env.PORT ?? 3000;
const PUBLIC_URL = process.env.PUBLIC_URL?.replace(/\/$/, '');
const eventPreFix = 'World Cup - ';

app.set('trust proxy', process.env.TRUST_PROXY === '0' ? false : 1);

app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

app.get('/', (req, res) => {
    const feedUrl = `${getPublicBaseUrl(req)}/world-cup.ics`;
    res.type('html').send(renderLanding(feedUrl));
});

app.get('/world-cup.ics', async (req, res) => {
    console.log('ICS requested at', new Date(), 'from', req.ip);

    try {
        const ics = await generateCalendar();

        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(ics);
    } catch (error) {
        console.error('Failed to generate calendar:', error);
        res.status(500).type('text/plain').send('Calendar feed temporarily unavailable');
    }
});

function getPublicBaseUrl(req) {
    if (PUBLIC_URL) {
        return PUBLIC_URL;
    }

    if (process.env.VERCEL_URL) {
        return `https://${process.env.VERCEL_URL}`;
    }

    return `${req.protocol}://${req.get('host')}`;
}

export default app;

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        const baseUrl = PUBLIC_URL ?? `http://localhost:${PORT}`;
        console.log(`Landing page: ${baseUrl}/`);
        console.log(`ICS feed: ${baseUrl}/world-cup.ics`);
    });
}

async function generateCalendar() {
    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//World Cup 2026//EN',
        await generateEvents(),
        'END:VCALENDAR'
    ].join('\n');
}

async function generateEvents() {
    const matches = await getMatchData();

    return matches.map(match => [
        'BEGIN:VEVENT',
        'UID:' + sanitizeIcsUid(match.uid),
        'DTSTAMP:' + getNowUTC(),
        'DTSTART;TZID=America/Chicago:' + sanitizeIcsDateTime(match.start),
        'DTEND;TZID=America/Chicago:' + sanitizeIcsDateTime(match.end),
        'SUMMARY:' + escapeIcsText(eventPreFix + match.summary),
        'DESCRIPTION:' + escapeIcsText(match.description),
        'LOCATION:' + escapeIcsText(match.location),
        'END:VEVENT'
    ].join('\n')).join('\n\n');
}

function getNowUTC() {
    return new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}
