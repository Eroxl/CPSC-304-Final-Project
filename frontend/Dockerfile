FROM node:20-alpine AS base

WORKDIR /frontend

FROM base AS deps

COPY package.json package-lock.json ./

RUN npm install

FROM base AS build

COPY --from=deps /frontend/node_modules ./node_modules
COPY . .

RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /frontend

COPY --from=build /frontend/.next/standalone ./

COPY --from=build /frontend/.next/static ./.next/static
COPY --from=build /frontend/public ./public

EXPOSE 3000

CMD ["node", "server.js"]
