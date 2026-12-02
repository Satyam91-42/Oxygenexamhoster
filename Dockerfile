FROM node:20-slim

# Install real Python 3, C++ (g++), and Java (OpenJDK) compilers for the Live Coding Round
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    g++ \
    default-jdk-headless \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .

RUN mkdir -p data uploads/recordings

EXPOSE 3000
CMD ["npm", "start"]
