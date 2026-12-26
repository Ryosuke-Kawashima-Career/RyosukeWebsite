# acceptance

AD-01 to AD-05 need integration tests. AD-06 and AD-07 need one Playwright test: log in, paste a snippet, see the post on the public page.

- **AD-01** Given a wrong password, then 401 with a generic message. The right one gives 204.
- **AD-02** Given an expired or altered cookie, then 401. After logout, admin pages ask for login.
- **AD-03** Given no cookie, then every admin route returns 401.
- **AD-04** Given repeated attempts beyond the limit, then 429.
- **AD-05** Given a valid cookie but a foreign or missing `Origin`, then 403.
- **AD-06** Given a valid snippet, then the URN and a preview appear before saving. Given an invalid one, the server's message appears. Given a duplicate, "already added" appears.
- **AD-07** Given a post marked hidden, then it leaves `/linkedin` but stays in the admin list.
- **AD-08** Given an admin page's source, then it has a `noindex` robots tag.
