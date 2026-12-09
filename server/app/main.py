from contextlib import asynccontextmanager
from time import perf_counter

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRoute
from scalar_fastapi import get_scalar_api_reference
from sqlalchemy import text

from app.api.tag import APITag
from app.config import app_settings
from app.core.exceptions import add_exception_handlers
from app.core.logging import logger

from .api.router import master_router
from .database.session import create_db_tables, engine


def custom_generate_unique_id_function(route: APIRoute) -> str:
    return route.name


@asynccontextmanager
async def lifespan_handler(app: FastAPI):
    await create_db_tables()
    yield
    await engine.dispose()


description = """
Delivery management API for sellers and delivery partners.

### Seller
- Create shipments, a delivery partner is assigned automatically
- Track, cancel and tag shipments, share tracking links with customers

### Delivery partner
- See assigned shipments and update their status (QR scan friendly)
- Deliver with a one-time code the customer receives by SMS or email

### Customer
- Email updates at every step, a public tracking page and a review link
"""

app = FastAPI(
    # * server start/stop listener
    lifespan=lifespan_handler,
    title="FastShip",
    description=description,
    docs_url=None,
    redoc_url=None,
    version="1.0.0",
    openapi_tags=[
        {"name": APITag.SHIPMENT, "description": "Operations related to shipments."},
        {"name": APITag.SELLER, "description": "Operations related to sellers."},
        {
            "name": APITag.PARTNER,
            "description": "Operations related to delivery partners.",
        },
        {"name": APITag.GENERAL, "description": "Contact form and other public endpoints."},
    ],
    generate_unique_id_function=custom_generate_unique_id_function,
)


### Custom logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    started = perf_counter()
    response: Response = await call_next(request)
    logger.info(
        "%s %s (%d) %.0fms",
        request.method,
        request.url.path,
        response.status_code,
        (perf_counter() - started) * 1000,
    )
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=app_settings.cors_origins,
    allow_methods=["*"],
    allow_credentials=True,
    allow_headers=["*"],
)

app.include_router(master_router)

# ? Exception handlers
add_exception_handlers(app)


# * Scalar API Documentation
@app.get("/docs", include_in_schema=False)
def get_scalar_docs():
    return get_scalar_api_reference(
        openapi_url=app.openapi_url,
        title="FastShip API",
    )


@app.get("/", include_in_schema=False)
def read_root():
    return {"name": app.title, "version": app.version, "docs": "/docs"}


@app.get("/health", include_in_schema=False)
async def health():
    async with engine.connect() as connection:
        await connection.execute(text("SELECT 1"))
    return {"status": "ok"}
