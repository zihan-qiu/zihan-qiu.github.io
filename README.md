# Zihan Qiu — GitHub Pages portfolio

Static portfolio site prepared from the WordPress.com WXR export dated 2026-12-13 and the verified media TAR archive.

## Site
- Repository: `zihan-qiu/zihan-qiu.github.io`
- Preview branch: `migration/portfolio-v1`
- Production branch: `main`
- Custom domain: `zihan-qiu.com`

The interactive homepage at / uses the Black Box 04 snapshot on development. Bunny hosts the films. The portfolio index is at /works/. Category and artwork paths are unchanged. Migration notes describe the original import.

## Content
- Video, Sound, Sculpture, Installation, Writing sections.
- Video and installation pages use the YouTube IDs found in the WordPress export.
- Sculpture pages use six self-hosted optimized WebP images from the WordPress media archive.
- The site icon is stored locally at `assets/favicon.gif`.
- Legacy `/about/pinyin/` route redirects to `/video/pinyin/`.
- The published but unlinked `Untitled` page is retained at `/video/untitled/`.
- The WordPress default `Hello World!` post is retained at its original date-based route, not featured in portfolio navigation.

## Homepage direction
The works index uses the original spatial arrangement of the floating category labels. The artist name and personal introduction are intentionally omitted; typography is small and restrained.

## Deployment
Publish from `main` / root after review. Keep `CNAME` at repository root and retain the existing GitHub Pages custom-domain and HTTPS settings.

## Backups and scope
The original WXR export and full media TAR remain in the separate verified backup bundle. This repository contains optimized web copies of the images used by the portfolio. It does not include WordPress plugin files, PHP theme source, hosting settings, DNS registrar configuration, or a complete database backup.
