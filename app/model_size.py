from app import settings
from app.laptop_models import billions_in_name


def written_billions(model):
    details = model.get("details") or {}
    written = str(details.get("parameter_size") or "").lower()
    return billions_in_name(f":{written}") if written else 0.0


def billions_of(model, name):
    return written_billions(model) or billions_in_name(name)


def is_heavy(model, name):
    billions = billions_of(model, name)
    return billions == 0.0 or billions > settings.LOCAL_MAX_BILLIONS
