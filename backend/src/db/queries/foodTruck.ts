import { sql } from '../db';

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid';

export type FoodTruck = {
    licensePlateNumber: string;
    truckName: string;
    cuisineType: string;
    fuelType: FuelType;
}

type ScheduledEvent = {
    name: string;
    address: string;
    date: string;
    startTime: string;
    endTime: string;
};

const FOOD_TRUCK_COLUMNS = sql`
    licenseplatenumber AS license_plate_number,
    truckname AS truck_name,
    cuisinetype AS cuisine_type,
    fueltype AS fuel_type
`;

const insertFoodTruck = async (
    licensePlateNumber: string,
    truckName: string,
    cuisineType: string,
    fuelType: FuelType,
) => {
    return sql`
        INSERT INTO FoodTruck (licensePlateNumber, truckName, cuisineType, fuelType)
        VALUES (${licensePlateNumber}, ${truckName}, ${cuisineType}, ${fuelType})
    `;
};

const getAllFoodTrucks = async () => {
    const result = await sql`
        SELECT ${FOOD_TRUCK_COLUMNS}
        FROM FoodTruck
    `;

    return result as unknown as FoodTruck[];
};

const searchFoodTrucks = async (query: string) => {
    const pattern = `%${query}%`;
    const result = await sql`
        SELECT ${FOOD_TRUCK_COLUMNS}
        FROM FoodTruck
        WHERE truckname ILIKE ${pattern}
           OR licenseplatenumber ILIKE ${pattern}
    `;

    return result as unknown as FoodTruck[];
};

type GroupByField = 'fuelType' | 'cuisineType';

type ProjectableFoodTruckColumn = 'licensePlateNumber' | 'truckName' | 'cuisineType' | 'fuelType';

const PROJECTABLE_FOOD_TRUCK_COLUMNS: Record<ProjectableFoodTruckColumn, string> = {
    licensePlateNumber: 'licenseplatenumber AS license_plate_number',
    truckName: 'truckname AS truck_name',
    cuisineType: 'cuisinetype AS cuisine_type',
    fuelType: 'fueltype AS fuel_type',
};

type FoodTruckGroup = {
    groupValue: string;
    count: number;
    trucks: FoodTruck[];
};

const groupFoodTrucksBy = async (field: GroupByField): Promise<FoodTruckGroup[]> => {
    const column = field === 'fuelType' ? 'fueltype' : 'cuisinetype';

    const result = await sql`
        SELECT ${sql(column)} AS group_value, COUNT(*)::int AS count
        FROM FoodTruck
        GROUP BY ${sql(column)}
        ORDER BY count DESC
    `;
    const groups = result as unknown as { groupValue: string; count: number }[];

    const groupsWithTrucks: FoodTruckGroup[] = [];
    for (const group of groups) {
        const trucks = await sql`
            SELECT ${FOOD_TRUCK_COLUMNS}
            FROM FoodTruck
            WHERE ${sql(column)} = ${group.groupValue}
        `;
        groupsWithTrucks.push({
            ...group,
            trucks: trucks as unknown as FoodTruck[],
        });
    }
    return groupsWithTrucks;
};

const projectFoodTrucks = async (columnsInOrder: ProjectableFoodTruckColumn[]) => {
    const selectList = columnsInOrder
        .map((column) => PROJECTABLE_FOOD_TRUCK_COLUMNS[column])
        .join(', ');

    const result = await sql.unsafe(`
        SELECT ${selectList}
        FROM FoodTruck
    `);

    return result as unknown as Array<Partial<FoodTruck>>;
};

const getFoodTruckByLicensePlate = async (
    licensePlateNumber: string
) => {
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        SELECT ${FOOD_TRUCK_COLUMNS}
        FROM FoodTruck
        WHERE LOWER(TRIM(licenseplatenumber)) = LOWER(${normalizedPlate})
    `;

    if (result.length === 0) return null;

    return result[0] as FoodTruck;
};

const deleteFoodTruck = async (licensePlateNumber: string) => {
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        DELETE FROM FoodTruck
        WHERE LOWER(TRIM(licenseplatenumber)) = LOWER(${normalizedPlate})
        RETURNING licenseplatenumber
    `;

    return result.length > 0;
};

const getEventsForFoodTruck = async (licensePlateNumber: string) => {
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        SELECT
            e.name,
            e.address,
            e.date,
            e.starttime AS start_time,
            e.endtime AS end_time
        FROM Event e
        JOIN Schedules s ON e.name = s.eventname
        WHERE LOWER(TRIM(s.licenseplatenumber)) = LOWER(${normalizedPlate})
        ORDER BY e.date, e.starttime
    `;

    return result as unknown as ScheduledEvent[];
};

export {
    insertFoodTruck,
    getAllFoodTrucks,
    searchFoodTrucks,
    groupFoodTrucksBy,
    projectFoodTrucks,
    getFoodTruckByLicensePlate,
    deleteFoodTruck,
    getEventsForFoodTruck,
};

export type { GroupByField, ProjectableFoodTruckColumn };
