# HKBU KnowComp

Static site for the Knowledge Computation Group, Department of Computer Science, Hong Kong Baptist University. The complete GitHub Pages artifact is in `public/`. No build, package install or sibling repository is needed.

## Preview and check

```sh
python3 scripts/check_site.py
python3 -m http.server 8746 --bind 127.0.0.1 --directory public
```

Open <http://127.0.0.1:8746/>. Use Python 3.9+ for the offline check. It checks local resources, HTML fragments and the project routes. It does not request third-party sites.

## Publishing

In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. Push to `main` or run **Check and publish the group site** on `main` from the Actions tab. Pull requests run the checks only. The deployment job publishes the checked `public/` artifact to <https://hkbu-knowcomp.github.io/>.

## Editing the site

- `public/index.html`: introduction, featured projects and dated news. The group pages share `public/assets/site.css`.
- `public/people/index.html`: researchers, collaborators and the application guide. Update roles and contact links here.
- `public/projects/index.html` and `public/publications/index.html`: project directory and selected papers. Keep navigation consistent across the four group pages.
- Project covers in `public/assets/` preserve the complete paper figures: Figure 1 for PatchWorld, ExperienceCompiler and MosaicPFN (p. 2), Figure 1 for VisualPatchWorld (p. 1), and Figure 2 for Progress-JEPA (p. 4). Operational Grounding uses the original purple illustration. The project directory links each paper figure to the full-size WebP.
- Each research project has its own directory under `public/` with the paper, illustrations and demo. Preserve the capitalized paths; two manuscripts link to them directly. When replacing a PDF, verify the version, author order, results and figure links together.
- `public/assets/paper.css` styles the shared paper header. `research-page.css` covers the data tables and charts. Inter Tight is distributed under the [SIL Open Font License](public/assets/OFL.txt). Papers and figures are credited to their respective authors.

Group information: [HKBU faculty profile](https://www.comp.hkbu.edu.hk/v1/index.php?page=profile&id=baijiaxin), [Jiaxin Bai](https://bjx.fun/), [prospective students](https://bjx.fun/prospective-students/), [GitHub](https://github.com/HKBU-KnowComp) and [Hugging Face](https://huggingface.co/HKBU-KnowComp).
