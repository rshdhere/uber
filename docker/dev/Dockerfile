FROM node:24-bookworm-slim
WORKDIR /workspace
RUN npm install --global pnpm@10.28.0
COPY . .
RUN HUSKY=0 pnpm install --frozen-lockfile
