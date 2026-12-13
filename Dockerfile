FROM python:3.13-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl bzip2 ca-certificates libxcb1 \
    && rm -rf /var/lib/apt/lists/*

ARG GOOSE_VERSION=stable
RUN curl -fsSL "https://github.com/aaif-goose/goose/releases/download/${GOOSE_VERSION}/download_cli.sh" \
    | CONFIGURE=false GOOSE_BIN_DIR=/usr/local/bin bash

RUN useradd --create-home --uid 1000 toyrag \
    && mkdir -p /data /workspace \
    && chown -R toyrag:toyrag /data /workspace

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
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
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
