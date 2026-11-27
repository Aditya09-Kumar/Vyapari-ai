FROM python:3.11-alpine

WORKDIR /app

# Copy all project assets
COPY . /app

# Expose port 3000 as required
EXPOSE 3000

# Start lightweight HTTP server on port 3000 (Zero external dependencies or secret keys required!)
CMD ["python3", "-m", "http.server", "3000"]
