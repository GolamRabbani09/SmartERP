from rest_framework.views import exception_handler
from rest_framework.exceptions import APIException
from .responses import api_response

class ApplicationError(APIException):
    status_code = 400
    default_detail = 'Application error occurred.'
    default_code = 'application_error'
    
    def __init__(self, detail=None, status_code=None):
        if status_code is not None:
            self.status_code = status_code
        super().__init__(detail)

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data
        if isinstance(errors, dict) and 'detail' in errors:
            message = errors['detail']
            errors = None
        else:
            message = "Validation Error"

        return api_response(
            success=False,
            message=str(message),
            errors=errors,
            status_code=response.status_code
        )
    
    # Unhandled exceptions (e.g., 500)
    # Log the exception here
    return api_response(
        success=False,
        message="An unexpected error occurred.",
        errors=str(exc),
        status_code=500
    )
