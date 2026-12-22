// KINSOU Osias : GL-1 US01 - Authentification
process.loadEnvFile();
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET manquant dans .env');
