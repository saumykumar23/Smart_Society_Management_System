# =======================================================
# Smart Society Machine Learning Microservice Dockerfile
# =======================================================
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy models & app source
COPY . .

# Ensure models are trained if not present
RUN python train_models.py

ENV ML_PORT=5001
ENV PYTHONUNBUFFERED=1

EXPOSE 5001

CMD ["python", "app.py"]

