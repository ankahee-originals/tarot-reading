# Ankahee Originals · Tarot Reading

Bilingual six-card readings with 78 illustrated cards, dark and light themes, a gentle shuffle, local saves and a seven-page PDF export. Designed for reflection. No API key, account or database required.

## GitHub Pages

The intended project URL is https://ankahee-originals.github.io/tarot-reading/ once published.

1. Create an empty public repository named tarot-reading under ankahee-originals. Leave the existing calculator repository unchanged.
2. Commit this entire folder, including .github/workflows/pages.yml, to main. GitHub Desktop includes the hidden workflow directory. Do not upload a ZIP as a single file.
3. Under Settings → Pages → Build and deployment, select GitHub Actions.
4. In Actions, choose Test and publish Ankahee Tarot → Run workflow → main. Subsequent pushes to main run the tests and publish dist automatically.
5. Check the deployment URL, switch languages, select six cards and export a PDF.

## Local development

Run node test.cjs from the repository root. No npm installation is needed. Serve dist with a static HTTP server. All site asset paths are relative, so the app can run under a Pages project subdirectory.

## Privacy and rights

Preferences and optional saved draws stay in the browser. The hosting service may log requests. See LICENSE for Ankahee terms, dist/THIRD-PARTY-NOTICES.txt for the Rider–Waite–Smith illustration source and the included font licenses. Verify illustration rights for intended commercial use in your territories.

## License and use

© 2026 Ankahee Originals. All rights reserved.

Visitors may use the hosted app for personal, non-commercial reflection, share the official URL and save, print or share their own readings and PDFs with the credits intact. Contact [Ankahee Originals](https://www.youtube.com/@ankaheeoriginals) for written permission to republish protected material, rehost or embed the app, distribute modified copies or use the brand commercially.

See the [proprietary license](LICENSE) for the full terms and exceptions, including applicable GitHub platform rights. Traditional symbols fall outside the proprietary license. The [third-party notices](dist/THIRD-PARTY-NOTICES.txt) cover illustration provenance and the included font licenses. Check image rights in your jurisdiction before commercial reuse. The in-app summary is available in English and Hindi. The full notices are in English.
