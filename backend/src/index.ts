
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { jwt } from 'hono/jwt'
import authRoutes from './routes/auth.js'
import teamRoutes from './routes/teams.js'
import projectRoutes from './routes/projects.js'
import taskRoutes from './routes/tasks.js'
import userRoutes from './routes/users.js'

const app = new Hono()

app.use('/*', cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))

app.use('/auth/me', jwt({
  secret: process.env.JWT_SECRET || 'secret-key',
  alg: 'HS256',
  cookie: 'auth_token'
}))
app.route('/auth', authRoutes)

// Middleware for protected routes
const authMiddleware = jwt({
  secret: process.env.JWT_SECRET || 'secret-key',
  alg: 'HS256',
  cookie: 'auth_token'
})

app.use('/teams/*', authMiddleware)
app.use('/tasks/*', authMiddleware)
app.use('/projects/*', authMiddleware)
app.use('/users/*', authMiddleware)

app.route('/teams', teamRoutes)
app.route('/tasks', taskRoutes)
app.route('/projects', projectRoutes)
app.route('/users', userRoutes)

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
