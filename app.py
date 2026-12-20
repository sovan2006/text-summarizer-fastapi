from pathlib import Path
import os
import re
import traceback

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
import torch
from transformers import AutoTokenizer, T5ForConditionalGeneration

# =====================================
# Paths & Configuration
# =====================================

BASE_DIR = Path(__file__).resolve().parent
MODEL_NAME = os.getenv("MODEL_PATH", str(BASE_DIR / "Text_Summarization"))
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
LEGACY_INDEX = BASE_DIR / "index.html"

# =====================================
# FastAPI App
# =====================================

app = FastAPI(
    title="TEXT SUMMARIZER APP",
    description="Dialogue Summarization using Fine-Tuned T5 Model",
    version="1.0.0",
)

cors_origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8443,http://127.0.0.1:8443",
)
cors_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
if cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

# =====================================
# Load Model
# =====================================

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

print("Loading model...")
model = T5ForConditionalGeneration.from_pretrained(MODEL_NAME)

# =====================================
# Device
# =====================================

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()

print(f"Model loaded on {device}")

# =====================================
# Input Schema
# =====================================


class DialogueInput(BaseModel):
    dialogue: str


# =====================================
# Text Cleaning
# =====================================


def clean_data(text: str) -> str:
    text = re.sub(r"\r\n", " ", text)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"<.*?>", " ", text)
    text = text.strip().lower()
    return text


# =====================================
# Summarization Function
# =====================================


def summarize_dialogue(dialogue: str) -> str:
    dialogue = clean_data(dialogue)

    input_text = "summarize: " + dialogue

    inputs = tokenizer(
        input_text,
        max_length=512,
        truncation=True,
        padding="max_length",
        return_tensors="pt",
    )

    inputs = {k: v.to(device) for k, v in inputs.items()}

    model.eval()

    with torch.no_grad():
        output_ids = model.generate(
            input_ids=inputs["input_ids"],
            attention_mask=inputs["attention_mask"],
            max_length=128,
            num_beams=4,
            early_stopping=True,
        )

    summary = tokenizer.decode(
        output_ids[0],
        skip_special_tokens=True,
    )

    return summary


# =====================================
# Health Check
# =====================================


@app.get("/health")
async def health():
    return {
        "status": "running",
        "device": str(device),
    }


# =====================================
# Test Model Endpoint
# =====================================


@app.get("/test-model")
async def test_model():
    try:
        text = "summarize: John will bring the sales report tomorrow."
        inputs = tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=512,
        )

        inputs = {k: v.to(device) for k, v in inputs.items()}

        model.eval()
        with torch.no_grad():
            output = model.generate(
                **inputs,
                max_length=50,
            )

        summary = tokenizer.decode(
            output[0],
            skip_special_tokens=True,
        )

        return {"summary": summary}

    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e)})


# =====================================
# Summarization API
# =====================================


@app.post("/summarize/")
async def summarize(dialogue_input: DialogueInput):
    if not dialogue_input.dialogue or not dialogue_input.dialogue.strip():
        raise HTTPException(status_code=400, detail="Enter some text before summarizing.")

    try:
        summary = summarize_dialogue(dialogue_input.dialogue)
        return {"summary": summary}

    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e)})


# =====================================
# Frontend (React SPA + Legacy Fallback)
# =====================================

def _frontend_index() -> Path:
    spa_index = FRONTEND_DIST / "index.html"
    if spa_index.is_file():
        return spa_index
    return LEGACY_INDEX


@app.get("/")
async def home():
    return FileResponse(_frontend_index())


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Return 404 for unknown API paths instead of serving the SPA shell.
    if full_path.startswith("api/") or full_path.rstrip("/") in {
        "summarize",
        "health",
        "test-model",
    }:
        return JSONResponse(status_code=404, content={"detail": "Not Found"})

    dist_root = FRONTEND_DIST.resolve()
    if dist_root.is_dir():
        candidate = (dist_root / full_path).resolve()
        try:
            candidate.relative_to(dist_root)
        except ValueError:
            return JSONResponse(status_code=404, content={"detail": "Not Found"})

        if candidate.is_file():
            return FileResponse(candidate)

        spa_index = dist_root / "index.html"
        if spa_index.is_file():
            return FileResponse(spa_index)

    return JSONResponse(status_code=404, content={"detail": "Not Found"})
