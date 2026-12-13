import os

from app import settings


def make_goose_environment(model):
    goose_environment = dict(os.environ)
    goose_environment["GOOSE_PROVIDER"] = model["provider"]
    goose_environment["GOOSE_MODEL"] = model["model"]
    goose_environment["GOOSE_MODE"] = settings.GOOSE_MODE
    goose_environment["GOOSE_DISABLE_KEYRING"] = "1"
    return goose_environment
