FROM node:20-slim AS build

WORKDIR /src
COPY package.json ./
RUN npm install
COPY index.html vite.config.js ./
COPY src/ ./src/
COPY public/ ./public/
RUN npm run build

FROM python:3.11-slim

WORKDIR /srv
COPY --from=build /src/dist ./dist
COPY server.py ./
COPY segments ./segments

EXPOSE 3000
ENV PORT=3000
CMD ["python3", "server.py"]
