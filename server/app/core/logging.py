import logging
import sys

from app.config import app_settings

logger = logging.getLogger("fastship")
logger.setLevel(logging.INFO)
logger.propagate = False

_formatter = logging.Formatter("[%(levelname)s] %(name)s: %(message)s")

_console_handler = logging.StreamHandler(sys.stdout)
_console_handler.setFormatter(_formatter)
logger.addHandler(_console_handler)

if app_settings.LOGTAIL_SOURCE_TOKEN:
    from logtail import LogtailHandler  # type: ignore[import-untyped]

    _logtail_handler = (
        LogtailHandler(
            source_token=app_settings.LOGTAIL_SOURCE_TOKEN,
            host=app_settings.LOGTAIL_HOST,
        )
        if app_settings.LOGTAIL_HOST
        else LogtailHandler(source_token=app_settings.LOGTAIL_SOURCE_TOKEN)
    )
    _logtail_handler.setFormatter(logging.Formatter("[%(levelname)s]: %(message)s"))
    logger.addHandler(_logtail_handler)
