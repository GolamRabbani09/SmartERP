class DynamicCSRFTrustMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        origin = request.META.get('HTTP_ORIGIN')
        if origin:
            from django.conf import settings
            if origin not in settings.CSRF_TRUSTED_ORIGINS:
                try:
                    settings.CSRF_TRUSTED_ORIGINS.append(origin)
                except AttributeError:
                    settings.CSRF_TRUSTED_ORIGINS = list(settings.CSRF_TRUSTED_ORIGINS)
                    settings.CSRF_TRUSTED_ORIGINS.append(origin)
        return self.get_response(request)
