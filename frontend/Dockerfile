FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

# Escuchar en todas las interfaces de red (0.0.0.0) para exponer Vite fuera del contenedor
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
