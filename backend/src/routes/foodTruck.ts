import { Router } from 'express';

import {
    getAllFoodTrucks,
    searchFoodTrucks,
    groupFoodTrucksBy,
    getFoodTruckByLicensePlate,
    insertFoodTruck,
    deleteFoodTruck,
} from '../db/queries/foodTruck';
import type { GroupByField } from '../db/queries/foodTruck';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const search = req.query.search as string | undefined;
        const groupBy = req.query.groupBy as string | undefined;

        if (groupBy) {
            if (groupBy !== 'fuelType' && groupBy !== 'cuisineType') {
                res.status(400).json({ error: 'groupBy must be "fuelType" or "cuisineType"' });
                return;
            }
            const groups = await groupFoodTrucksBy(groupBy as GroupByField);
            res.json(groups);
            return;
        }

        if (search) {
            const foodTrucks = await searchFoodTrucks(search);
            res.json(foodTrucks);
            return;
        }

        const foodTrucks = await getAllFoodTrucks();
        res.json(foodTrucks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch food trucks' });
    }
});

router.get('/:licensePlate', async (req, res) => {
    try {
        const foodTruck = await getFoodTruckByLicensePlate(req.params.licensePlate);
        if (!foodTruck) {
            res.status(404).json({ error: 'Food truck not found' });
            return;
        }
        res.json(foodTruck);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch food truck' });
    }
});

router.post('/', async (req, res) => {
    const { licensePlateNumber, truckName, cuisineType, fuelType } = req.body;

    if (!licensePlateNumber || !truckName || !cuisineType || !fuelType) {
        res.status(400).json({ error: 'All fields are required: licensePlateNumber, truckName, cuisineType, fuelType' });
        return;
    }

    if (licensePlateNumber.length !== 7) {
        res.status(400).json({ error: 'License plate must be exactly 7 characters' });
        return;
    }

    try {
        await insertFoodTruck(licensePlateNumber, truckName, cuisineType, fuelType);
        res.status(201).json({ licensePlateNumber, truckName, cuisineType, fuelType });
    } catch (err: any) {
        console.error(err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'A food truck with that license plate or name already exists' });
            return;
        }
        res.status(500).json({ error: 'Failed to create food truck' });
    }
});

router.delete('/:licensePlate', async (req, res) => {
    try {
        const deleted = await deleteFoodTruck(req.params.licensePlate);
        if (!deleted) {
            res.status(404).json({ error: 'Food truck not found' });
            return;
        }
        res.status(204).send();
    } catch (err: any) {
        console.error(err);
        if (err.code === '23503') {
            res.status(409).json({ error: 'Cannot delete food truck: it has associated shifts, menus, or inventory records' });
            return;
        }
        res.status(500).json({ error: 'Failed to delete food truck' });
    }
});

export default router;
