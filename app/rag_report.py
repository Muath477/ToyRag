import json
from datetime import datetime, timezone
from pathlib import Path

from app import settings
from app.arabic_text import NORMALIZER_VERSION


def write_report(report):
    folder = Path(settings.DATA_FOLDER) / "rag-check"
    folder.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    details = {"date": stamp, "model": settings.EMBED_MODEL, "dimensions": settings.EMBED_DIMENSIONS}
    path = folder / f"{stamp}-{report['mode']}.json"
    full_report = {**details, "normalizer": NORMALIZER_VERSION, **report}
    path.write_text(json.dumps(full_report, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def print_table(report):
    print(f"mode: {report['mode']}   p95: {report['p95_ms']} ms")
    print(f"{'group':<8}{'questions':>10}{'recall@6':>10}{'mrr@10':>9}")
    for group, score in report["scores"].items():
        print(f"{group:<8}{score['questions']:>10}{score['recall_at_6']:>10}{score['mrr_at_10']:>9}")
