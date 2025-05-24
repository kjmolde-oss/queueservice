FROM node:22.4.1-alpine as development

WORKDIR /usr/src/app

RUN apk add --no-cache tzdata
ENV TZ=Asia/Manila
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5020
EXPOSE 5030

RUN npm run build


FROM node:22.4.1-alpine as production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

RUN apk add --no-cache tzdata
ENV TZ=Asia/Manila
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

COPY package*.json ./

RUN npm install --only=production

COPY . .

COPY --from=development /usr/src/app/dist ./dist

RUN npm install --production -g pm2 && npm install --production

EXPOSE 5020
EXPOSE 5030

CMD ["pm2-runtime", "ecosystem.config.js"]