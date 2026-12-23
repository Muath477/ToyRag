FROM python:3.14.11-slim-trixie AS goose-download

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl bzip2 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ARG GOOSE_VERSION=v1.64.0
RUN curl -fsSL "https://github.com/aaif-goose/goose/releases/download/${GOOSE_VERSION}/download_cli.sh" \
    | CONFIGURE=false GOOSE_BIN_DIR=/usr/local/bin bash

FROM python:3.14.11-slim-trixie AS hermes-install

ARG HERMES_VERSION=0.19.0
ENV UV_PYTHON_INSTALL_DIR=/opt/hermes-python
RUN pip install --no-cache-dir uv \
    && uv venv /opt/hermes --python 3.13 \
    && uv pip install --no-cache --python /opt/hermes/bin/python "hermes-agent[acp]==${HERMES_VERSION}"

FROM node:24-bookworm AS whatsapp-server

ARG WHATSAPP_MCP_COMMIT=ce9b144a2327d44f4288ee400503e2dc06c7d2d5
RUN git clone https://github.com/jlucaso1/whatsapp-mcp-ts /opt/whatsapp-mcp \
    && cd /opt/whatsapp-mcp \
    && git checkout "$WHATSAPP_MCP_COMMIT" \
    && npm ci --omit=dev \
    && rm -rf .git auth_info data \
    && ln -s /data/whatsapp/auth_info auth_info \
    && ln -s /data/whatsapp/db data

FROM node:24-bookworm AS frontend-build

WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

FROM python:3.14.11-slim-trixie

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates libxcb1 poppler-utils \
    && rm -rf /var/lib/apt/lists/*

COPY --from=whatsapp-server /usr/local/bin/node /usr/local/bin/node
COPY --from=whatsapp-server /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
COPY --from=whatsapp-server /opt/whatsapp-mcp /opt/whatsapp-mcp

COPY --from=goose-download /usr/local/bin/goose /usr/local/bin/goose
COPY --from=hermes-install /opt/hermes-python /opt/hermes-python
COPY --from=hermes-install /opt/hermes /opt/hermes

RUN useradd --create-home --uid 1000 toyrag \
    && mkdir -p /data /workspace \
    && chown -R toyrag:toyrag /data /workspace

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY goose-config.yaml goose-guest-config.yaml ./
COPY app ./app
COPY web ./web
COPY --from=frontend-build /frontend/dist ./frontend/dist
COPY skills /skills
COPY agents /agents
COPY workflows /workflows

USER toyrag
ENV TOYRAG_SKILLS_FOLDER=/skills \
    TOYRAG_AGENTS_FOLDER=/agents \
    TOYRAG_WORKFLOWS_FOLDER=/workflows \
    TOYRAG_DATA_FOLDER=/data \
    TOYRAG_WORK_FOLDER=/workspace \
    TOYRAG_HERMES_COMMAND=/opt/hermes/bin/hermes-acp \
    HERMES_DISABLE_LAZY_INSTALLS=1

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/', timeout=4)"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
