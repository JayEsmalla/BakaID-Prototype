# BakaID

A static, mobile-first research demonstration for the proposed PVO-DavNor cattle identification workflow. All personnel, cattle, veterinary histories, and predictions are fictional. This is an independent prototype with no government deployment or external database connection.

## Run locally

In the project root, run `python -m http.server 8000 --bind 127.0.0.1` and open [BakaID](http://127.0.0.1:8000/). Use HTTP on localhost or HTTPS on a phone. Opening index.html through file:// can block JavaScript modules. No packages, keys or build step are required.

## Demo walkthrough

The main URL opens an active demo session. To start at sign-in, append `#login` or choose **Account → Sign out**. Use Demo access or enter a fictional email and any nonempty demo password. The app displays the same simulated technician and never saves the password.

Choose **Scan Muzzle → Sample photos**. If the browser prompts for camera access, you can decline and still use samples. Select a photo and press **Continue**.

| Sample | What to demonstrate |
| --- | --- |
| Clear muzzle | DDN-CATTLE-001 has no ear tag. Compare the markings and location, confirm independently, then open Medical history. Review Deworming (Purga) and add an intervention. Review the entry before saving. Reload to see the persisted entry. |
| Blurred muzzle | DDN-CATTLE-002 requires a manual check. Inspect the tag and markings before confirming, or reject or retake. A low score does not establish whether the animal is enrolled. |
| Muzzle out of frame | Localization fails. Classification is skipped. Retake to try again. |

For a camera capture or upload, center the muzzle and choose the simulated outcome on the preview screen. The animation crops a fixed region. No inference runs. The scripted confidence scores do not measure identification accuracy.

Use **Records → Register cattle** for the fourth workflow. Enter fictional signalment, owner and location details, supply a cattle image and one to three muzzle photos, and confirm. Search for the new Study ID or owner code and filter by pending enrollment. New records remain outside the simulated classifier.

## State and limits

- The directory allows read-only review. A successful inspector confirmation enables intervention entry for that animal until a new capture, reload or sign-out. A previous verified activity is not a new identity check.
- Records, registration photos and recent activity use the browser's localStorage key `bakaid.demo.v1`. The active session uses sessionStorage. No server synchronization or access control is provided. Use one browser tab and fictional data only.
- Registration resizes photos to reduce storage use. Browser storage is finite. Clear site data to reset the demonstration, including local changes.
- The application uses generated photographic illustrations, local Inter and Lucide assets. License files are included alongside the font and icons. No network asset requests are needed.

## Static deployment

Place index.html, css, js and assets at the repository root. Import the repository into Vercel as a static project with the project root as the output directory and no install or build command. Open the HTTPS deployment on the presentation phone and check the camera permission before presenting.

## Source guide

- `js/app.js` handles routes, navigation, activity and the simulated session.
- `js/scanner.js` controls capture, processing animations, and verification.
- `js/records.js` handles directory search, registration, profiles, and interventions.
- `js/data.js` contains seed records and storage operations.
- `js/ui.js` provides shared UI, dialogs and image compression.
- `css/styles.css` and `css/responsive.css` contain base styles and responsive adaptations.

