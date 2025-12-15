FROM node:24-alpine AS build
WORKDIR /app
COPY . .
RUN npm install

FROM node:24-alpine

USER node
WORKDIR /app

COPY --chown=node:node --from=build /app/index.mjs /app/index.mjs
COPY --chown=node:node --from=build /app/package.json /app/package.json
COPY --chown=node:node --from=build /app/package-lock.json /app/package-lock.json
COPY --chown=node:node --from=build /app/node_modules /app/node_modules


CMD ["node", "index.mjs"]
