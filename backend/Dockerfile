FROM node:20-alpine AS base

WORKDIR /backend

FROM base as deps

COPY package.json package-lock.json ./
RUN npm install

FROM base as build

COPY --from=deps /backend/node_modules ./node_modules
COPY . .

RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /backend
COPY --from=build /backend/dist ./dist
COPY --from=build /backend/node_modules ./node_modules
COPY --from=build /backmend/migrations ./migrations
EXPOSE 4000 

CMD ["node", "dist/index.js"]
