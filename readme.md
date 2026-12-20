# SummarIQ AI — Intelligent Text Summarizer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://lustrous-elf-519a00.netlify.app/)
[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![PyTorch](https://img.shields.io/badge/PyTorch-Inference-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org/)

SummarIQ AI is a full-stack NLP application that converts conversations, meeting transcripts, and long text into concise, meaningful summaries. It combines a **T5-Small transformer fine-tuned on the SAMSum dialogue summarization dataset**, a FastAPI inference API, and a responsive React dashboard.

## Live Demo

- **Web application:** [Launch SummarIQ AI](https://lustrous-elf-519a00.netlify.app/)
- **AI summarizer workspace:** [Summarizer](https://lustrous-elf-519a00.netlify.app/workspace/summarizer)
- **Source code:** [GitHub Repository](https://github.com/sovan2006/text-summarizer-fastapi)
- **API documentation:** `<backend-url>/docs` (local: [Swagger UI](http://localhost:8000/docs))

> The Netlify deployment hosts the frontend. To generate summaries, it must be connected to a running FastAPI inference backend.

## Key Features

- **AI-powered summarization:** Generate abstractive summaries with a fine-tuned T5-Small model.
- **Dialogue understanding:** Summarize meetings, support conversations, and chat transcripts.
- **Flexible input:** Paste text, import a TXT file, or load a sample conversation.
- **Interactive workspace:** View the original text and generated summary side by side.
- **Export options:** Copy results or export summaries as TXT or Markdown.
- **Summary history:** Opt-in, browser-local history for revisiting previous summaries.
- **Analytics and model information:** Explore summary activity and model details from the dashboard.
- **API integration:** Use FastAPI REST endpoints and interactive Swagger documentation.
- **CPU inference:** Run the included model without a dedicated GPU.

## System Architecture

```mermaid
flowchart LR
    U["User"] --> F["React + Vite Dashboard"]
    F -->|"POST /summarize/"| A["FastAPI Backend"]
    A --> T["T5 Tokenizer"]
    T --> M["Fine-tuned T5-Small"]
    M --> D["Decode Generated Summary"]
    D -->|"JSON Response"| F
    F --> H["Display / Export / Local History"]
```

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| AI / NLP | T5-Small, Hugging Face Transformers, PyTorch |
| Fine-tuning dataset | SAMSum |
| Model storage | Git LFS, Safetensors |
| Frontend hosting | Netlify |
| Backend deployment options | Google Cloud Run, Docker, AWS EC2, Cloudflare Containers |

## AI Model

| Property | Details |
| --- | --- |
| Base model | T5-Small |
| Architecture | Encoder-decoder transformer |
| Task | Abstractive dialogue and text summarization |
| Training dataset | SAMSum |
| Maximum backend input | 512 model tokens |
| Model weights | `Text_Summarization/model.safetensors` (~242 MB) |
| Inference | CPU supported |

SAMSum contains conversational dialogues paired with human-written summaries, making the fine-tuned model especially suitable for short conversations and meeting-style text.

## Example

**Input**

```text
Sovan: How is the project progressing?
Tejas: The backend is complete, but the frontend requires testing.
Sovan: Please complete the testing by Friday.
Tejas: Sure, I will also fix any issues before the deadline.
```

**Illustrative summary**

```text
The backend is complete. Tejas will test the frontend and fix issues by Friday.
```

Actual generated wording may vary based on the model and inference settings.

## Project Structure

```text
text-summarizer-fastapi/
├── app.py                         # FastAPI API and optional SPA serving
├── requirements.txt               # Python dependencies
├── Dockerfile                     # Multi-stage frontend and backend build
├── docker-compose.yml             # App and Caddy reverse proxy
├── Caddyfile                      # HTTP and optional automatic HTTPS
├── netlify.toml                   # Netlify build and SPA routing
├── .gcloudignore                  # Cloud Build upload rules
├── cloudflare.config.ts           # Cloudflare container configuration
├── worker/
│   └── index.ts                   # Cloudflare Worker entry point
├── deploy/
│   └── ec2-setup.sh               # Ubuntu EC2 bootstrap script
├── frontend/                     # React + Vite + Tailwind dashboard
├── Text_Summarization/            # Fine-tuned model and tokenizer
├── TextSummarizerApplication/     # Training notebook and SAMSum CSV datasets
└── .github/
    └── workflows/                # Deployment automation
```

## Getting Started

### Prerequisites

- Python 3.11
- Node.js compatible with the frontend's Vite version
- pnpm
- Git and Git LFS

### 1. Clone the repository

```bash
git clone https://github.com/sovan2006/text-summarizer-fastapi.git
cd text-summarizer-fastapi
git lfs install
git lfs pull
```

> **Important:** The model weights are tracked using Git LFS. Ensure the actual Safetensors file is downloaded, rather than a Git LFS pointer, before running inference.

### 2. Set up the backend

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Run the backend

```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

- API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- Health check: http://localhost:8000/health

### 4. Run the frontend

In a separate terminal:

```bash
cd frontend
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5173.

If needed, configure the frontend API endpoint with `VITE_API_BASE_URL=http://localhost:8000`. The backend permits local Vite origins by default and supports configuring additional origins through `CORS_ORIGINS`.

### Alternative: Single-origin production build

Build the frontend and serve the production SPA through FastAPI:

```bash
cd frontend
corepack enable
pnpm install --frozen-lockfile
VITE_API_BASE_URL=/ pnpm build
cd ..

uvicorn app:app --host 0.0.0.0 --port 8000
```

Open http://localhost:8000 for the application and http://localhost:8000/docs for API documentation.

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Check service status and inference device |
| GET | `/test-model` | Run a sample model inference |
| POST | `/summarize/` | Generate a summary from input text |

### Generate a summary

```bash
curl -X POST http://localhost:8000/summarize/ \
  -H "Content-Type: application/json" \
  -d '{"dialogue":"Sovan: The meeting is at 10 AM. Tejas: I will join on time."}'
```

Illustrative response:

```json
{
  "summary": "Sovan and Tejas will attend the meeting at 10 AM."
}
```

### Health check

```bash
curl http://localhost:8000/health
```

Expected response for a CPU deployment:

```json
{
  "status": "running",
  "device": "cpu"
}
```

Blank input to `POST /summarize/` returns HTTP 400.

## Deployment

### Option 1: Netlify frontend + separately hosted backend

The live frontend is deployed at **https://lustrous-elf-519a00.netlify.app/**.

1. Connect this GitHub repository to Netlify.
2. Use the included `netlify.toml` configuration:
   - Base directory: `frontend`
   - Build command: `pnpm build`
   - Publish directory: `dist`
3. Deploy the FastAPI backend separately to a compatible Python or container host.
4. Set the Netlify environment variable `VITE_API_BASE_URL` to the backend's public HTTPS URL.
5. Configure the backend environment variable:

   ```dotenv
   CORS_ORIGINS=https://lustrous-elf-519a00.netlify.app
   ```

6. Redeploy the frontend and verify the health and summarization endpoints.

Do not place secrets in frontend `VITE_` environment variables, because they are exposed in the client build.

### Option 2: Google Cloud Run

The Dockerfile builds both the React production frontend and the FastAPI inference service into a single container. Same-origin deployment removes the need for cross-origin API configuration.

From an authenticated Google Cloud shell:

```bash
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

The included `.gcloudignore` is configured to include the downloaded model weights in the source upload.

For a separate Netlify frontend, add the following flag to your deployment command:

```bash
--set-env-vars CORS_ORIGINS=https://lustrous-elf-519a00.netlify.app
```

Cloud Run, Cloud Build, artifact storage, and network usage may incur charges. Review current pricing and billing settings before deploying.

### Option 3: Docker Compose

```bash
docker compose up -d --build
```

The Caddy reverse proxy serves the application over port 80 by default.

For HTTPS with a custom domain pointing to the deployment server:

```bash
echo "SITE_ADDRESS=summariq.yourdomain.com" > .env
docker compose up -d
```

### Option 4: AWS EC2

The repository includes an Ubuntu 24.04 bootstrap script to configure Docker, Git LFS, swap, and Docker Compose.

A 2 GB RAM instance is the recommended starting point for the included CPU deployment. Smaller instances may require swap and may experience slower inference.

Configure the instance firewall and security groups for HTTP (80), HTTPS (443), and restricted SSH (22).

Review the setup script before running it:

```bash
git clone https://github.com/sovan2006/text-summarizer-fastapi.git
cd text-summarizer-fastapi
cat deploy/ec2-setup.sh
bash deploy/ec2-setup.sh
```

To enable HTTPS with a configured domain:

```bash
bash deploy/ec2-setup.sh summariq.yourdomain.com
```

### Option 5: Cloudflare Workers + Containers

The repository includes a Cloudflare Worker and container deployment configuration, along with the GitHub Actions workflow `.github/workflows/deploy-cloudflare.yml`.

Configure the following repository secrets for deployment:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Run the deployment workflow, or use the configured local deployment command from a compatible Node.js and Docker environment:

```bash
npm ci
cf auth login
npm run cf:deploy
```

The container configuration uses a standard-1 instance with a five-minute inactivity sleep timeout. Check current Cloudflare Containers eligibility and pricing before deploying.

## Limitations and Notes

- The backend truncates input to **512 model tokens**. Token counts differ from word counts. Long documents may require future chunking or hierarchical summarization.
- The model is fine-tuned primarily on dialogues, so results may vary on technical articles or other out-of-domain text.
- Generated summaries can omit details or introduce inaccuracies. Review summaries before relying on them.
- The tokenizer configuration uses the Transformers v5 format; the project pins `transformers>=5.0.0,<6.0.0`.
- The training notebook tokenized dialogues without a `summarize: ` prefix, while the current API preserves this prefix. Aligning preprocessing across training and inference is recommended.
- Summary history is opt-in and stored in browser `localStorage`; it is not a cloud-synced database.
- CPU inference and cold starts can affect response latency, depending on the hosting configuration.

## Potential Future Enhancements

- Long-document summarization using chunking
- PDF and DOCX text extraction
- Multi-language summarization
- Model evaluation using ROUGE and factual-consistency checks
- Inference optimization and automated integration testing
- Optional secure, server-side summary history

## Author

**Sovan Barik**  
B.Tech — Artificial Intelligence & Machine Learning

- GitHub: [sovan2006](https://github.com/sovan2006)
- LinkedIn: [Sovan Barik](https://www.linkedin.com/in/sovan-barik-711bba326)
- Email: [sovanbarik07@gmail.com](mailto:sovanbarik07@gmail.com)

If you find this project helpful, consider giving the repository a star.
