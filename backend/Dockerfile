FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY gateway/package*.json ./gateway/
RUN cd gateway && npm install --omit=dev

COPY services/auth/package*.json ./services/auth/
RUN cd services/auth && npm install --omit=dev

COPY services/chat/package*.json ./services/chat/
RUN cd services/chat && npm install --omit=dev

COPY services/agent/package*.json ./services/agent/
RUN cd services/agent && npm install --omit=dev

COPY services/billing/package*.json ./services/billing/
RUN cd services/billing && npm install --omit=dev

COPY . .

EXPOSE 8000

CMD ["npm", "start"]
