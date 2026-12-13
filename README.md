# GitHub Profile Analyzer

Look up any public GitHub username to see when the account joined, its follower and following counts, and which original repositories have the most stars.

[Open the analyzer on GitHub Pages](https://monty966.github.io/github-profile_analyzer/)

## How to use it

1. Enter a public GitHub username.
2. Select **Analyze**.
3. View the account summary and open any of the top three repositories directly on GitHub.

## What it shows

| Result | Details |
| --- | --- |
| Account overview | Avatar, name, handle, join year, follower and following counts, and number of public repositories |
| Top repositories | Up to three original public repositories, ranked by stars, with language and description when available |
| Total stars | Sum of stars across the account's original public repositories |

The analyzer runs in the browser and uses the public GitHub REST API. It handles missing profiles, API rate limits, and network errors in the interface.

## Built with

HTML, CSS, JavaScript, and the GitHub REST API.

This was my first web tool. I built it to practice using a public API and turning the response into an interface people can use.
