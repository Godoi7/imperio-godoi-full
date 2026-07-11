# ============================================================
# IMAGEM ÚNICA: front-end + back-end juntos
# ------------------------------------------------------------
# Etapa 1: compila o site (React/Vite) em arquivos estáticos
# Etapa 2: sobe o servidor (Express), que já entrega esses
#          arquivos estáticos junto com a API — só 1 serviço
#          para hospedar.
# ============================================================

# ---------- Etapa 1: build do front-end ----------
FROM node:20-alpine AS webbuild
WORKDIR /app/web
COPY web/package*.json ./
RUN npm install
COPY web/ ./

# O Vite "assa" essa variável dentro dos arquivos finais do site no
# momento do build — por isso ela precisa chegar aqui como ARG, e não
# só como variável de ambiente do container (que só existe depois,
# quando o servidor já está rodando). Plataformas como Render/Railway
# repassam as variáveis configuradas no painel automaticamente como
# build args quando têm o mesmo nome.
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

RUN npm run build

# ---------- Etapa 2: servidor final ----------
FROM node:20-alpine
WORKDIR /app

COPY server/package*.json ./server/
RUN cd server && npm install --omit=dev

COPY server/ ./server/
COPY --from=webbuild /app/web/dist ./web/dist

WORKDIR /app/server
ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "src/index.js"]
