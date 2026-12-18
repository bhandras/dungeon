# Dungeon Blackout

[Visit the iPhone game site](https://bhandras.github.io/dungeon/) · [Beat My Run](https://bhandras.github.io/dungeon/beat/) · [Support](https://bhandras.github.io/dungeon/support/) · [Privacy](https://bhandras.github.io/dungeon/privacy/)

Blast through living caves, play solo or invite up to three friends. The browser edition has retired. This repository hosts the public website for Dungeon Blackout on iPhone.

## Challenges

Start a run in **Menu → Challenges** on iPhone. Share the result with a friend. The invitation opens a static page that passes the challenge to the app. A player can also paste a challenge code into the page.

The course, optional target and optional nickname stay in the URL fragment. There is no score server. Treat the score as a friendly target.

## Website

GitHub Pages serves the root of main. For local preview, run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory. Open [the homepage](http://127.0.0.1:8000/) or [an example invitation](http://127.0.0.1:8000/beat/#D1-000000A-1904&by=Nova).

Keep the paths for challenges, support and privacy stable. The iPhone app and shared links use them directly.

The site uses Barlow Condensed under its [font license](art/barlow-LICENSE.txt).
