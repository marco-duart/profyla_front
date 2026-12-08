# syntax=docker/dockerfile:1

# --- Build the static bundle -------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# The API address is baked into the bundle at build time:
#   docker build --build-arg VITE_BASE_URL=https://api.your-domain.com \
#     --build-arg VITE_MAAXIS_ISSUER=https://id.your-domain.com/oidc \
#     --build-arg VITE_MAAXIS_PORTAL_URL=https://conta.your-domain.com -t profyla-front .
# Login único Maaxis: endereço do Core (issuer), identificador do app e portal "Minha conta Maaxis".
ARG VITE_BASE_URL
ARG VITE_MAAXIS_ISSUER
ARG VITE_MAAXIS_CLIENT_ID=profyla-web
ARG VITE_MAAXIS_PORTAL_URL=""
ENV VITE_BASE_URL=$VITE_BASE_URL \
    VITE_MAAXIS_ISSUER=$VITE_MAAXIS_ISSUER \
    VITE_MAAXIS_CLIENT_ID=$VITE_MAAXIS_CLIENT_ID \
    VITE_MAAXIS_PORTAL_URL=$VITE_MAAXIS_PORTAL_URL
RUN npm run build

# --- Serve it with nginx -----------------------------------------------------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
