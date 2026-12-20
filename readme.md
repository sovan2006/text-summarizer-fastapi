# SummarIQ AI — Text Summarizer (FastAPI + React + T5)

Dialogue and text summarization powered by a fine-tuned T5-Small model (trained on SAMSum), a FastAPI backend, and the **SummarIQ AI** React + Vite + Tailwind CSS frontend.

- **GitHub Repository:** https://github.com/sovan2006/text-summarizer-fastapi
- **API Documentation:** `<your-app-url>/docs`

## Project Structure

```text
.
├── app.py                   # FastAPI API + static/SPA serving for frontend/dist
├── requirements.txt         # Backend Python dependencies (transformers v5+)
├── Dockerfile               # Multi-stage build: Vite frontend + CPU PyTorch FastAPI
├── docker-compose.yml       # Single-host deployment (app + Caddy reverse proxy)
├── Caddyfile                # HTTP on :80 by default, auto-HTTPS when SITE_ADDRESS is a domain
├── deploy/
│   └── ec2-setup.sh         # Ubuntu 24.04 EC2 bootstrap script (swap, Docker, LFS, compose)
├── frontend/                # SummarIQ AI (React 19, Vite 8, Tailwind CSS v4, TypeScript)
├── Text_Summarization/      # Fine-tuned T5-Small model (model.safetensors tracked via Git LFS)
└── TextSummarizerApplication/ # Training notebook and SAMSum CSV datasets
```

## Important: Git LFS Model Weights

`Text_Summarization/model.safetensors` (~242 MB) is tracked with Git LFS. After cloning:

```bash
git lfs install
git lfs pull
```

## Local Development

### Option 1: Single-origin production build served by FastAPI

```bash
# 1. Build the frontend for same-origin serving
cd frontend
corepack enable
pnpm install --frozen-lockfile
VITE_API_BASE_URL=/ pnpm build
cd ..

# 2. Install backend dependencies and run FastAPI
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
```

Open `http://localhost:8000` (SPA) and `http://localhost:8000/docs` (Swagger UI).

### Option 2: Separate Vite dev server + FastAPI backend

Terminal 1 (backend):
```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

Terminal 2 (frontend):
```bash
cd frontend
pnpm dev
```

Open `http://localhost:5173`. FastAPI allows `http://localhost:5173` and `http://127.0.0.1:5173` by default via the `CORS_ORIGINS` environment variable.

## API Endpoints

- `GET /health` → `{"status": "running", "device": "cpu"}`
- `GET /test-model` → `{"summary": "..."}`
- `POST /summarize/` → Request: `{"dialogue": "..."}` → Response: `{"summary": "..."}` (returns HTTP 400 on blank input)

## Google Cloud Run Deployment (Recommended Free-Tier Single Container)

Google Cloud Run runs the **entire** SummarIQ AI app (built React SPA + FastAPI + CPU PyTorch + fine-tuned T5-Small model) from one HTTPS URL, with zero CORS configuration and scale-to-zero billing (`us-central1` Always Free tier: 180,000 vCPU-s, 360,000 GiB-s, and 2M requests/month — requires a Google Cloud billing profile/card for verification).

`.gcloudignore` intentionally overrides `.gitignore` so `Text_Summarization/model.safetensors` (~242 MB) **is** uploaded to Cloud Build.

```bash
# In Google Cloud Shell (pre-authenticated, no local install needed) or after `gcloud auth login`:
git clone https://github.com/sovan2006/text-summarizer-fastapi.git
cd text-summarizer-fastapi
git lfs install && git lfs pull

gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

gcloud run deploy summariq-ai \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --cpu 1 \
  --memory 2Gi \
  --min-instances 0 \
  --max-instances 1 \
  --concurrency 2 \
  --timeout 120
```

