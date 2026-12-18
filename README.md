# A Place

For all that my heart cannot contain.

A personal poetry website by Eunsoo Lee. This is a starter: the archive is intentionally empty until you add your own writing.

## Publish on GitHub (no coding needed)

1. Create a free account at https://github.com/ if you don't already have one.
2. Go to https://github.com/new. Name the repository `a-place`, choose **Public**, and create it. Do not add a README there; one is included here.
3. Unzip the download. In your empty GitHub repository, choose the link to upload an existing file (or **Add file → Upload files**). Upload all of the files *inside* the unzipped folder, not the folder or zip itself. Commit the changes.
4. Open **Settings → Pages** in the repository.
5. Under **Build and deployment**, choose **Deploy from a branch**. Select the `main` branch and `/ (root)` folder, then save.
6. GitHub will build the site. Return to Settings → Pages to find its live link. It will normally be `https://YOUR-USERNAME.github.io/a-place/`.

GitHub's official directions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Add a poem

Open **poems.txt** in the GitHub repository. Click the pencil icon to edit it. Delete the commented example once you have your first poem, and use this format:

```text
Title: My Poem
Collection: My First Collection
Date: 2026-12-17
---
Paste your poem here.
Keep the line breaks and blank lines
exactly how you want them to appear.

Second stanza goes here.
```

You can omit the Collection and Date lines. The title and the line containing three hyphens (---) are required. Use YYYY-MM-DD for dates. Add a line containing only three equals signs (===) between separate poems. Put newer poems first if you want them to appear first on the home page; use the order you want readers to follow within each collection. Once you commit your changes, GitHub Pages will make the new writing available. You don't need to change HTML, CSS or JavaScript.

Collection names are automatically grouped. Use the same name for every poem in a collection. Titles should generally be different for each poem so that their links stay stable. Avoid using a line consisting solely of === within your poem, as it is reserved as the separator.

The site keeps poetic line breaks, indentation, and stanza spacing; long lines wrap on narrow screens.

## Edit your About page

Edit **about.txt** from GitHub the same way, replacing the starter sentence with whatever you want people to know.

## Your writing and privacy

Your GitHub Pages website and public repository are visible to everyone, not only friends. Only upload poems and personal details you are comfortable making public. A poem deleted later might remain in Git history or copies elsewhere. This website does not include analytics, likes, comments, advertising, or any private storage. It has no third-party font or image dependencies.

## Files

- index.html — pages and navigation
- style.css — visual design
- app.js — loads the archive and handles navigation/search
- poems.txt — your poems (the one file you edit to publish)
- about.txt — your About page

For a local preview, HTML files must be served by a local web server, not opened directly, because the website reads the text files. You do not need a local server to publish on GitHub Pages.
