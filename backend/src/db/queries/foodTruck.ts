import { sql } from '../db';

type FuelType = 'Diesel' | 'Gasoline' | 'Electric' | 'Hybrid';

type FoodTruck = {
    licensePlateNumber: string;
    truckName: string;
    cuisineType: string;
    fuelType: FuelType;
}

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

const getFoodTruckByLicensePlate = async (
    licensePlateNumber: string
) => {
    const result = await sql`
        SELECT licensePlateNumber, truckName, cuisineType, fuelType
        FROM FoodTruck
        WHERE licensePlateNumber = ${licensePlateNumber}
    `;

    if (result.length === 0) return null;

    return result[0] as FoodTruck;
}

export {
    insertFoodTruck,
    getFoodTruckByLicensePlate,
};
