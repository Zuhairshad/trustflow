import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    console.error('Missing DATABASE_URL environment variable');
    process.exit(1);
}

async function migrate() {
    console.log('Adding website_url column to spaces table...');

    const client = new Client({
        connectionString: databaseUrl,
    });

    try {
        await client.connect();
        await client.query('ALTER TABLE spaces ADD COLUMN IF NOT EXISTS website_url TEXT;');
        console.log('Successfully added website_url column.');
    } catch (error) {
        console.error('Error running migration:', error);
    } finally {
        await client.end();
    }
}

migrate();
