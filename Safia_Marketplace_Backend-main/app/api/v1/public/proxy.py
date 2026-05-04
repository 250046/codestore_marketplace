from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
from urllib.parse import urlparse
import httpx
import re

router = APIRouter()

_allowed_domains: set[str] | None = None


def _get_allowed_domains() -> set[str]:
    """Load allowed domains from database (product website_urls)."""
    global _allowed_domains
    if _allowed_domains is not None:
        return _allowed_domains

    _allowed_domains = set()
    try:
        from app.database import SessionLocal
        from app.models import Product

        db = SessionLocal()
        products = db.query(Product.website_url).filter(
            Product.website_url.isnot(None)
        ).all()
        for (url,) in products:
            parsed = urlparse(url)
            if parsed.hostname:
                _allowed_domains.add(parsed.hostname)
                if parsed.hostname.startswith("www."):
                    _allowed_domains.add(parsed.hostname[4:])
                else:
                    _allowed_domains.add(f"www.{parsed.hostname}")
        db.close()
    except Exception:
        pass

    return _allowed_domains


def _is_url_allowed(url: str) -> bool:
    parsed = urlparse(url)
    hostname = parsed.hostname
    if not hostname:
        return False
    return hostname in _get_allowed_domains()


def _process_html(html: str, final_url: str) -> str:
    """
    Prepare proxied HTML for iframe embedding:
    1. Inject <base> tag so relative URLs resolve against the original domain
    2. Strip crossorigin/integrity attributes that trigger CORS enforcement
    3. Remove any existing <base> tags to avoid conflicts
    """
    parsed = urlparse(final_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    base_tag = f'<base href="{origin}/">'

    # 1. Remove existing <base> tags
    html = re.sub(r'<base\b[^>]*>', '', html, flags=re.IGNORECASE)

    # 2. Inject our <base> tag after <head>
    head_match = re.search(r'<head[^>]*>', html, re.IGNORECASE)
    if head_match:
        insert_pos = head_match.end()
        html = html[:insert_pos] + '\n' + base_tag + '\n' + html[insert_pos:]
    else:
        html = base_tag + '\n' + html

    # 3. Strip crossorigin attribute — this is the key fix.
    #    When present, browsers enforce CORS on script/link loads.
    #    Without it, <script src> and <link href> load freely cross-origin.
    html = re.sub(r'\s+crossorigin(?:\s*=\s*["\']?[^"\'>\s]*["\']?)?', '', html, flags=re.IGNORECASE)

    # 4. Strip integrity attributes (SRI hashes) — they fail when content
    #    is served from a different origin than expected
    html = re.sub(r'\s+integrity\s*=\s*["\'][^"\']*["\']', '', html, flags=re.IGNORECASE)

    # 5. Strip Content-Security-Policy meta tags that might block loading
    html = re.sub(
        r'<meta\s+http-equiv\s*=\s*["\']Content-Security-Policy["\'][^>]*>',
        '',
        html,
        flags=re.IGNORECASE,
    )

    return html


async def _fetch_url(url: str) -> httpx.Response:
    """Fetch a URL with SSL fallback for sites with cert issues."""
    hostname = urlparse(url).hostname
    common_kwargs = dict(
        follow_redirects=True,
        max_redirects=10,
        timeout=httpx.Timeout(connect=10.0, read=20.0, write=10.0, pool=10.0),
        headers={
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/130.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
            "Accept-Encoding": "gzip, deflate",
            "Connection": "keep-alive",
        },
    )

    # Try with SSL verification first
    try:
        async with httpx.AsyncClient(verify=True, **common_kwargs) as client:
            return await client.get(url)
    except (httpx.ConnectError, httpx.ConnectTimeout):
        pass  # Fall through to retry
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail=f"{hostname} took too long to respond.")
    except httpx.TooManyRedirects:
        raise HTTPException(status_code=502, detail=f"{hostname} has too many redirects.")
    except Exception:
        pass  # Fall through to retry

    # Retry without SSL verification (handles self-signed certs, etc.)
    try:
        async with httpx.AsyncClient(verify=False, **common_kwargs) as client:
            return await client.get(url)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail=f"{hostname} took too long to respond.")
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to {hostname}: {type(e).__name__}",
        )


@router.get("/")
async def proxy_website(url: str = Query(..., description="The website URL to proxy")):
    """
    Proxy a website for iframe preview.
    Strips X-Frame-Options / CSP headers and crossorigin attributes
    so the site can be embedded in an iframe.
    Only allows domains registered in product website_urls.
    """
    if not _is_url_allowed(url):
        raise HTTPException(status_code=403, detail="This domain is not allowed for proxying")

    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Only HTTP/HTTPS URLs are allowed")

    response = await _fetch_url(url)
    content_type = response.headers.get("content-type", "text/html")

    if "text/html" in content_type:
        try:
            html = response.text
        except Exception:
            html = response.content.decode("utf-8", errors="replace")

        final_url = str(response.url)
        html = _process_html(html, final_url)

        return Response(
            content=html,
            media_type="text/html; charset=utf-8",
            headers={
                "Cache-Control": "public, max-age=300",
            },
        )

    # Non-HTML pass-through (CSS, JS, images, fonts)
    return Response(
        content=response.content,
        media_type=content_type.split(";")[0].strip() if content_type else "application/octet-stream",
        headers={
            "Cache-Control": "public, max-age=3600",
            "Access-Control-Allow-Origin": "*",
        },
    )
