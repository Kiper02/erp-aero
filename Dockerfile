FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache curl

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile

COPY . .

RUN echo "DATABASE_URL=\"mysql://admin:admin@db:3306/erp_aero_db?schema=public\"" > .env
RUN npx prisma generate
RUN yarn build
RUN ls -la dist/

EXPOSE 5000

CMD ["sh", "-c", "sleep 25 && npx prisma db push --accept-data-loss && node --experimental-specifier-resolution=node dist/index.js"]