RECALL_SIZE = 6
MRR_SIZE = 10
LANGUAGE_GROUPS = ("ar", "en", "mixed")


def first_hit_place(found_titles, expected_titles):
    for place, title in enumerate(found_titles, start=1):
        if title in expected_titles:
            return place
    return 0


def recall_at(places, size):
    if not places:
        return 0.0
    return sum(1 for place in places if 0 < place <= size) / len(places)


def mrr_at(places, size):
    if not places:
        return 0.0
    return sum(1 / place for place in places if 0 < place <= size) / len(places)


def score_group(results):
    places = [result["place"] for result in results if result["answerable"]]
    return {
        "questions": len(places),
        "recall_at_6": round(recall_at(places, RECALL_SIZE), 3),
        "mrr_at_10": round(mrr_at(places, MRR_SIZE), 3),
    }


def score_results(results):
    scores = {"all": score_group(results)}
    for language in LANGUAGE_GROUPS:
        group = [result for result in results if result["language"] == language]
        if group:
            scores[language] = score_group(group)
    return scores


def slowest_share(times, share=0.95):
    if not times:
        return 0.0
    ordered = sorted(times)
    return ordered[min(len(ordered) - 1, int(len(ordered) * share))]