> **Optional (pair with Netlify):** If you prefer hosting the frontend on Netlify instead of the same container, set `VITE_API_BASE_URL` on Netlify to the Cloud Run HTTPS URL and pass `--set-env-vars CORS_ORIGINS=https://<your-site>.netlify.app` to `gcloud run deploy`.

## Netlify Deployment (Frontend Only)

Netlify hosts the React + Vite frontend (`frontend/dist`) only — it cannot run the Python FastAPI + PyTorch + T5-Small backend. Deploy the backend separately (e.g., AWS EC2 using `deploy/ec2-setup.sh`, Render, Railway, Hugging Face Spaces, or Cloudflare Containers), then:

1. Connect `sovan2006/text-summarizer-fastapi` in Netlify (or click Deploy from GitHub). `netlify.toml` sets `base = "frontend"`, `publish = "dist"`, `command = "pnpm build"`, and the SPA fallback (`/* -> /index.html 200`).
2. Set `VITE_API_BASE_URL` in **Netlify → Site configuration → Environment variables** to your backend's public HTTPS URL (for example `https://your-backend.example.com`). Do not put secrets in `VITE_` variables.
3. Add your Netlify site URL (e.g., `https://your-site.netlify.app`) to the backend's `CORS_ORIGINS` environment variable.

## Cloudflare Workers + Containers Deployment

This repository includes a Cloudflare Workers + Containers setup (`cloudflare.config.ts`, `worker/index.ts`, and `.github/workflows/deploy-cloudflare.yml`) that runs the exact FastAPI + T5-Small Docker image on a `standard-1` container (4 GiB RAM) with a 5-minute inactivity sleep timeout.

**Prerequisites:**
- Cloudflare **Workers Paid** plan ($5/mo base, required for Containers)
- GitHub Actions repository secrets:
  - `CLOUDFLARE_API_TOKEN`
  - `CLOUDFLARE_ACCOUNT_ID`

After adding both secrets in **GitHub → Settings → Secrets and variables → Actions**, trigger the **Deploy to Cloudflare Workers + Containers** workflow (or push to `main`). Without those secrets, the workflow still runs type-checking, Docker build, and `cf deploy --dry-run`.

For local deploys (requires Docker Desktop or Colima running locally and Node.js 22.18+):

```bash
npm ci
cf auth login
npm run cf:deploy
```

## Docker Deployment (Local or AWS EC2)

Build and run with Docker Compose (HTTP on port 80 by default):

```bash
docker compose up -d --build
```

To enable automatic Let's Encrypt HTTPS with a custom domain pointing at your EC2 instance:

```bash
echo "SITE_ADDRESS=summariq.yourdomain.com" > .env
docker compose up -d
```

### AWS EC2 Quick Setup (Ubuntu 24.04)

Launch a `t3.small` (recommended, 2 GB RAM) or `t3.micro` (1 GB RAM; script creates a 2 GB swapfile automatically) with inbound ports `22`, `80`, and `443` open, then run:

```bash
curl -fsSL https://raw.githubusercontent.com/sovan2006/text-summarizer-fastapi/main/deploy/ec2-setup.sh | bash
```

Pass a domain name as the first argument to enable automatic HTTPS:

```bash
bash deploy/ec2-setup.sh summariq.yourdomain.com
```

## Notes

- `Text_Summarization/tokenizer_config.json` uses the `transformers` v5 tokenizer format, so `requirements.txt` pins `transformers>=5.0.0,<6.0.0`.
- Browser summary history is opt-in and stored locally in `localStorage`.
- Input text is truncated by the backend to 512 model tokens.
- Note: The model training notebook tokenized dialogues without a `"summarize: "` prefix, while `app.py` currently preserves the upstream `"summarize: "` prefix.

## Author

**Sovan Barik** — B.Tech Artificial Intelligence & Machine Learning
- GitHub: https://github.com/sovan2006
- LinkedIn: https://www.linkedin.com/in/sovan-barik-711bba326
- Email: sovanbarik07@gmail.com
