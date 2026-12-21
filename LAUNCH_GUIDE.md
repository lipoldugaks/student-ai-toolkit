# One-day launch plan

## Goal

Publish a genuinely usable v0.1 of StudyKit today. Success means a working public project with honest documentation and passing tests, not same-day Claude approval. You can use ChatGPT/Codex to explain the code, review fixes and help test changes. You do not need Claude to develop this version.

## Suggested timeline

| Time | Task | Done when |
| --- | --- | --- |
| Hour 1 | Extract and run | App opens at localhost and tests pass |
| Hour 2 | Test with your study material | All five sections work |
| Hour 3 | Optional OpenRouter setup | A live response works or failure is documented |
| Hour 4 | Personalize project | Add meaningful improvements, confirm ownership/license and name |
| Hour 5 | Create public GitHub repository | Code and docs are pushed without secrets |
| Hour 6 | Enable Pages and check demo | Published URL loads; GitHub Actions succeeds |
| Hour 7 | Ask actual classmates to test | Feedback is captured transparently |
| Hour 8 | Fix issues and prepare release | Changes tested, release notes are accurate |

## Beginner GitHub publishing

1. Sign in to GitHub as your own account. Click **+ → New repository**.
2. Name it `student-ai-toolkit` (or another available name). Select **Public**. Leave the README, license and gitignore initialization unchecked, because the ZIP already includes those files. Click **Create repository**.
3. In VS Code, open the extracted project root (where package.json is). Open a terminal.
4. Check that no secrets are in tracked files. If you made .env, gitignore must exclude it.
5. Run the following commands from that folder. Replace USERNAME with your actual verified GitHub username if necessary.

   ```sh
   git init
   git add .
   git status
   git diff --cached --stat
   git diff --cached --name-only
   git commit -m "Release initial StudyKit student toolkit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/student-ai-toolkit.git
   git push -u origin main
   ```

   If Git requests your name or email, configure values that you want associated with your commits. Review `git status` carefully; .env should never appear in the staged list. If it was staged, unstage it with `git rm --cached .env` before committing.

6. Authenticate using Git Credential Manager/browser if prompted. Do not paste passwords or tokens into a chat.
7. Refresh the GitHub repository and check README, LICENSE and source code.
8. In the repository's **Actions** tab, confirm the automated tests passed.

## Deploy for free with GitHub Pages

1. Repository → **Settings → Pages**.
2. Under Build and deployment choose **Deploy from a branch**.
3. Set the branch to **main**, folder to **/docs** and click **Save**.
4. Wait for the Pages deployment and open the listed URL (usually `https://USERNAME.github.io/student-ai-toolkit/`).
5. Test navigation, prompt generation, flashcards, search links and timer. AI calls are intentionally disabled on GitHub Pages; never embed keys in static files.
6. Add the actual demo URL to the README and repository About section. Do not add a URL until it works.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Make the project useful over time

- Ask classmates to try it for their actual study needs, rather than asking for artificial stars or downloads.
- Open issues based on real feedback and maintain a transparent changelog.
- Prioritize accessibility, reliable document import, deck export, better research links, and multilingual support.
- Invite genuine contributions. Review and test every pull request.
- Report real metrics only after they exist, including the measurement window and source.

## Claude for Open Source application

Official program: https://claude.com/contact-sales/claude-for-oss

The offer currently advertises six complimentary months of Claude Ultra for open-source contributors with demonstrated ecosystem impact. Its published examples include maintainers whose projects have many dependent repositories or packages, substantial downloads, recognized core contributor roles, substantial merged external contributions, or projects with active external contributors. The application also invites maintainers whose projects have impact beyond the listed thresholds.

A newly published prototype without users is not evidence of these thresholds. Neither creating many forks nor importing other projects will qualify by itself. A new repository may not even satisfy the application's repository picker immediately; only Anthropic can determine eligibility.

**A truthful description after you publish and verify the project:**

> I am a student developer maintaining StudyKit, an MIT-licensed, local-first student productivity toolkit. It offers prompt generation, flashcards, research discovery links and a focus timer, plus an optional OpenRouter integration. I developed the initial release with AI assistance and validated it with automated tests. The project is in its early stage; I am now collecting feedback, fixing issues, and inviting genuine contributors. It has not yet demonstrated the program's impact thresholds.

Include your actual repo URL, verified live demo, release date, testing results, and accurate user/contributor metrics (if any). Do not claim approval, awards, usage, downloads or dependencies that you do not have. You can apply if the form permits, but approval is not guaranteed. If the application cannot find your repository, continue building genuinely useful features and community rather than attempting to bypass the system.

## Next tasks for v0.2

- Import/export flashcard decks as JSON.
- Add accessible keyboard shortcuts and visible session history.
- Improve screen reader feedback and add end-to-end browser tests.
- Add user-requested resources and a verified issue template.
- Consider a model comparison screen based on current provider metadata; v0.1 only routes through the free-model router and links to model catalogs.
