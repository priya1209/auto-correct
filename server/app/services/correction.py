from functools import lru_cache

import language_tool_python


class CorrectionServiceError(Exception):
    """Raised when correction fails."""


@lru_cache(maxsize=1)
def _get_tool() -> language_tool_python.LanguageTool:
    # Local LanguageTool server — downloads once to ~/.cache/language_tool_python,
    # then reuses on every subsequent server start.
    return language_tool_python.LanguageTool("en-US")


def correct_text(text: str) -> str:
    if not isinstance(text, str):
        raise CorrectionServiceError("Text must be a string.")

    stripped = text.strip()
    if not stripped:
        return ""

    try:
        return _get_tool().correct(text)
    except Exception as exc:
        raise CorrectionServiceError("Failed to correct text.") from exc
