from src.search import search

for flags, expected in [([True, False, True], [0, 2]), ([None, False], []), ([], [])]:
    rows = [{"id": i, "available": flag} for i, flag in enumerate(flags)]
    actual = [row["id"] for row in search(lambda: rows, lambda: [])]
    if actual != expected:
        raise SystemExit(f"{flags} yielded {actual}, expected {expected}")
print("3 synthetic order and eligibility cases passed")
