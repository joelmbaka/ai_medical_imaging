import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(title="AI Medical Imaging API")

# CORS for Expo app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AI Medical Imaging API", "status": "running"}

@app.post("/analyze")
async def analyze_image(image: UploadFile = File(...)):
    # Placeholder - will integrate MedGemma
    return {
        "diagnosis": "Normal chest X-ray",
        "confidence": 92.5,
        "findings": ["Clear lung fields", "Normal cardiac silhouette"],
        "recommendations": ["No immediate action required"]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
