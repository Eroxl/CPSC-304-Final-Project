import { Router } from 'express';

import {
    getAllEvents,
    getEventByName,
    insertEvent,
    updateEventByName,
    deleteEvent,
    getTrucksScheduledForEvent,
    getAllStaff,
    isTruckScheduledForEvent,
    getStaffAssignedToTruckAtEvent,
    assignStaffToTruckAtEvent,
    unassignStaffFromTruckAtEvent,
    assignTruckToEvent,
    unassignTruckFromEvent,
    getEventsGroupedByTruck,
    getTrucksScheduledForAllEvents,
    getTrucksWithAtLeastThreeEvents,
} from '../db/queries/event';
import { getFoodTruckByLicensePlate } from '../db/queries/foodTruck';

const router = Router();

const decodeEventNameParam = (rawName: string) => {
    const trimmed = rawName.trim();

    try {
        return decodeURIComponent(trimmed);
    } catch {
        return trimmed;
    }
};

router.get('/', async (req, res) => {
    try {
        const grouped = req.query.grouped === 'true';

        if (grouped) {
            const minTruckEvents = parseInt(req.query.minTruckEvents as string) || 1;
            const minStaffEvents = parseInt(req.query.minStaffEvents as string) || 1;
            const result = await getEventsGroupedByTruck(minTruckEvents, minStaffEvents);
            res.json(result);
            return;
        }

        const events = await getAllEvents();
        res.json(events);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

router.get('/reports/trucks-at-all-events', async (_req, res) => {
    try {
        const trucks = await getTrucksScheduledForAllEvents();
        res.json(trucks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch trucks scheduled for all events' });
    }
});

router.get('/reports/trucks-with-three-plus-events', async (_req, res) => {
    try {
        const trucks = await getTrucksWithAtLeastThreeEvents();
        res.json(trucks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch trucks with at least three scheduled events' });
    }
});

router.get('/:name', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }
        res.json(event);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch event' });
    }
});

router.get('/:name/trucks', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const trucks = await getTrucksScheduledForEvent(event.name);
        res.json(trucks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch event trucks' });
    }
});

router.get('/:name/staff', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const staff = await getAllStaff();
        res.json(staff);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});

router.get('/:name/trucks/:licensePlate/staff', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const licensePlate = req.params.licensePlate.trim();
        const truckScheduled = await isTruckScheduledForEvent(event.name, licensePlate);
        if (!truckScheduled) {
            res.status(404).json({ error: 'Truck is not assigned to this event' });
            return;
        }

        const staff = await getStaffAssignedToTruckAtEvent(event.name, licensePlate);
        res.json(staff);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch truck staff' });
    }
});

router.post('/:name/trucks/:licensePlate/staff', async (req, res) => {
    const { employeeNumber } = req.body;

    if (employeeNumber == null) {
        res.status(400).json({ error: 'employeeNumber is required' });
        return;
    }

    const parsedEmployeeNumber = Number(employeeNumber);
    if (!Number.isInteger(parsedEmployeeNumber)) {
        res.status(400).json({ error: 'employeeNumber must be an integer' });
        return;
    }

    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const licensePlate = req.params.licensePlate.trim();
        const truckScheduled = await isTruckScheduledForEvent(event.name, licensePlate);
        if (!truckScheduled) {
            res.status(404).json({ error: 'Truck is not assigned to this event' });
            return;
        }

        await assignStaffToTruckAtEvent(event.name, licensePlate, parsedEmployeeNumber);
        res.status(201).json({
            eventName: event.name,
            licensePlateNumber: licensePlate,
            employeeNumber: parsedEmployeeNumber,
        });
    } catch (err: any) {
        console.error(err);
        if (err.message === 'STAFF_NOT_FOUND') {
            res.status(404).json({ error: 'Staff member not found' });
            return;
        }
        if (err.code === '23505') {
            res.status(409).json({ error: 'This staff member is already assigned to this truck at this event' });
            return;
        }
        res.status(500).json({ error: 'Failed to assign staff member to truck at event' });
    }
});

