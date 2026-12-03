FROM python:3.11-slim

WORKDIR /srv
COPY index.html ./
COPY src/ ./src/
COPY public/ ./public/
COPY server.py ./
COPY segments ./segments

EXPOSE 3000
ENV PORT=3000
CMD ["python3", "server.py"]
