from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routers import auth, profile, jobs, interviews, discover, stats


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create tables. Shutdown: cleanup."""
    await init_db()
    yield


app = FastAPI(
    title="HireTrack API",
    description="AI-Powered Job Application Tracker",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow Angular dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(jobs.router)
app.include_router(interviews.router)
app.include_router(discover.router)
app.include_router(stats.router)


@app.get("/", tags=["Health"])
async def root():
    return {"message": "HireTrack API is running", "docs": "/docs"}
