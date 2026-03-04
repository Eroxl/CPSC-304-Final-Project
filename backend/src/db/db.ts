import path from 'path';
import fs from 'fs';

import postgres from 'postgres';

import { POSTGRES_DB, POSTGRES_HOST, POSTGRES_PORT, POSTGRES_USER } from "../lib/environmentVariables";

const MIGRATIONS_DIR = path.join(__dirname, '..', '..', 'migrations');

const sql = postgres({
    user: POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: POSTGRES_HOST,
    database: POSTGRES_DB,
    port: parseInt(POSTGRES_PORT, 10),

    transform: {
        column: {
            to: postgres.fromPascal,
            from: postgres.toCamel,
        },
        undefined: null,
    }
});

const initializeDatabase = async () => {
    await sql`
        CREATE TABLE IF NOT EXISTS _migrations (
            name VARCHAR(255) NOT NULL PRIMARY KEY,
            run_on TIMESTAMP NOT NULL DEFAULT NOW()
        )
    `;

    const migrations = fs
        .readdirSync(MIGRATIONS_DIR)
        .filter(file => file.endsWith('.sql'))
        .sort();

    for (const migration of migrations) {
        const alreadyRun = await sql`
            SELECT 1 FROM _migrations WHERE name = ${migration}
        `;

        if (alreadyRun.length > 0) continue;

        console.log(`Running migration: ${migration}`);

        const migrationSQL = fs.readFileSync(path.join(MIGRATIONS_DIR, migration), 'utf-8');
        await sql.unsafe(migrationSQL);
        await sql`
            INSERT INTO _migrations (name) VALUES (${migration})
        `;
    }
}

initializeDatabase().catch(err => {
    console.error('Failed to initialize database:', err);
    
    process.exit(1);
});

export { sql };
