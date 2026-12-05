# ⚛️ Periodic Quest

Learn the periodic table by playing. Six quick games, an explorable table, XP, levels and badges.
No sign-up, no ads, no build step. It is plain HTML, CSS and JavaScript.

## Games

| Game | What you practise |
| --- | --- |
| ⚡ Symbol Sprint | Match element names and symbols against a 60 second clock |
| 🧱 Table Builder | Drop each element into its box on an empty periodic table |
| 🧠 Memory Match | Flip cards to pair symbols with names |
| 🌈 Family Sort | Alkali metals, halogens, noble gases and the other families |
| 🔍 Element Detective | Guess a mystery element from clues. Fewer clues, more points |
| 🔢 Order Up | Put elements in order of atomic number |

There is also an **Explore** page: tap any element for details, search, filter by family, or colour the table by state (solid, liquid, gas).
Progress (XP, badges, mastered elements) is saved in the browser's local storage on each device.

## Publish it on GitHub Pages (so anyone can open it with a link)

1. Create a free account at https://github.com if you do not have one.
2. Click **New repository**. Name it `periodic-quest`, keep it **Public**, and click **Create repository**.
3. On the new repo page click **uploading an existing file**, then drag in **everything inside this folder** (`index.html`, the `css` folder, the `js` folder, `README.md`). Click **Commit changes**.
   `index.html` must be at the top level of the repo, not inside another folder.
4. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, and click **Save**.
5. Wait about a minute and refresh the Pages screen. Your link appears at the top:

   `https://YOUR-USERNAME.github.io/periodic-quest/`

Share that link. It works on phones, tablets and computers.

### Using git instead

```bash
cd periodic-quest
git init
git add .
git commit -m "Periodic Quest"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/periodic-quest.git
git push -u origin main
```

Then do step 4 above.

## Run it on your own computer

Just double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Project layout

```
index.html        page shell
css/style.css     all styling
js/data.js        the 118 elements (symbol, name, mass, family, position, state)
js/core.js        progress, XP, badges, sound and the table renderer
js/games.js       the six games
js/app.js         home, explore and the router
```

To add a game, push another object onto the list with `register({...})` in `js/games.js` (copy any existing game as a template) and it shows up on the home page automatically.

## Notes

- Atomic masses are rounded standard values. Numbers in brackets are the mass number of the longest-lived isotope, used for elements with no stable form.
- Element families follow the common school classification (hydrogen is listed as a reactive non-metal, and the f-block rows are shown below the main table).
