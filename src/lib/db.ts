import { Pool, type PoolClient } from 'pg';

export interface DocumentChunk {
	id: number;
	content: string;
	similarity: number;
}

const pool = new Pool({
	connectionString: process.env.DATABASE_URL,
	max: 10,
	idleTimeoutMillis: 30000,
	connectionTimeoutMillis: 2000,
});

function createMockVectorString(): string {
	const values = Array.from({ length: 1536 }, (_, index) => ((index % 10) + 1) / 10);

	return `[${values.join(',')}]`;
}

export async function findRelevantContent(userQueryText: string): Promise<DocumentChunk[]> {
	let client: PoolClient | undefined;

	try {
		if (!process.env.DATABASE_URL) {
			throw new Error('DATABASE_URL is not configured');
		}

		client = await pool.connect();

		const queryVector = createMockVectorString();
		const sql = `
			WITH knowledge_chunks AS (
				SELECT 1 AS id, 'React uses declarative components and state to build reusable interfaces.' AS content, array_fill(0.11, ARRAY[1536])::vector AS embedding
				UNION ALL
				SELECT 2 AS id, 'Next.js combines server rendering, routing, and streaming for modern web apps.' AS content, array_fill(0.12, ARRAY[1536])::vector AS embedding
				UNION ALL
				SELECT 3 AS id, 'PostgreSQL can support vector search workflows with pgvector and strong transactional guarantees.' AS content, array_fill(0.13, ARRAY[1536])::vector AS embedding
			)
			SELECT
				id,
				content,
				1 - (embedding <=> $1::vector) AS similarity
			FROM knowledge_chunks
			WHERE 1 - (embedding <=> $1::vector) > 0.7
			ORDER BY embedding <=> $1::vector ASC
			LIMIT 3;
		`;

		const result = await client.query<{ id: number; content: string; similarity: number }>(sql, [queryVector]);

		return result.rows.map(row => ({
			id: Number(row.id),
			content: row.content,
			similarity: Number(row.similarity),
		}));
	} catch (error) {
		console.error('findRelevantContent failed', {
			userQueryText,
			error,
		});

		return [];
	} finally {
		client?.release();
	}
}
