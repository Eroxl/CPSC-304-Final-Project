import express from 'express';

import { getFoodTruckByLicensePlate, insertFoodTruck } from './db/queries/foodTruck';

const PORT = 4000;

const app = express();

app.listen(PORT, (err) => {
  if (err) return console.error(err);

    (async () => {
        if (await getFoodTruckByLicensePlate('ABC123') === null) {
            await insertFoodTruck('ABC123', 'Gourmet Burgers', 'American', 'Diesel');
        }

        const foodTruck = await getFoodTruckByLicensePlate('ABC123');
        console.log('Queried Food Truck:', foodTruck);
    })().catch(err => {
        console.error('Error during database operations:', err);
    });

  console.log(`Started at http://localhost:${PORT}`)
});
