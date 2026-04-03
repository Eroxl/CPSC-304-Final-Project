import { Router } from 'express';

import {
    getAllFoodTrucks,
    searchFoodTrucks,
    groupFoodTrucksBy,
    projectFoodTrucks,
    getFoodTruckByLicensePlate,
    insertFoodTruck,
    deleteFoodTruck,
    getEventsForFoodTruck,
} from '../db/queries/foodTruck';
import type { GroupByField, ProjectableFoodTruckColumn } from '../db/queries/foodTruck';
import {
    getAllStaff,
    getStaffByEmployeeNumber,
    insertStaff,
    deleteStaff,
    searchStaffByConditions,
} from '../db/queries/event';
import type { StaffSelectionCondition } from '../db/queries/event';

const generateRandomEmployeeNumber = () => Math.floor(100000 + Math.random() * 900000);

const PROJECTABLE_COLUMNS: ProjectableFoodTruckColumn[] = [
    'licensePlateNumber',
    'truckName',
    'cuisineType',
    'fuelType',
];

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

router.get('/staff', async (_req, res) => {
    try {
        const staff = await getAllStaff();
        res.json(staff);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});

router.post('/staff', async (req, res) => {
    const { employeeNumber, name, phone, roleType } = req.body;

    if (!name || !phone || !roleType) {
        res.status(400).json({ error: 'Missing required fields: name, phone, roleType' });
        return;
    }

    let resolvedEmployeeNumber: number | null = null;

    if (employeeNumber != null && employeeNumber !== '') {
        const parsedEmployeeNumber = Number(employeeNumber);
        if (!Number.isInteger(parsedEmployeeNumber)) {
            res.status(400).json({ error: 'employeeNumber must be an integer' });
            return;
        }
        resolvedEmployeeNumber = parsedEmployeeNumber;
    }

    if (roleType !== 'Chef' && roleType !== 'Cashier' && roleType !== 'Driver') {
        res.status(400).json({ error: 'roleType must be one of: Chef, Cashier, Driver' });
        return;
    }

    try {
        if (resolvedEmployeeNumber == null) {
            for (let attempts = 0; attempts < 20; attempts++) {
                const candidate = generateRandomEmployeeNumber();
                const existing = await getStaffByEmployeeNumber(candidate);
                if (!existing) {
                    resolvedEmployeeNumber = candidate;
                    break;
                }
            }
        }

        if (resolvedEmployeeNumber == null) {
            res.status(500).json({ error: 'Failed to generate a unique employee number' });
            return;
        }

        await insertStaff(resolvedEmployeeNumber, String(name), String(phone), roleType);
        res.status(201).json({
            employeeNumber: resolvedEmployeeNumber,
            name,
            phone,
            roleType,
        });
    } catch (err: any) {
        console.error(err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'A staff member with that employee number or phone already exists' });
            return;
        }
        res.status(500).json({ error: 'Failed to create staff member' });
    }
});

router.post('/staff/selection', async (req, res) => {
    const { conditions } = req.body as { conditions?: StaffSelectionCondition[] };

    if (!Array.isArray(conditions)) {
        res.status(400).json({ error: 'conditions must be an array' });
        return;
    }

    try {
        const normalizedConditions = conditions.map((condition) => ({
            field: condition.field,
            operator: condition.operator,
            value: condition.value,
            connector: condition.connector,
        }));

        const staff = await searchStaffByConditions(normalizedConditions);
        res.json(staff);
    } catch (err: any) {
        console.error(err);
        if (typeof err.message === 'string' && err.message.startsWith('Invalid staff selection')) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: 'Failed to run staff selection query' });
    }
});

router.post('/projection', async (req, res) => {
    const { columnsInOrder } = req.body as { columnsInOrder?: unknown };

    if (!Array.isArray(columnsInOrder)) {
        res.status(400).json({ error: 'columnsInOrder must be an array' });
        return;
    }

    if (columnsInOrder.length === 0) {
        res.status(400).json({ error: 'columnsInOrder must contain at least one column' });
        return;
    }

    if (!columnsInOrder.every((column) => typeof column === 'string')) {
        res.status(400).json({ error: 'columnsInOrder must only include string column names' });
        return;
    }

    const typedColumns = columnsInOrder as string[];
    const hasInvalidColumn = typedColumns.some((column) => !PROJECTABLE_COLUMNS.includes(column as ProjectableFoodTruckColumn));
    if (hasInvalidColumn) {
        res.status(400).json({
            error: `columnsInOrder contains invalid columns. Allowed: ${PROJECTABLE_COLUMNS.join(', ')}`,
        });
        return;
    }

    const uniqueColumns = new Set(typedColumns);
    if (uniqueColumns.size !== typedColumns.length) {
        res.status(400).json({ error: 'columnsInOrder must not contain duplicates' });
        return;
    }

    try {
        const rows = await projectFoodTrucks(typedColumns as ProjectableFoodTruckColumn[]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to run food truck projection query' });
    }
});

router.delete('/staff/:employeeNumber', async (req, res) => {
    const parsedEmployeeNumber = Number(req.params.employeeNumber);
    if (!Number.isInteger(parsedEmployeeNumber)) {
        res.status(400).json({ error: 'employeeNumber must be an integer' });
        return;
    }

    try {
        const deleted = await deleteStaff(parsedEmployeeNumber);
        if (!deleted) {
            res.status(404).json({ error: 'Staff member not found' });
            return;
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete staff member' });
    }
});

router.get('/:licensePlate', async (req, res) => {
    try {
        const licensePlate = req.params.licensePlate.trim();
        const foodTruck = await getFoodTruckByLicensePlate(licensePlate);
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

router.get('/:licensePlate/events', async (req, res) => {
    try {
        const licensePlate = req.params.licensePlate.trim();
        const foodTruck = await getFoodTruckByLicensePlate(licensePlate);
        if (!foodTruck) {
            res.status(404).json({ error: 'Food truck not found' });
            return;
        }

        const events = await getEventsForFoodTruck(licensePlate);
        res.json(events);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch food truck events' });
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
        const licensePlate = req.params.licensePlate.trim();
        const deleted = await deleteFoodTruck(licensePlate);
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
