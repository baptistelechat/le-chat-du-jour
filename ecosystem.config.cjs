// PM2 : process continu (bot /chat + envoi quotidien). Lancement : pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "le-chat-du-jour",
      script: "node_modules/tsx/dist/cli.mjs",
      args: "--env-file=.env src/bot.ts",
      env: { TZ: "Europe/Paris" },
      restart_delay: 10000,
    },
  ],
};
