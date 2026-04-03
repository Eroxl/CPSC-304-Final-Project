import { sql } from '../db';

type Location = {
    address: string;
    locationName: string;
    locationType: string;
    pricePerHour: string;
};

const LOCATION_COLUMNS = sql`
    address,
    locationname AS location_name,
    locationtype AS location_type,
    priceperhour AS price_per_hour
`;

const getAllLocations = async () => {
    const result = await sql`
        SELECT ${LOCATION_COLUMNS}
        FROM Location
        ORDER BY locationname
    `;
    return result as unknown as Location[];
};

const insertLocation = async (
    address: string,
    locationName: string,
    locationType: string,
    pricePerHour: number,
) => {
    return sql`
        INSERT INTO Location (address, locationname, locationtype, priceperhour)
        VALUES (${address}, ${locationName}, ${locationType}, ${pricePerHour})
    `;
};

const deleteLocation = async (address: string) => {
    const result = await sql`
        DELETE FROM Location
        WHERE address = ${address}
        RETURNING address
    `;
    return result.length > 0;
};

export {
    getAllLocations,
    insertLocation,
    deleteLocation,
};
