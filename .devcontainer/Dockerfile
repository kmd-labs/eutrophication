# syntax=docker/dockerfile:1
FROM node:22-bookworm

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
    git curl ca-certificates build-essential jq procps sudo chromium \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p -m 755 /etc/apt/keyrings \
    && curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
       -o /etc/apt/keyrings/githubcli-archive-keyring.gpg \
    && chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
       > /etc/apt/sources.list.d/github-cli.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends gh \
    && rm -rf /var/lib/apt/lists/*

ENV CHROME_BIN=/usr/bin/chromium

RUN echo "node ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers.d/node \
    && chmod 0440 /etc/sudoers.d/node

RUN npm install -g @angular/cli

USER node
ENV PATH="/home/node/.local/bin:${PATH}"

ARG AI_AGENT=claude
RUN case "$AI_AGENT" in \
      claude) \
        curl -fsSL https://claude.ai/install.sh | bash \
        && (claude plugin marketplace add anthropics/claude-plugins-official || true) \
        && claude plugin install code-review@claude-plugins-official \
        && claude plugin marketplace add DietrichGebert/ponytail \
        && claude plugin install ponytail@ponytail \
        && claude plugin marketplace add GoogleChrome/modern-web-guidance \
        && claude plugin install modern-web-guidance@googlechrome ;; \
      none) ;; \
      *) echo "Unknown AI_AGENT: $AI_AGENT" >&2; exit 1 ;; \
    esac

WORKDIR /workspace
EXPOSE 4200 9876
CMD ["/bin/bash"]
