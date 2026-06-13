function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

export function renderLanding(feedUrl) {
    const safeFeedUrl = escapeHtml(feedUrl);

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>World Cup 2026 Calendar Feed</title>
    <style>
        :root {
            color-scheme: light dark;
            --bg: #f4f6f8;
            --card: #ffffff;
            --text: #1a1a1a;
            --muted: #5c6570;
            --accent: #0b5cab;
            --border: #d8dee4;
            --code-bg: #eef2f6;
        }

        @media (prefers-color-scheme: dark) {
            :root {
                --bg: #111418;
                --card: #1b2028;
                --text: #f2f4f7;
                --muted: #a8b0bb;
                --accent: #6eb0ff;
                --border: #303844;
                --code-bg: #0f141b;
            }
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background: var(--bg);
            color: var(--text);
            line-height: 1.5;
        }

        main {
            max-width: 42rem;
            margin: 0 auto;
            padding: 2.5rem 1.25rem 3rem;
        }

        .card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 1.5rem;
        }

        h1 {
            margin: 0 0 0.5rem;
            font-size: 1.75rem;
        }

        .lead {
            margin: 0 0 1.5rem;
            color: var(--muted);
        }

        h2 {
            margin: 1.75rem 0 0.75rem;
            font-size: 1.1rem;
        }

        ol {
            margin: 0;
            padding-left: 1.25rem;
        }

        li + li {
            margin-top: 0.5rem;
        }

        .feed-url {
            display: block;
            width: 100%;
            margin: 1rem 0;
            padding: 0.85rem 1rem;
            background: var(--code-bg);
            border: 1px solid var(--border);
            border-radius: 8px;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.9rem;
            word-break: break-all;
            text-align: left;
            color: var(--text);
            cursor: pointer;
            transition: border-color 0.15s, background 0.15s;
        }

        .feed-url:hover {
            border-color: var(--accent);
            background: var(--card);
        }

        .note {
            margin-top: 1.5rem;
            padding: 0.85rem 1rem;
            border-radius: 8px;
            background: var(--code-bg);
            color: var(--muted);
            font-size: 0.95rem;
        }

        a {
            color: var(--accent);
        }
    </style>
</head>
<body>
    <main>
        <div class="card">
            <h1>World Cup 2026 Calendar</h1>
            <p class="lead">Subscribe once in Calendar and every match stays up to date automatically.</p>

            <h2>Subscribe on iPhone or iPad</h2>
            <ol>
                <li>Open <strong>Settings</strong> and scroll down to <strong>Apps</strong>, then <strong>Calendar</strong>.</li>
                <li>Tap <strong>Calendar Accounts → Add Account → Other</strong>.</li>
                <li>Tap <strong>Add Subscribed Calendar</strong>.</li>
                <li>Tap to copy, then paste the feed URL below in the "Server" field and tap <strong>Next → Save</strong>.</li>
            </ol>

            <button class="feed-url" onclick="
                navigator.clipboard.writeText('${safeFeedUrl}').then(() => {
                    const el = this;
                    el.dataset.original = el.dataset.original || el.textContent;
                    el.textContent = 'Copied!';
                    setTimeout(() => el.textContent = el.dataset.original, 2100);
                });
            ">${safeFeedUrl}</button>

            <h2>Subscribe in Calendar on Mac</h2>
            <ol>
                <li>Open the <strong>Calendar</strong> app.</li>
                <li>Choose <strong>File → New Calendar Subscription…</strong> from the menu bar.</li>
                <li>Click to copy, then Paste this feed URL and click <strong>Subscribe</strong>:</li>
            </ol>

            <button class="feed-url" onclick="
                navigator.clipboard.writeText('${safeFeedUrl}').then(() => {
                    const el = this;
                    el.dataset.original = el.dataset.original || el.textContent;
                    el.textContent = 'Copied!';
                    setTimeout(() => el.textContent = el.dataset.original, 2100);
                });
            ">${safeFeedUrl}</button>

            <ol start="4">
                <li>Name the calendar if you like, then click <strong>OK</strong>.</li>
                <li>In the subscription settings, set <strong>Auto-refresh</strong> to <strong>Every day</strong> or <strong>Every week</strong> so scores and schedule changes sync in.</li>
            </ol>

            <p class="note">
                Opening the feed URL directly in a browser downloads a one-time snapshot.
                Subscribing is what keeps your calendar updated.
                <a href="${safeFeedUrl}">Download the feed</a> if you only need a single import.
            </p>
        </div>
    </main>
</body>
</html>`;
}
