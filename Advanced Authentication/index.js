import express from 'express'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'

import { connectDB } from './db/connectDb.js'

import authRoutes from './Routes/auth-route.js'

dotenv.config()

const app=express()
const PORT=process.env.PORT || 3000

app.use(express.json())
app.use(cookieParser())

app.use('/api/auth',authRoutes)

app.listen(3000,()=>{
  connectDB()
  console.log(`running on http://localhost:${PORT}`)
})