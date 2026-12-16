FROM node:24-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:5000

ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

RUN npm install -g serve@14

EXPOSE 5173

CMD ["serve", "-s", "dist", "-l", "tcp://0.0.0.0:5173"]