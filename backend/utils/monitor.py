from typing import Callable, Any, Dict
from functools import wraps
import sentry_sdk
from config.config import get_settings

settings = get_settings()

# Initialize Sentry with safe configuration
sentry_sdk.init(
    dsn=settings.SENTRY_DSN,
    traces_sample_rate=1.0,
    environment=settings.ENVIRONMENT,
    # Disable frame locals to avoid serialization issues
    send_default_pii=False,
    # Disable automatic exception capturing for now
    auto_enabling_integrations=False
)

def monitor_ai_interaction(service: str, action: str):
    def decorator(func: Callable):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            try:
                result = await func(*args, **kwargs)
                
                # Add context to Sentry (simplified to avoid serialization issues)
                with sentry_sdk.push_scope() as scope:
                    scope.set_tag("service", service)
                    scope.set_tag("action", action)
                    # Only log simple data types to avoid serialization issues
                    scope.set_extra("input_keys", list(kwargs.keys()) if kwargs else [])
                    scope.set_extra("result_type", type(result).__name__ if result else None)
                    
                return result
            except Exception as e:
                # Capture error in Sentry (simplified)
                with sentry_sdk.push_scope() as scope:
                    scope.set_tag("service", service)
                    scope.set_tag("action", action)
                    scope.set_extra("error_type", type(e).__name__)
                    scope.set_extra("error_message", str(e))
                    sentry_sdk.capture_exception(e)
                raise e
        return wrapper
    return decorator
