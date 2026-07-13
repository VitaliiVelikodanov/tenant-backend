export default () => ({
  app: {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.APP_PORT ?? process.env.PORT ?? 3000),
  },
});
