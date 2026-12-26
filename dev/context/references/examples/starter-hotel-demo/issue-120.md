# Fictional bug 120 · Unavailable hotels during timeout
Given semantic retrieval raises TimeoutError and lexical returns sold-out A then available B, an older version returned both. HS-01 requires B alone. The included implementation already fixes this.

Reproduce locally by temporarily replacing the exception branch assignment with return lexical(). Run python scripts/check.py and observe test_timeout fail. Restore the shared filter and rerun. Record the failure and passing result in the PR. No new spec needed.

If product wants to display sold-out alternatives, open a change proposal instead. Clarify labeling and booking restrictions first.
