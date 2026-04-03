import express from 'express'
import cors from 'cors'

import foodTruckRouter from './routes/foodTruck'
import eventRouter from './routes/event'
import locationRouter from './routes/location'

const PORT = 4000

const app = express()

app.use(cors())
app.use(express.json())

app.use('/food-trucks', foodTruckRouter)
app.use('/events', eventRouter)
app.use('/locations', locationRouter)

app.listen(PORT, () => {
  console.log(`Started at http://localhost:${PORT}`)
})
