type IntegrationEnvKey = "MONGODB_URI" | "CLOUDINARY_CLOUD_NAME" | "CLOUDINARY_API_KEY" | "CLOUDINARY_API_SECRET" | "RESEND_API_KEY" | "UPSTASH_REDIS_REST_URL" | "UPSTASH_REDIS_REST_TOKEN";
export type ServerEnvKey = IntegrationEnvKey | "MONGODB_DB_NAME" | "EMAIL_FROM" | "INTERNAL_ADMIN_API_KEY" | "JWT_SECRET";

export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export function env(name: ServerEnvKey) {
  return process.env[name]?.trim();
}

export function requireEnv(name: ServerEnvKey) {
  const value = env(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export function integrationStatus() {
  return {
    mongodb: Boolean(env("MONGODB_URI")),
    cloudinary: Boolean(env("CLOUDINARY_CLOUD_NAME") && env("CLOUDINARY_API_KEY") && env("CLOUDINARY_API_SECRET")),
    resend: Boolean(env("RESEND_API_KEY")),
    upstash: Boolean(env("UPSTASH_REDIS_REST_URL") && env("UPSTASH_REDIS_REST_TOKEN")),
  };
}
