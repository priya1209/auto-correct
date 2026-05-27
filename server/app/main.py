import asyncio
import logging

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.schemas import CorrectRequest, CorrectResponse
from app.services.correction import CorrectionServiceError, _get_tool, correct_text

logger = logging.getLogger("autocorrect")

app = FastAPI(title=settings.api_title)


@app.on_event("startup")
async def prewarm_language_tool() -> None:
    """Initialize LanguageTool eagerly on startup so first request is instant."""
    logger.info("Pre-warming LanguageTool (may download on first run)...")
    await asyncio.get_event_loop().run_in_executor(None, _get_tool)
    logger.info("LanguageTool ready.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.client_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "message": "Invalid request payload.",
            "detail": exc.errors(),
        },
    )


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/api/correct",
    responses={500: {"description": "Text correction failed due to processing error."}},
)
async def correct(payload: CorrectRequest) -> CorrectResponse:
    try:
        corrected = correct_text(payload.text)
        return CorrectResponse(corrected=corrected)
    except CorrectionServiceError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Unexpected processing error.") from exc


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.api_host, port=settings.api_port, reload=True)
