FROM python:3.14.11-slim-trixie AS goose-download

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl bzip2 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ARG GOOSE_VERSION=
RUN curl -fsSL "https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh" \
    | CONFIGURE=false GOOSE_BIN_DIR=/usr/local/bin bash

FROM python:3.14.11-slim-trixie

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates libxcb1 nodejs npm \
    && rm -rf /var/lib/apt/lists/*

COPY --from=goose-download /usr/local/bin/goose /usr/local/bin/goose

RUN useradd --create-home --uid 1000 toyrag \
    && mkdir -p /data /workspace \
    && chown -R toyrag:toyrag /data /workspace

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY goose-config.yaml .
COPY app ./app
COPY web ./web
COPY skills /skills
COPY agents /agents
COPY workflows /workflows

USER toyrag
ENV TOYRAG_SKILLS_FOLDER=/skills \
    TOYRAG_AGENTS_FOLDER=/agents \
    TOYRAG_WORKFLOWS_FOLDER=/workflows \
    TOYRAG_DATA_FOLDER=/data \
    TOYRAG_WORK_FOLDER=/workspace

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/', timeout=4)"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
