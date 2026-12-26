# Omar Abdelhadi

[My personal website](https://www.omarabdelhadi.com) brings together my work as a software developer and my interest in space. I designed and built it with React, Vite and Three.js, with help from OpenAI Codex.

## Local development

Use Node.js 22.12 or newer. GitHub Actions uses Node 24.

| Command           | Purpose                                                   |
| ----------------- | --------------------------------------------------------- |
| `npm ci`          | Install the dependencies in the lockfile                  |
| `npm run dev`     | Start the local site with live updates                    |
| `npm test`        | Check the orbit calculations, lesson answers and flat map |
| `npm run build`   | Build the static site in `dist/`                          |
| `npm run preview` | Preview the production build locally                      |

## Editing the portfolio

| Location          | What lives here                                             |
| ----------------- | ----------------------------------------------------------- |
| `src/sections/`   | Landing, About, Experience, Projects and Contact            |
| `src/content/`    | Roles, projects and links shared by the page and terminal   |
| `src/components/` | Navigation, icons, dialog and technology tags               |
| `src/features/`   | Scroll effects, orbit simulator, project demos and terminal |
| `src/styles/`     | Shared typography, controls and section layouts             |
| `src/assets/`     | Planet textures and project screenshots bundled by Vite     |
| `public/`         | Fonts, OA icons, site images, custom domain and résumé      |

Replace `public/documents/resume.pdf` to update all résumé links. The header and terminal open the file and the footer downloads it.

## Interactions

- Click the satellite or choose **Try the orbit simulator** in About. OA-01 is fictional and uses simulated data. Open either slider heading for a definition, then try to reach Ottawa’s latitude while completing at least 15 orbits per day.
- Drag the globe or use the arrow keys to rotate it. Zoom with the mouse wheel, pinch or the plus and minus keys. Browsers without WebGL 2 get a flat map of the next orbit.
- The simulator models a circular orbit around a spherical Earth. See [NASA’s guide to satellite orbits](https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/) for more on altitude and inclination.
- Press **⌘ K** or **Ctrl K** and enter `help` for the browser-only terminal. Try `scan` for the Canny edge detector or `orbit` to launch OA-01.
- The scroll animation follows sections marked with `data-world`. The pause control on the first screen and the system reduced motion setting disable travel effects.

## GitHub Pages

Pull requests to `main` run a clean install, tests and a production build. On a push to `main`, a separate job copies that build to the existing `gh-pages` branch and [requests a Pages build](https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build). The workflow assumes Pages publishes from the root of that branch. Keep `public/CNAME` in the build to preserve the custom domain.

## Credits

- [Solar System Scope](https://www.solarsystemscope.com/textures/) provides the Earth day, night and cloud textures, Moon, Mars, Saturn and Saturn ring maps under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Moon, Mars and Saturn surface maps were converted to WebP. Custom shaders light the planets and rings.
- The hero horizon, spacecraft and ground station were generated for this portfolio and compressed to WebP.
- The self-hosted Inter, Space Grotesk and IBM Plex Mono font licenses are in `public/fonts`.
- GitHub and LinkedIn icons come from [Font Awesome Free](https://fontawesome.com/license/free).
