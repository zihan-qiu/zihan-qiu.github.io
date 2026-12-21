# Migration notes

## Source
WordPress.com site `zihanqiu.wordpress.com`, WXR export dated 2026-12-13 and verified media TAR archive.

## Public portfolio content
All 15 published WordPress pages are represented in this static site. The navigation follows the exported WordPress menu: Video, Sound, Sculpture, Installation, Writing.

- The `Untitled` video page was published in WordPress but not linked from the Video index. It is retained at `/video/untitled/` and deliberately not featured in the index.
- The published `Hello World!` starter post is retained at its original date-based route but not featured in the portfolio.
- The WordPress `Pinyin` page is available at `/video/pinyin/`; the old `/about/pinyin/` link redirects there.
- Two Jetpack product records in the WXR are drafts and are not published.
- Empty Writing page is retained as an empty section.
- Sound page retains the two source text entries exactly, including “Mather”.

## Media
The static site uses optimized WebP copies of the six images actually embedded in the two published sculpture pages. The WordPress site-icon attachment is retained as the favicon. All 24 original media files, including duplicate pairs, remain in the separate verified TAR backup.

## Deployment
Push the repository root to branch `main`. GitHub Pages is configured to publish from `main` / root, with custom domain `zihan-qiu.com`. Keep `CNAME` at repository root and keep HTTPS enforcement enabled.

## Not included in this static build
WordPress plugin files, PHP theme source, WordPress hosting settings, DNS registrar configuration, and the complete WordPress database. The original WXR and media TAR backups remain separate.
