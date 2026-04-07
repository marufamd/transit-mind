import functools
import logging
import orjson
from fastapi import Request
from fastapi.responses import ORJSONResponse
import redis.asyncio as redis

logger = logging.getLogger(__name__)

def cached(ttl: int = 30, key_prefix: str = ""):
    """Decorator to cache endpoint responses in Redis."""
    def decorator(func):
        @functools.wraps(func)
        async def wrapper(*args, **kwargs):
            # Extract request object
            request: Request = kwargs.get('request')
            if not request:
                for arg in args:
                    if isinstance(arg, Request):
                        request = arg
                        break
            
            if not request:
                logger.warning("Cache decorator used without a Request object. Bypassing cache.")
                return await func(*args, **kwargs)

            # Build cache key
            cache_key = f"{key_prefix}:{request.url.path}"
            
            # Access redis client
            # We assume redis pool is initialized in dependencies.py
            # Here we just use a fresh client since we can't easily inject
            # into the decorator's closure directly cleanly without contextvars
            from ..dependencies import redis_pool
            if redis_pool is None:
                return await func(*args, **kwargs)
                
            r = redis.Redis.from_pool(redis_pool)
            
            try:
                cached_data = await r.get(cache_key)
                if cached_data:
                    return ORJSONResponse(content=orjson.loads(cached_data))
                
                result = await func(*args, **kwargs)
                
                # Assume result is a pydantic model or dict
                if hasattr(result, 'model_dump'):
                    data = result.model_dump()
                else:
                    data = result
                
                await r.setex(cache_key, ttl, orjson.dumps(data).decode('utf-8'))
                return result
            except redis.RedisError as e:
                logger.error(f"Redis error in cache decorator: {e}")
                return await func(*args, **kwargs)
            finally:
                await r.close()
                
        return wrapper
    return decorator
