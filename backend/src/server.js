import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import app from './app.js'

let server = null

async function startServer() {
  try {
    await connectDB(env.mongoUri, env.mongoDbName)

    server = app.listen(env.port, () => {
      console.log(`[Server] Running on http://localhost:${env.port} (${env.nodeEnv})`)
    })

    // Prevent Node's 5s default keepAliveTimeout from racing with Vite/reverse-proxy sockets (ECONNRESET)
    server.keepAliveTimeout = 65000
    server.headersTimeout = 66000
  } catch (err) {
    console.error('[StartupError] Failed to start server:', err.message)
    process.exit(1)
  }
}

async function shutdown(signal) {
  console.log(`\n[Server] ${signal} received. Shutting down gracefully...`)
  if (server) {
    await new Promise((resolve) => server.close(resolve))
  }
  await disconnectDB()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

startServer()
