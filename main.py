from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from generate_scene import generate_animation_video
import os

app = FastAPI(title="Animatrix AI Video Generator")

# Setup CORS to allow a web frontend (React/Vite) to communicate with this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure the media directory exists so StaticFiles doesn't crash on startup
os.makedirs("media", exist_ok=True)

# Mount the /media route so web browsers can directly stream the .mp4 files
app.mount("/media", StaticFiles(directory="media"), name="media")

# Define the expected JSON payload format
class GenerateRequest(BaseModel):
    prompt: str

@app.post("/api/generate")
def generate_video(request: GenerateRequest):
    try:
        # 1. Call our bulletproof generation function
        video_url = generate_animation_video(request.prompt)
        
        # 2. Return the absolute URL so the frontend can display it in a <video> tag
        return {"status": "success", "video_url": f"http://localhost:8000{video_url}"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # IMPORTANT: reload=False prevents the server from restarting itself when we generate new .py files!
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
