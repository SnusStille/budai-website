# Oliver Stille / Stilledev image-search cleanup

## What was verified in this repository

- The live founder route (`/oliver-stille` and `/sv/oliver-stille`) previously rendered a monogram, not a portrait. The homepage had no founder portrait.
- Git history available in this checkout contains no Oliver school photo, book image, or earlier founder portrait. The only unrelated public image was an unused Christmas dog photograph (`public/images/IMG_8854.JPG`); it has been removed.
- No Google Images screenshot or exact result URL was supplied. Searches for `"Oliver Stille" Stilledev` and `"Oliver Stille" school bild bok` did not establish a verifiable source for the described school/book results.
- There is no Google Search Console access in this environment. The code can improve Stilledev's own signals, but it cannot delete copies controlled by another publisher or by Google.

Do not interpret an unrelated person, book listing, or personal search-history entry as proof that Stilledev published that image.

## What the site now publishes

- One canonical, optimized portrait: `/oliver-stille-stilledev.jpg` and `/oliver-stille-stilledev.webp`.
- Descriptive filename, meaningful English/Swedish alt text, visible founder name and role, and internal links from the homepage to both founder routes.
- Founder-specific Open Graph/Twitter imagery and a `Person.image` JSON-LD `ImageObject`.
- `Person`, `Organization`, `WebSite`, `founder`, `worksFor`, `image`, and the GitHub/LinkedIn profiles already publicly linked by Stilledev.
- Founder URLs and the portrait in `sitemap.xml`, plus `/image-sitemap.xml` with image titles and captions.

## Manual triage in Google

1. Open Google Images in a signed-out/incognito window and search `"Oliver Stille"`. Record each irrelevant result's **image URL**, **page URL**, publisher, title, and date. Repeat with `site:stilledev.se "Oliver Stille"`.
2. Separately check the signed-in browser. If the result only appears there, check Google Photos, Google activity, saved images, and the browser's cache/history. Personal search history is not a public indexing problem.
3. If the image is hosted by Stilledev, remove the source file and every referencing page, return `404`/`410` for the old asset URL, and purge any CDN cache. Do not replace it with another unrelated image at the same URL.
4. If another website hosts the copy, use Google's **Remove outdated content** tool (or the current **Report outdated or removed content** flow in Search Console) with the exact page/image URL. Choose the reason that matches reality: page removed, image removed, or page no longer appears in Google Images.
5. For sensitive personal images, also use Google's **Remove personally identifiable info / unwanted explicit imagery** submission flow where applicable. This is a request to Google, not a guaranteed deletion.
6. Submit `https://stilledev.se/sitemap.xml` and `https://stilledev.se/image-sitemap.xml` in Search Console. Use **URL Inspection** on `/oliver-stille`, `/sv/oliver-stille`, and the portrait URL; request indexing after the production deployment is live.
7. Recheck public results after Google recrawls. Removal requests and publisher responses can take days or weeks; never promise a deadline.

## Publisher outreach template

Subject: Request to remove an incorrectly associated image of Oliver Stille

Hello,

I am Oliver Stille / representing Stilledev. The image at [exact image URL], published on [exact page URL], is being associated with my name in Google Images, but it does not depict me and is unrelated to Stilledev.

Please remove the image and the associated page, or replace the page's structured data and image metadata so it no longer identifies or implies a connection to Oliver Stille or Stilledev. If the image was supplied by a third party, please ask them to remove the copy as well.

Image URL: [URL]
Page URL: [URL]
Google Images result: [URL, if available]
Correct identity reference: https://stilledev.se/oliver-stille

Please confirm when the public page and image have been removed. Thank you.

[Name]
[Contact email]

## Google removal-request checklist

- Exact outdated page URL and exact removed image URL (not only the publisher homepage).
- Evidence that the content was removed or never depicted Oliver.
- A short factual description; no unrelated personal information.
- Requester contact details and an optional screenshot of the incorrect result.
- A record of submission date, request ID, response, and follow-up date.

After a publisher removes the page, submit the **outdated content** request. After Google drops the result, verify in a signed-out browser before considering the matter closed.
