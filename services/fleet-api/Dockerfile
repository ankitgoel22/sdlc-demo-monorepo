# Build from the REPO ROOT so shared libs are in the build context:
#   docker build -f services/fleet-api/Dockerfile .
FROM node:22-alpine
WORKDIR /app
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION NODE_ENV=production PORT=8080
# Shared workspace library, placed where Node's require() will find it
COPY libs/geo-utils/package.json libs/geo-utils/index.js /app/node_modules/@ft/geo-utils/
COPY services/fleet-api/app.js services/fleet-api/server.js /app/
USER node
EXPOSE 8080
CMD ["node", "server.js"]
