# acceptance

- **BL-01** Given two published posts, then the newer one is first.
- **BL-02** Given a post, then its page renders headings, links and code blocks. An unknown slug returns 404.
- **BL-03** Given a draft, then it is absent from the list, feed and sitemap, and its URL returns 404 in production.
- **BL-04** Given Markdown containing `<script>` or a `javascript:` link, then neither runs.
- **BL-05** Given the feed, then a feed validator accepts it. The sitemap lists every public page.
