import { config } from "dotenv"

config({ path: "../.env" })

const {
    POSTGRES_USER,
    POSTGRES_PASSWORD,
    POSTGRES_DB,
    POSTGRES_HOST,
    POSTGRES_PORT
} = process.env as { [key: string]: string }

if (!POSTGRES_USER) throw new Error("POSTGRES_USER is not defined in the environment variables.")
if (!POSTGRES_PASSWORD) throw new Error("POSTGRES_PASSWORD is not defined in the environment variables.")
if (!POSTGRES_DB) throw new Error("POSTGRES_DB is not defined in the environment variables.")
if (!POSTGRES_HOST) throw new Error("POSTGRES_HOST is not defined in the environment variables.")
if (!POSTGRES_PORT) throw new Error("POSTGRES_PORT is not defined in the environment variables.")

export {
    POSTGRES_USER,
    POSTGRES_PASSWORD,
    POSTGRES_DB,
    POSTGRES_HOST,
    POSTGRES_PORT
};