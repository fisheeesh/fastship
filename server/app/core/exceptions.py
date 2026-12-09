from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.core.logging import logger


class FastShipException(Exception):
    """Something went wrong with the request."""

    # status_code to be returned for this exception
    # when it is handled
    status = status.HTTP_400_BAD_REQUEST

    @property
    def detail(self) -> str:
        if self.args and self.args[0]:
            return str(self.args[0])
        return (self.__doc__ or "Bad request.").strip()


class EntityNotFound(FastShipException):
    """Entity not found in database"""

    status = status.HTTP_404_NOT_FOUND


class EntityAlreadyExists(FastShipException):
    """Entity already exists"""

    status = status.HTTP_409_CONFLICT


class BadPassword(FastShipException):
    """Password is not strong enough or invalid"""

    status = status.HTTP_400_BAD_REQUEST


class ClientNotAuthorized(FastShipException):
    """Client is not authorized to perform the action"""

    status = status.HTTP_403_FORBIDDEN


class ClientNotVerified(FastShipException):
    """Client is not verified"""

    status = status.HTTP_401_UNAUTHORIZED


class NothingToUpdate(FastShipException):
    """No data provided to update"""


class InvalidStatusChange(FastShipException):
    """This status change is not allowed"""

    status = status.HTTP_409_CONFLICT


class BadCredentials(FastShipException):
    """User email or password is incorrect"""

    status = status.HTTP_401_UNAUTHORIZED


class InvalidToken(FastShipException):
    """Access token is invalid or expired"""

    status = status.HTTP_401_UNAUTHORIZED


class DeliveryPartnerNotAvailable(FastShipException):
    """Delivery partner/s do not service the destination"""

    status = status.HTTP_406_NOT_ACCEPTABLE


class DeliveryPartnerCapacityExceeded(FastShipException):
    """Delivery partner has reached their max handling capacity"""

    status = status.HTTP_406_NOT_ACCEPTABLE


def _handle_fastship_exception(request: Request, exception: Exception) -> JSONResponse:
    assert isinstance(exception, FastShipException)

    logger.info(
        "%s %s -> %s: %s",
        request.method,
        request.url.path,
        exception.__class__.__name__,
        exception.detail,
    )

    return JSONResponse(
        status_code=exception.status,
        content={"detail": exception.detail},
    )


def add_exception_handlers(app: FastAPI):
    app.add_exception_handler(FastShipException, _handle_fastship_exception)

    @app.exception_handler(status.HTTP_500_INTERNAL_SERVER_ERROR)
    def internal_server_error_handler(request: Request, exception: Exception):
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            content={"detail": "Something went wrong..."},
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
