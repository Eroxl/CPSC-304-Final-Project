// import express from 'express';

// import { getFoodTruckByLicensePlate, insertFoodTruck } from './db/queries/foodTruck';

// const PORT = 4000;

// const app = express();

// app.listen(PORT, (err) => {
//   if (err) return console.error(err);

//     (async () => {
//         if (await getFoodTruckByLicensePlate('ABC123') === null) {
//             await insertFoodTruck('ABC123', 'Gourmet Burgers', 'American', 'Diesel');
//         }

//         const foodTruck = await getFoodTruckByLicensePlate('ABC123');
//         console.log('Queried Food Truck:', foodTruck);
//     })().catch(err => {
//         console.error('Error during database operations:', err);
//     });

//   console.log(`Started at http://localhost:${PORT}`)
// });

import express from 'express'
import cors from 'cors'

import { getFoodTruckByLicensePlate, insertFoodTruck } from './db/queries/foodTruck'

const PORT = 4000

const app = express()

app.use(cors())

// NEW: API route
app.get('/foodtruck', async (req, res) => {
  try {
    const foodTruck = await getFoodTruckByLicensePlate('ABC123')
    res.json(foodTruck)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.listen(PORT, (err) => {
  if (err) return console.error(err)

    ; (async () => {
      if (await getFoodTruckByLicensePlate('ABC123') === null) {
        await insertFoodTruck('ABC123', 'Gourmet Burgers', 'American', 'Diesel')
      }

      const foodTruck = await getFoodTruckByLicensePlate('ABC123')
      console.log('Queried Food Truck:', foodTruck)
    })().catch(err => {
      console.error('Error during database operations:', err)
    })

  console.log(`Started at http://localhost:${PORT}`)
})
