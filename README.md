# Emmanuel Sabuni — Executive Intelligence Portfolio
Static HTML, CSS and JavaScript redesign of the supplied portfolio. No build step, backend, API keys or dependencies are required. The source retains the original research and project content, CV PDF, original profile photo, professional links, language dictionaries and custom-domain files.

## Preview locally
From this directory:
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000/`. Do not open the HTML using a `file://` URL if you want to test the external scheduler. An internet connection and access to Cal.com are required for live availability. The hero image is decorative, AI-generated workspace imagery, compressed to WebP; it is not represented as Emmanuel's actual office.

The dark theme is the default for new visitors. Light mode and the selected website language are remembered locally. All 11 existing languages remain; newly introduced interface copy has been translated. Existing content that was not translated in the original remains unchanged.

## Deployment to the existing website
1. Keep a backup of the current production files and commit history.
2. Extract this archive. Review the files and compare with the current deployment branch in your GitHub repository.
3. Copy the contents of the extracted project directory (not the enclosing directory) to the current GitHub Pages publishing directory. The supplied archive has the site at repository root; the existing root `CNAME` and `docs/CNAME` are retained unchanged.
4. Commit to a staging branch if possible. Check the existing Pages source configuration before publishing; do not change DNS or custom-domain configuration just for this redesign.
5. After deployment, visit the production homepage and booking page; test the four services on the affected device/network and verify the booking flow with Cal.com's dry-run or a deliberately scheduled test appointment, as appropriate.

## Cal.com integration
The previous local pre-booking details form has been replaced by a two-step flow: service selection, then Cal.com's scheduler. That avoids duplicate data entry and prevents the site from embedding a visitor's name, phone, email, organisation or project brief in an iframe URL. The scheduler displays its own timezone selector, initially determined by Cal.com, to avoid conflicting site timezones.

| Service | Event link | Duration as listed on portfolio |
| --- | --- | --- |
| AI, Data & Research Strategy | https://cal.com/sabuniemmanuelc/research | 60 minutes |
| Business, Digital & AI Strategy | https://cal.com/sabuniemmanuelc/business | 60 minutes |
| Financial Modeling & Investment Analytics | https://cal.com/sabuniemmanuelc/finance | 90 minutes |
| Sustainable Finance & Risk Analytics | https://cal.com/sabuniemmanuelc/sustainable | 60 minutes |

The direct event links are plain anchors, so visitors can still book when the embed or website JavaScript is unavailable. The embed is lazy-loaded on service selection, listens for genuine Cal.com lifecycle events, uses a loading skeleton and watchdog, and offers a retry and direct booking link. It invalidates stale namespace callbacks when changing services. Successful booking events are phrased as a submitted booking, not a guarantee of organizer confirmation.

### Configure booking questions
The previous local form included optional phone number, organisation, referral source and a required project brief. To collect those details securely in the new flow, configure the corresponding questions in each Cal.com event type's booking form. The website does not create those questions or modify your Cal.com account. Name/email, any configured questions and the confirmation screen are owned by Cal.com; an actual appointment was not created during development tests. Verify the event durations, location, notifications and approval settings in Cal.com before deployment.

Official reference: https://cal.com/help/embedding/embed-events

## Main changes
- Executive charcoal/emerald visual identity and cinematic homepage, with a matching booking experience.
- Responsive layout and existing navigation/anchors, original CV and links retained.
- Expertise, research, projects, about, experience, education, insights, repositories, consulting and contact sections.
- Functional project filters and accessible career-detail toggles.
- Shared theme preference, local language persistence, existing RTL support, and 11 translated UI dictionaries.
- No production website, Git repository, DNS records or Cal.com account settings were changed.

## Verification performed
- Desktop browser: dark/light appearance, Russian language selection, project filtering and navigation.
- Narrow viewport preview: homepage at 375px and booking page at 390px, including the live mobile calendar and available time slots.
- All four Cal.com service calendars displayed real availability in the redesigned preview. Switching services replaced the previous iframe. An intentionally induced SDK-load failure exposed the direct booking link; Retry restored the live calendar.
- JavaScript syntax, local assets, HTML IDs and translation-key coverage checked.
- No real appointment was submitted. Production-domain and affected-device verification remain necessary after deployment.

## Profile-content revision
- Updated the About and Approach narrative to the approved wording, including ongoing doctoral research and Cog-Box Technologies.
- Reorganized the existing Expertise section into the four approved professional pillars and expanded skills.
- Localized the revised narrative, headings and pillar items across the 11 supported languages. The calendar integration is unchanged.
