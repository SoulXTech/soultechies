import mongoose from 'mongoose'

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

const cache =
  globalThis.__soultechiesMongooseCache ||
  (globalThis.__soultechiesMongooseCache = { conn: null, promise: null })

export async function connectDB(uri, dbName) {
  if (!uri) {
    throw new Error('MONGO_URI is not configured in environment variables.')
  }

  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose.connection
    return mongoose.connection
  }

  mongoose.set('strictQuery', true)

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      })
      .then((mongooseInstance) => {
        const { host, name } = mongooseInstance.connection
        console.log(`[MongoDB] Connected to ${host}/${name}`)
        cache.conn = mongooseInstance.connection
        return cache.conn
      })
      .catch((err) => {
        cache.promise = null
        cache.conn = null
        throw err
      })
  }

  return cache.promise
}

export async function disconnectDB() {
  cache.promise = null
  cache.conn = null
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.log('[MongoDB] Connection closed')
  }
}

export function getDbStatus() {
  return READY_STATES[mongoose.connection.readyState] || 'unknown'
}
