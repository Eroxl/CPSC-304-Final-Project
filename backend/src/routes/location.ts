import { Router } from 'express';

import {
    getAllLocations,
    insertLocation,
    deleteLocation,
} from '../db/queries/location';

const router = Router();

router.get('/', async (_req, res) => {
    try {
        const locations = await getAllLocations();
        res.json(locations);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch locations' });
    }
});

router.post('/', async (req, res) => {
    const { address, locationName, locationType, pricePerHour } = req.body;

    if (!address || !locationName || !locationType || pricePerHour == null) {
        res.status(400).json({ error: 'All fields are required: address, locationName, locationType, pricePerHour' });
        return;
    }

    try {
        await insertLocation(address, locationName, locationType, Number(pricePerHour));
        res.status(201).json({ address, locationName, locationType, pricePerHour });
    } catch (err: any) {
        console.error(err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'A location with that address or name already exists' });
            return;
        }
        res.status(500).json({ error: 'Failed to create location' });
    }
});

router.delete('/:address', async (req, res) => {
    try {
        const deleted = await deleteLocation(req.params.address);
        if (!deleted) {
            res.status(404).json({ error: 'Location not found' });
            return;
        }
        res.status(204).send();
    } catch (err: any) {
        console.error(err);
        if (err.code === '23503') {
            res.status(409).json({ error: 'Cannot delete location: it has associated events' });
            return;
        }
        res.status(500).json({ error: 'Failed to delete location' });
    }
});

export default router;
