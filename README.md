# Rust4All

By [Sudheer T (AI With Sudheer)](https://www.linkedin.com/in/aiwithsudheer/)

An independent, illustrated introduction to Rust with 20 guided examples, prediction challenges, four interactive labs and a downloadable comparison chart. Built with HTML, CSS and JavaScript. No account, analytics or third-party runtime dependencies.

![Rust4All interactive learning guide](preview.png)

## Preview

Open [site/index.html](site/index.html) in a browser or serve the `site` folder on localhost. The lessons and labs run without network requests. Progress, theme, bookmarks and resume points use local storage on the current browser and origin. Private browsing and some file URL settings can limit persistence. A hosted copy has separate storage.

- Choose **Learning paths** to start from first principles, bring experience from another language or focus on memory. Each lesson has a hands-on experiment before its quiz. Open **Read the syntax** for a short glossary.
- **Try live demo** lets you change a reference, swap lines or edit through a borrow. Use **Challenge a friend** for a hosted puzzle URL with the answer hidden. Local previews offer the code instead.
- Use **/** to search and the arrow keys to step through a lesson. Select a highlighted line to jump back to it.
- **Play** walks through the prepared explanation. Loops and branches can group several iterations in a step. The diagrams are teaching models. Addresses and allocation names are illustrative.
- Choose an answer to the challenge to check your understanding. Correct answers mark the concept complete. Reset via **Local progress** in the footer.
- In **Playground**, try changing x during a shared borrow, selecting one byte of a rocket emoji and popping an empty vector.
- **Run** opens the generated source on [Rust Playground](https://play.rust-lang.org/) in a new tab. Press Run there to execute it. The site does not ship a compiler. Avoid putting private text into a shared example.

## Netlify

**Git workflow** — Connect the `aiwithsudheer/rust4all` repository to Netlify and select `main`. Leave the base directory empty. The included [netlify.toml](netlify.toml) runs `node tools/build.cjs` and publishes `dist`. Only Node.js is needed. The build reads Netlify’s URL variable to set an absolute social preview image. Rebuild after a domain change. Use a fresh output directory for production builds.

**Manual workflow** — Upload the contents of `site` as a folder to [Netlify Drop](https://app.netlify.com/drop), or extract the prepared ZIP and drop the folder containing index.html. No build required. To use the absolute social image URL after receiving a domain, set URL to the full site origin and run `node tools/build.cjs`, then deploy the generated `dist` folder. The repository configuration applies to Git builds.

Navigation uses hash links such as `#lesson/borrowing` and `#playground/utf8`. They work on static hosts without routing rules. A public URL is required for sharing lessons with others.

## Project map

| File | Purpose |
| --- | --- |
| [site/lessons.js](site/lessons.js) | Annotated Rust programs, reading links and answers |
| [site/atlas.js](site/atlas.js) | Navigation, search, trace controls, quizzes and comparison terms |
| [site/diagrams.js](site/diagrams.js) | Special diagrams and expected stdout by step |
| [site/explore.js](site/explore.js) | Paths, syntax help, borrow checker, shareable puzzles and embedded labs |
| [site/lab.js](site/lab.js) | Live models and generated Rust code |
| [site/styles.css](site/styles.css) | Responsive layouts, themes and reduced motion |
| [site/assets/rust-in-translation.png](site/assets/rust-in-translation.png) | 2800 × 3500 chart for sharing |
| [site/assets/share.png](site/assets/share.png) | 2400 × 1260 link preview |

## Optional developer checks

From this directory with a current Rust toolchain, run `node tools/verify.cjs`. It compiles the 20 original examples under Rust 2024, runs them, checks their stdout and exercises all changed snippets including expected errors and the deliberate runtime panic.

Run `node tools/experiments.cjs` to verify 250 generated program cases covering all slider positions, choice buttons and every borrow-checker combination.

To repeat the browser checks with Node.js and installed Google Chrome, install development tools locally with `npm install --no-save --no-package-lock playwright@1.66.1 axe-core@4.14.1`. Run `node tools/browser-test.cjs` for browser interactions, overflow checks and automated accessibility scans. Use `npx playwright install firefox webkit`, then run `node tools/browser-test.cjs firefox` and `node tools/browser-test.cjs webkit` for the other engines. Each run covers 16 viewport sizes. Run `node tools/posters.cjs` after editing the comparison chart. The development tools are unnecessary for hosting.

## Contributing

Corrections and new examples are welcome. [Open an issue](https://github.com/aiwithsudheer/rust4all/issues/new) with the lesson title and a reproducible example, or propose a change in a pull request. Use your own examples. For a lesson change, check the diagram, quiz, explanations and expected output together.

## References and credits

The curriculum uses original examples informed by [The Rust Book](https://doc.rust-lang.org/book/), [Rust By Example](https://doc.rust-lang.org/rust-by-example/), [Rust By Practice](https://practice-rust.beatai.org/), [Rustlings](https://rustlings.rust-lang.org/), [W3Schools Rust](https://www.w3schools.com/rust/index.php) and [standard library documentation](https://doc.rust-lang.org/std/). The Resources page links to these and further reading.

The pixel art was created for this project with the built-in image generator. See [ARTWORK.md](ARTWORK.md) for prompts and asset paths. Local fonts include Plus Jakarta Sans, DM Sans and JetBrains Mono. The interface uses Lucide icons and the [LinkedIn icon](https://commons.wikimedia.org/wiki/File:LinkedIn_icon.svg) for the author link. License files accompany the assets. This project is independent of the Rust project and Rust Foundation.
