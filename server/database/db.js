import pkg from 'pg'
import { config } from 'dotenv'

config({ path: './config/config.env' })

const { Pool } = pkg

const database = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
})

try {
  await database.query('SELECT 1')
  console.log('Base de donnée connectée')
} catch (error) {
  console.error('Erreur de connexion à la base de données:', error)
  process.exit(1)
}

export default database
