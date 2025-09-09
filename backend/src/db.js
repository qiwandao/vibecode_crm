const { Pool } = require('pg')

let pool = null

/**
 * Create database connection pool
 * @returns {Pool} PostgreSQL connection pool
 */
const createPool = () => {
  if (pool) return pool

  const config = {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20, // Maximum number of clients in the pool
    idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  }

  pool = new Pool(config)
  return pool
}

/**
 * Connect to database and test connection
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    const db = createPool()
    
    // Test connection
    const client = await db.connect()
    const result = await client.query('SELECT NOW()')
    client.release()
    
    console.log('📊 Database connected at:', result.rows[0].now)
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
    throw error
  }
}

/**
 * Execute a query with parameters
 * @param {string} text - SQL query
 * @param {Array} params - Query parameters
 * @returns {Promise<Object>} Query result
 */
const query = async (text, params = []) => {
  const start = Date.now()
  try {
    const db = createPool()
    const result = await db.query(text, params)
    const duration = Date.now() - start
    
    console.log('📝 Executed query', { text, duration, rows: result.rowCount })
    return result
  } catch (error) {
    console.error('❌ Query error:', error.message)
    throw error
  }
}

/**
 * Get a client from the pool for transactions
 * @returns {Promise<Object>} Database client
 */
const getClient = async () => {
  const db = createPool()
  return await db.connect()
}

/**
 * Close all connections in the pool
 * @returns {Promise<void>}
 */
const closePool = async () => {
  if (pool) {
    await pool.end()
    pool = null
    console.log('🔌 Database pool closed')
  }
}

module.exports = {
  connectDB,
  query,
  getClient,
  closePool
}
