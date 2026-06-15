import os
import httpx
from fastapi import FastAPI, Request, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(title="API Gateway (FastAPI)", description="Distributed API Gateway for PS-11 Inventory System")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SPRING_BOOT_URL = os.getenv("SPRING_BOOT_URL", "http://localhost:8005")
NODE_BACKEND_URL = os.getenv("NODE_BACKEND_URL", "http://localhost:8006")

client = httpx.AsyncClient()

@app.on_event("shutdown")
async def shutdown_event():
    await client.aclose()

async def proxy_request(target_url: str, request: Request) -> Response:
    """Helper function to proxy incoming requests to backend services."""
    body = await request.body()
    headers = dict(request.headers)
    
    # Remove host header to avoid routing loops/host mismatches
    if "host" in headers:
        del headers["host"]
    
    try:
        response = await client.request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=body,
            params=request.query_params,
            timeout=30.0
        )
        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=dict(response.headers)
        )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Gateway routing failed: {exc}")

# Spring Boot routes
@app.api_route("/api/auth/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_auth(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/auth/{path}", request)

# root path for auth (no trailing segment)
@app.api_route("/api/auth", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_auth_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/auth", request)

@app.api_route("/api/users/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_users(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/users/{path}", request)

# root path for users (no trailing segment)
@app.api_route("/api/users", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_users_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/users", request)

@app.api_route("/api/products/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_products(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/products/{path}", request)

# root path for products (no trailing segment)
@app.api_route("/api/products", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_products_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/products", request)

@app.api_route("/api/locations/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_locations(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/locations/{path}", request)

# root path for locations (no trailing segment)
@app.api_route("/api/locations", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_locations_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/locations", request)

@app.api_route("/api/inventory/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_inventory(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/inventory/{path}", request)

# root path for inventory (no trailing segment)
@app.api_route("/api/inventory", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_inventory_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/inventory", request)

@app.api_route("/api/orders/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_orders(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/orders/{path}", request)

# root path for orders (no trailing segment)
@app.api_route("/api/orders", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_orders_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/orders", request)

@app.api_route("/api/analytics/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_analytics(path: str, request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/analytics/{path}", request)

# root path for analytics (no trailing segment)
@app.api_route("/api/analytics", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_analytics_root(request: Request):
    return await proxy_request(f"{SPRING_BOOT_URL}/api/analytics", request)

# Node.js routes
@app.api_route("/api/logs/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_logs(path: str, request: Request):
    return await proxy_request(f"{NODE_BACKEND_URL}/api/logs/{path}", request)

# root path for logs (no trailing segment)
@app.api_route("/api/logs", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def route_logs_root(request: Request):
    return await proxy_request(f"{NODE_BACKEND_URL}/api/logs", request)

@app.api_route("/api/search/semantic", methods=["GET", "OPTIONS"])
async def route_semantic_search(request: Request):
    return await proxy_request(f"{NODE_BACKEND_URL}/api/search/semantic", request)

# Fallback index route
@app.get("/")
def index():
    return {
        "gateway_status": "ONLINE",
        "spring_boot_url": SPRING_BOOT_URL,
        "node_backend_url": NODE_BACKEND_URL
    }

@app.get("/api/health")
def health():
    return {
        "status": "ONLINE",
        "spring_boot_url": SPRING_BOOT_URL,
        "node_backend_url": NODE_BACKEND_URL
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True)
