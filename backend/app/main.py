from fastapi import FastAPI

app = FastAPI(
    title="PRism API",
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
    swagger_ui_oauth2_redirect_url="/api/docs/oauth2-redirect",
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
