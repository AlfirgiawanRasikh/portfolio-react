# Alfirgiawan Rasikh's portfolio

## Protect the original work

- Use this local folder as the sole source of portfolio code, assets and content. Never retrieve project content from Vercel, reconstruct the site from a deployment or overwrite it with a template or the older ZIP.
- Check Git status first. Preserve existing changes. Before substantial edits, make a new timestamped backup outside the project, including source, public assets, configs, npm manifests and documentation. Exclude dependencies, build outputs and caches. Verify the backup.
- Keep every project, including non-featured and archived records. Preserve factual information, original order, links, artwork, assets, licenses and attribution. Obtain explicit permission before changing any of these or changing default visibility.
- Read `src/data/portfolio.js`, `src/sections/Projects.jsx` and `src/components/ProjectArtwork.jsx` together. Compare the full records, displayed sets, stack labels, link targets and artwork before and after editing. Never cap the collection or drop entries based on featured status.

## Design and motion

- Preserve Home, the Sailor Moon intro and header, About, Experience, Capabilities, Contact, navigation and transitions unless the user specifically requests changes. Keep the existing Home Server route.
- Continue the Sleep Well Creatives-inspired editorial direction with original compositions, Instrument Serif, Inter, cream paper, deep blues and restrained celestial details. Keep section styles scoped. Do not copy third-party code or artwork.
- Prefer the existing dependencies and npm lockfile. Check which selectors the shared MotionDirector and WorldStage use before adding effects. Avoid extra animation loops, repeated geometry or layout reads and duplicate triggers. Clean up effects on unmount. Support reduced motion, keyboard access and natural touch scrolling.

## Verify changes

- On this laptop, Windows Node.js LTS and npm are in `C:\Program Files\nodejs`. If a Codex shell still sees only its bundled Node runtime, prepend that directory to the process PATH before running npm. Verify the versions first.
- Check `package.json` for available scripts. Run `npm.cmd run build`, any declared lint and test scripts, and the existing local ESLint on source and configuration when available. The lint packages are present in the original lockfile but absent from the original manifest. Check the installation plan before pruning them.
- Test the intro, index, section transitions, project links, case study, artwork, console and responsive layout in a browser. Check the complete dotted orbits, keyboard focus, text wrapping and reduced motion. Compare source and displayed records again.
- Report exactly what ran and any limitations or existing failures. Never claim a test or build passed without a successful result.
