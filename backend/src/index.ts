import express from 'express'
import cors from 'cors'

import foodTruckRouter from './routes/foodTruck'

const PORT = 4000

const app = express()

app.use(cors())
app.use(express.json())

app.use('/food-trucks', foodTruckRouter)

app.listen(PORT, () => {
  console.log(`Started at http://localhost:${PORT}`)
})
