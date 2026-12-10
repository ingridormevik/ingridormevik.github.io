# Ingrid Ormevik / Mount Media

Games, electronic literature, audiovisual work and teaching by Ingrid Ormevik in Bergen.

**[Open the website](https://ingridormevik.github.io/)**

## Portfolio

| Page | Contents |
| --- | --- |
| [Home](https://ingridormevik.github.io/) | Selected work and recent writing |
| [Writing](https://ingridormevik.github.io/blog.html) | Essays and project notes, with individual designs |
| [About](https://ingridormevik.github.io/about.html) | Background, teaching and contact |
| [Experience](https://ingridormevik.github.io/cv.html) | Work, production, exhibitions, writing, education and supporting links |
| [Projects](https://ingridormevik.github.io/projects.html) | Games, installations and teaching projects |

## DIKULT105 labs

I designed and built this interactive teaching environment for DIKULT105 at the University of Bergen. It includes HTML, CSS and JavaScript experiments, Construct projects, an academic research library, accessibility settings, feedback activities and publishing guides.

- [Read the article: Building the DIKULT105 labs](https://ingridormevik.github.io/posts/2026-11-05-building-the-dikult105-labs.html)
- [Open the eight-week lab map](https://ingridormevik.github.io/labs/lab-programme.html)
- [Whole-course recap and Future lab, 6 November](https://ingridormevik.github.io/labs/lab-programme.html#lab-6-workbench): eight working practice machines with saved discoveries, the original animated equipment-room artwork, new tips and a full assignment reference
- [The coding museum](https://ingridormevik.github.io/labs/vscode-workflow.html): HTML, CSS, JavaScript, animation, practical VS Code advice, debugging, reusable styles, performance and critical judgement
- [Academic library](https://ingridormevik.github.io/labs/academic-library.html)
- [Construct toolkit](https://ingridormevik.github.io/labs/tools.html#construct-toolkit)
- [Final-assignment guide](https://ingridormevik.github.io/labs/final-assessment.html)

Friday?s practice machines cover CSS, reversible state, hidden text, conditions, research, future access rules, interface testing and web exports. Students choose which techniques to take into their own work. The full recap and submission guidance remain available in a reference drawer.

The coding museum uses imagined Ada Lovelace and Alan Turing conversations, labelled as fiction and accompanied by historical sources. It includes a static transcript, motion controls and an interactive specimen for comparing the three web languages.

The optional AI-assisted coding practice has separate rules from the final assessment. The current final guide says no AI in making the work unless it specifically addresses AI as part of speculative digital futures, within the scope explained by Alinta. AI must not write the text; light editing is permitted in English. The official course brief and Mitt UiB govern assessment requirements.

## Hagen

Hagen, an interactive night garden and work of electronic literature, is published. It is also the entrance to this website: the homepage shows the live garden itself, running from the published work.

- [Enter the garden](https://ingridormevik.github.io/hagen/HAGEN_ENGINE.html?intro=0&opening=0&restored=1&norske=39&noentrance=1)
- [Hagen with its cinematic opening](https://ingridormevik.github.io/hagen/)
- [The projection proposal](https://ingridormevik.github.io/hagen-projection-7d93c6140f110b6f21a6/) for Johanneskirken and Muséhagen

## Working with this repository

This is a static HTML, CSS and JavaScript site served with GitHub Pages.

- Main portfolio pages share the same embedded black theme and navigation.
- `posts/` contains essays with their own content-specific CSS.
- `labs/` contains the teaching environment and guides.
- The lab programme's personal progress is saved in the browser when storage is available. Project files need to be saved separately.

For a local preview, run this from the repository root, then open `http://127.0.0.1:8765/`:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

When editing, check the affected pages at a narrow width, try their keyboard controls, follow their links and test with reduced motion. Keep existing post designs and lab progress keys intact. Publish only the files intended for the change, and check the deployed version.

Contact: [ingrid.ormevik@student.uib.no](mailto:ingrid.ormevik@student.uib.no)