router.delete('/:name/trucks/:licensePlate/staff/:employeeNumber', async (req, res) => {
    const parsedEmployeeNumber = Number(req.params.employeeNumber);
    if (!Number.isInteger(parsedEmployeeNumber)) {
        res.status(400).json({ error: 'employeeNumber must be an integer' });
        return;
    }

    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const licensePlate = req.params.licensePlate.trim();
        const removed = await unassignStaffFromTruckAtEvent(event.name, licensePlate, parsedEmployeeNumber);
        if (!removed) {
            res.status(404).json({ error: 'Staff assignment not found for this truck at this event' });
            return;
        }

        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to remove staff member from truck at event' });
    }
});

router.post('/:name/trucks', async (req, res) => {
    const { licensePlateNumber } = req.body;

    if (!licensePlateNumber) {
        res.status(400).json({ error: 'licensePlateNumber is required' });
        return;
    }

    const normalizedPlate = String(licensePlateNumber).trim();
    if (!normalizedPlate) {
        res.status(400).json({ error: 'licensePlateNumber is required' });
        return;
    }

    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const truck = await getFoodTruckByLicensePlate(normalizedPlate);
        if (!truck) {
            res.status(404).json({ error: 'Food truck not found' });
            return;
        }

        await assignTruckToEvent(event.name, normalizedPlate);
        res.status(201).json({ eventName: event.name, licensePlateNumber: normalizedPlate });
    } catch (err: any) {
        console.error(err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'This truck is already assigned to the event' });
            return;
        }
        res.status(500).json({ error: 'Failed to assign truck to event' });
    }
});

router.delete('/:name/trucks/:licensePlate', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const event = await getEventByName(eventName);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        const licensePlate = req.params.licensePlate.trim();
        const removed = await unassignTruckFromEvent(event.name, licensePlate);
        if (!removed) {
            res.status(404).json({ error: 'Truck assignment not found for this event' });
            return;
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to remove truck from event' });
    }
});

router.post('/', async (req, res) => {
    const { name, address, date, startTime, endTime } = req.body;

    if (!name || !address || !date || !startTime || !endTime) {
        res.status(400).json({ error: 'All fields are required: name, address, date, startTime, endTime' });
        return;
    }

    try {
        await insertEvent(name, address, date, startTime, endTime);
        res.status(201).json({ name, address, date, startTime, endTime });
    } catch (err: any) {
        console.error(err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'An event with that name already exists' });
            return;
        }
        if (err.code === '23503') {
            res.status(400).json({ error: 'The specified location address does not exist' });
            return;
        }
        res.status(500).json({ error: 'Failed to create event' });
    }
});

router.put('/:name', async (req, res) => {
    const allowedFields = ['address', 'date', 'startTime', 'endTime'];
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ error: 'Request body must be an object with updatable event fields' });
        return;
    }

    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (unknownFields.length > 0) {
        res.status(400).json({ error: `Unsupported fields: ${unknownFields.join(', ')}` });
        return;
    }

    const patch: { address?: string; date?: string; startTime?: string; endTime?: string } = {};

    for (const field of allowedFields) {
        if (body[field] === undefined) continue;

        if (typeof body[field] !== 'string' || body[field].trim() === '') {
            res.status(400).json({ error: `${field} must be a non-empty string when provided` });
            return;
        }

        patch[field as keyof typeof patch] = body[field].trim();
    }

    if (Object.keys(patch).length === 0) {
        res.status(400).json({ error: 'Provide at least one field to update: address, date, startTime, endTime' });
        return;
    }

    try {
        const eventName = decodeEventNameParam(req.params.name);
        const updatedEvent = await updateEventByName(eventName, patch);
        if (!updatedEvent) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }

        res.json(updatedEvent);
    } catch (err: any) {
        console.error(err);
        if (err.code === '23503') {
            res.status(400).json({ error: 'The specified location address does not exist' });
            return;
        }
        res.status(500).json({ error: 'Failed to update event' });
    }
});

router.delete('/:name', async (req, res) => {
    try {
        const eventName = decodeEventNameParam(req.params.name);
        const deleted = await deleteEvent(eventName);
        if (!deleted) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }
        res.status(204).send();
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

export default router;
