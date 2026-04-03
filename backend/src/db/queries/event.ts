import { sql } from '../db';

import type { FoodTruck as ScheduledTruck } from './foodTruck';

type Event = {
    name: string;
    address: string;
    date: string;
    startTime: string;
    endTime: string;
};

type Staff = {
    employeeNumber: number;
    name: string;
    phone: string;
    roleType: string;
};

type StaffSelectionField = 'employeeNumber' | 'name' | 'phone' | 'roleType';
type StaffSelectionOperator =
    | 'equals'
    | 'not equals'
    | 'less than'
    | 'less than or equal to'
    | 'greater than'
    | 'greater than or equal to'
    | 'contains';
type StaffSelectionConnector = 'and' | 'or';

type StaffSelectionCondition = {
    field: StaffSelectionField;
    operator: StaffSelectionOperator;
    value: string | number;
    connector: StaffSelectionConnector;
};

type StaffRole = 'Chef' | 'Cashier' | 'Driver';

type EventScheduleWindow = {
    date: string;
    startTime: string;
    endTime: string;
};

type TruckEventStaff = {
    licensePlateNumber: string;
    truckName: string;
    eventCount: number;
    events: {
        eventName: string;
        date: string;
        startTime: string;
        endTime: string;
        staffCount: number;
        staff: Staff[];
    }[];
};

type TruckEventCount = {
    licensePlateNumber: string;
    truckName: string;
    totalEvents: number;
};

const EVENT_COLUMNS = sql`
    name,
    address,
    date,
    starttime AS start_time,
    endtime AS end_time
`;

const getAllEvents = async () => {
    const result = await sql`
        SELECT ${EVENT_COLUMNS}
        FROM Event
        ORDER BY date, starttime
    `;

    return result as unknown as Event[];
};

const getEventByName = async (name: string) => {
    const normalizedName = name.trim().replace(/\s+/g, ' ');

    const result = await sql`
        SELECT ${EVENT_COLUMNS}
        FROM Event
        WHERE LOWER(REGEXP_REPLACE(TRIM(name), '\\s+', ' ', 'g')) = LOWER(${normalizedName})
    `;

    if (result.length === 0) return null;
    return result[0] as unknown as Event;
};

const insertEvent = async (
    name: string,
    address: string,
    date: string,
    startTime: string,
    endTime: string,
) => {
    return sql`
        INSERT INTO Event (name, address, date, starttime, endtime)
        VALUES (${name}, ${address}, ${date}, ${startTime}, ${endTime})
    `;
};

type EventPatch = {
    address?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
};

const updateEventByName = async (eventName: string, patch: EventPatch) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');
    const updates: Record<string, string> = {};

    if (patch.address !== undefined) updates.address = patch.address;
    if (patch.date !== undefined) updates.date = patch.date;
    if (patch.startTime !== undefined) updates.starttime = patch.startTime;
    if (patch.endTime !== undefined) updates.endtime = patch.endTime;

    if (Object.keys(updates).length === 0) {
        return null;
    }

    const result = await sql`
        UPDATE Event
        SET ${sql(updates)}
        WHERE LOWER(REGEXP_REPLACE(TRIM(name), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
        RETURNING ${EVENT_COLUMNS}
    `;

    if (result.length === 0) return null;
    return result[0] as unknown as Event;
};

const deleteEvent = async (name: string) => {
    const normalizedName = name.trim().replace(/\s+/g, ' ');

    const result = await sql`
        DELETE FROM Event
        WHERE LOWER(REGEXP_REPLACE(TRIM(name), '\\s+', ' ', 'g')) = LOWER(${normalizedName})
        RETURNING name
    `;

    return result.length > 0;
};

const getTrucksScheduledForEvent = async (eventName: string) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');

    const result = await sql`
        SELECT
            ft.licenseplatenumber AS license_plate_number,
            ft.truckname AS truck_name,
            ft.cuisinetype AS cuisine_type,
            ft.fueltype AS fuel_type
        FROM FoodTruck ft
        JOIN Schedules s ON ft.licenseplatenumber = s.licenseplatenumber
        WHERE LOWER(REGEXP_REPLACE(TRIM(s.eventname), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
        ORDER BY ft.truckname
    `;

    return result as unknown as ScheduledTruck[];
};

const getAllStaff = async () => {
    const result = await sql`
        SELECT
            employeenumber AS employee_number,
            name,
            phone,
            roletype AS role_type
        FROM Staff
        ORDER BY name
    `;

    return result as unknown as Staff[];
};

const STAFF_SELECTION_FIELD_COLUMNS: Record<StaffSelectionField, string> = {
    employeeNumber: 'employeenumber',
    name: 'name',
    phone: 'phone',
    roleType: 'roletype',
};

const STAFF_SELECTION_OPERATOR_SQL: Record<StaffSelectionOperator, string> = {
    'equals': '=',
    'not equals': '!=',
    'less than': '<',
    'less than or equal to': '<=',
    'greater than': '>',
    'greater than or equal to': '>=',
    'contains': 'ILIKE',
};

const STAFF_SELECTION_OPERATORS = new Set<StaffSelectionOperator>(Object.keys(STAFF_SELECTION_OPERATOR_SQL) as StaffSelectionOperator[]);
const STAFF_SELECTION_CONNECTORS = new Set<StaffSelectionConnector>(['and', 'or']);

const getStaffSelectionColumn = (field: StaffSelectionField, operator: StaffSelectionOperator) => {
    const baseColumn = STAFF_SELECTION_FIELD_COLUMNS[field];
    if (field === 'employeeNumber' && operator === 'contains') {
        return `${baseColumn}::text`;
    }

    return baseColumn;
};

const searchStaffByConditions = async (conditions: StaffSelectionCondition[]) => {
    if (conditions.length === 0) {
        return getAllStaff();
    }

    const whereParts: string[] = [];
    const parameterValues: Array<string | number> = [];

    for (let index = 0; index < conditions.length; index += 1) {
        const condition = conditions[index];
        const { field, operator, value } = condition;

        if (!(field in STAFF_SELECTION_FIELD_COLUMNS)) {
            throw new Error(`Invalid staff selection field: ${field}`);
        }

        if (!STAFF_SELECTION_OPERATORS.has(operator)) {
            throw new Error(`Invalid staff selection operator: ${operator}`);
        }

        if (index > 0 && !STAFF_SELECTION_CONNECTORS.has(condition.connector)) {
            throw new Error(`Invalid staff selection connector: ${condition.connector}`);
        }

        const paramPosition = parameterValues.length + 1;
        const connectorPrefix = index === 0 ? '' : `${condition.connector.toUpperCase()} `;
        const column = getStaffSelectionColumn(field, operator);
        const sqlOperator = STAFF_SELECTION_OPERATOR_SQL[operator];
        const sqlValue = operator === 'contains' ? `%${value}%` : value;

        whereParts.push(`${connectorPrefix}${column} ${sqlOperator} $${paramPosition}`);
        parameterValues.push(sqlValue);
    }

    const staffQuery = `
        SELECT
            employeenumber AS employee_number,
            name,
            phone,
            roletype AS role_type
        FROM Staff
        WHERE ${whereParts.join(' ')}
        ORDER BY name
    `;

    const result = await sql.unsafe(staffQuery, parameterValues);
    return result as unknown as Staff[];
};

const insertStaff = async (
    employeeNumber: number,
    name: string,
    phone: string,
    roleType: StaffRole,
) => {
    return sql`
        INSERT INTO Staff (employeenumber, name, phone, roletype)
        VALUES (${employeeNumber}, ${name}, ${phone}, ${roleType})
    `;
};

const deleteStaff = async (employeeNumber: number) => {
    const result = await sql`
        DELETE FROM Staff
        WHERE employeenumber = ${employeeNumber}
        RETURNING employeenumber
    `;

    return result.length > 0;
};

const isTruckScheduledForEvent = async (eventName: string, licensePlateNumber: string) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        SELECT 1
        FROM Schedules
        WHERE LOWER(REGEXP_REPLACE(TRIM(eventname), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
          AND LOWER(TRIM(licenseplatenumber)) = LOWER(${normalizedPlate})
        LIMIT 1
    `;

    return result.length > 0;
};

const getStaffAssignedToTruckAtEvent = async (eventName: string, licensePlateNumber: string) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        SELECT
            st.employeenumber AS employee_number,
            st.name,
            st.phone,
            st.roletype AS role_type
        FROM Staff st
        JOIN Works w ON st.employeenumber = w.employeenumber
        JOIN Shift sh ON w.shiftid = sh.shiftid
        JOIN Event e ON sh.date = e.date
                    AND sh.starttime = e.starttime
                    AND sh.endtime = e.endtime
        WHERE LOWER(REGEXP_REPLACE(TRIM(e.name), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
          AND LOWER(TRIM(sh.trucklicenseplate)) = LOWER(${normalizedPlate})
        GROUP BY st.employeenumber, st.name, st.phone, st.roletype
        ORDER BY st.name
    `;

    return result as unknown as Staff[];
};

const getEventScheduleWindow = async (eventName: string): Promise<EventScheduleWindow | null> => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');

    const result = await sql`
        SELECT
            date,
            starttime AS start_time,
            endtime AS end_time
        FROM Event
        WHERE LOWER(REGEXP_REPLACE(TRIM(name), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
        LIMIT 1
    `;

    if (result.length === 0) return null;
    return result[0] as unknown as EventScheduleWindow;
};

const getStaffByEmployeeNumber = async (employeeNumber: number) => {
    const result = await sql`
        SELECT
            employeenumber AS employee_number,
            name,
            phone,
            roletype AS role_type
        FROM Staff
        WHERE employeenumber = ${employeeNumber}
        LIMIT 1
    `;

    if (result.length === 0) return null;
    return result[0] as unknown as Staff;
};

const assignStaffToTruckAtEvent = async (eventName: string, licensePlateNumber: string, employeeNumber: number) => {
    const normalizedPlate = licensePlateNumber.trim();
    const eventWindow = await getEventScheduleWindow(eventName);
    if (!eventWindow) {
        throw new Error('EVENT_NOT_FOUND');
    }

    const staffMember = await getStaffByEmployeeNumber(employeeNumber);
    if (!staffMember) {
        throw new Error('STAFF_NOT_FOUND');
    }

    let shiftId: number;

    const existingShift = await sql`
        SELECT shiftid
        FROM Shift
        WHERE LOWER(TRIM(trucklicenseplate)) = LOWER(${normalizedPlate})
          AND date = ${eventWindow.date}
          AND starttime = ${eventWindow.startTime}
          AND endtime = ${eventWindow.endTime}
          AND position = ${staffMember.roleType}
        LIMIT 1
    `;

    if (existingShift.length > 0) {
        shiftId = (existingShift[0] as unknown as { shiftId: number }).shiftId;
    } else {
        const nextShiftIdResult = await sql`
            SELECT COALESCE(MAX(shiftid), 0) + 1 AS next_shift_id
            FROM Shift
        `;
        shiftId = (nextShiftIdResult[0] as unknown as { nextShiftId: number }).nextShiftId;

        await sql`
            INSERT INTO Shift (shiftid, date, starttime, endtime, position, trucklicenseplate)
            VALUES (
                ${shiftId},
                ${eventWindow.date},
                ${eventWindow.startTime},
                ${eventWindow.endTime},
                ${staffMember.roleType},
                ${normalizedPlate}
            )
        `;
    }

    await sql`
        INSERT INTO Works (shiftid, employeenumber)
        VALUES (${shiftId}, ${employeeNumber})
    `;
};

const unassignStaffFromTruckAtEvent = async (eventName: string, licensePlateNumber: string, employeeNumber: number) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');
    const normalizedPlate = licensePlateNumber.trim();

    const result = await sql`
        DELETE FROM Works w
        USING Shift sh, Event e
        WHERE w.shiftid = sh.shiftid
          AND sh.date = e.date
          AND sh.starttime = e.starttime
          AND sh.endtime = e.endtime
          AND LOWER(REGEXP_REPLACE(TRIM(e.name), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
          AND LOWER(TRIM(sh.trucklicenseplate)) = LOWER(${normalizedPlate})
          AND w.employeenumber = ${employeeNumber}
        RETURNING w.shiftid
    `;

    return result.length > 0;
};

const assignTruckToEvent = async (eventName: string, licensePlateNumber: string) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');

    return sql`
        INSERT INTO Schedules (licenseplatenumber, eventname)
        VALUES (${licensePlateNumber}, ${normalizedEventName})
    `;
};

const unassignTruckFromEvent = async (eventName: string, licensePlateNumber: string) => {
    const normalizedEventName = eventName.trim().replace(/\s+/g, ' ');

    const result = await sql`
        DELETE FROM Schedules
        WHERE LOWER(REGEXP_REPLACE(TRIM(eventname), '\\s+', ' ', 'g')) = LOWER(${normalizedEventName})
          AND licenseplatenumber = ${licensePlateNumber}
        RETURNING eventname
    `;

    return result.length > 0;
};

const getTrucksScheduledForAllEvents = async () => {
    const result = await sql`
        SELECT
            ft.licenseplatenumber AS license_plate_number,
            ft.truckname AS truck_name,
            ft.cuisinetype AS cuisine_type,
            ft.fueltype AS fuel_type
        FROM FoodTruck ft
        WHERE NOT EXISTS (
            SELECT 1
            FROM Event e
            WHERE NOT EXISTS (
                SELECT 1
                FROM Schedules s
                WHERE LOWER(TRIM(s.licenseplatenumber)) = LOWER(TRIM(ft.licenseplatenumber))
                  AND LOWER(REGEXP_REPLACE(TRIM(s.eventname), '\\s+', ' ', 'g')) = LOWER(REGEXP_REPLACE(TRIM(e.name), '\\s+', ' ', 'g'))
            )
        )
        ORDER BY ft.truckname
    `;

    return result as unknown as ScheduledTruck[];
};

/**
 * Nested group by: trucks → their events → staff at each event
 * With HAVING filters:
 *   - minTruckEvents: only trucks scheduled at >= N events
 *   - minStaffEvents: only staff working at >= N events (across all events)
 */
const getEventsGroupedByTruck = async (
    minTruckEvents: number = 1,
    minStaffEvents: number = 1,
): Promise<TruckEventStaff[]> => {
    // Get trucks that have at least minTruckEvents events (HAVING on trucks)
    const trucks = await sql`
        SELECT
            ft.licenseplatenumber AS license_plate_number,
            ft.truckname AS truck_name,
            COUNT(s.eventname)::int AS event_count
        FROM FoodTruck ft
        JOIN Schedules s ON ft.licenseplatenumber = s.licenseplatenumber
        GROUP BY ft.licenseplatenumber, ft.truckname
        HAVING COUNT(s.eventname) >= ${minTruckEvents}
        ORDER BY event_count DESC
    `;

    const result: TruckEventStaff[] = [];

    for (const truck of trucks) {
        const t = truck as unknown as { licensePlateNumber: string; truckName: string; eventCount: number };

        // Get events for this truck
        const events = await sql`
            SELECT
                e.name AS event_name,
                e.date,
                e.starttime AS start_time,
                e.endtime AS end_time
            FROM Event e
            JOIN Schedules s ON e.name = s.eventname
            WHERE s.licenseplatenumber = ${t.licensePlateNumber}
            ORDER BY e.date, e.starttime
        `;

        const eventList = [];

        for (const event of events) {
            const ev = event as unknown as { eventName: string; date: string; startTime: string; endTime: string };

            // Get staff working shifts on this truck, filtered by HAVING >= minStaffEvents
            const staff = await sql`
                SELECT
                    st.employeenumber AS employee_number,
                    st.name,
                    st.phone,
                    st.roletype AS role_type
                FROM Staff st
                JOIN Works w ON st.employeenumber = w.employeenumber
                JOIN Shift sh ON w.shiftid = sh.shiftid
                WHERE sh.trucklicenseplate = ${t.licensePlateNumber}
                  AND sh.date = ${ev.date}
                  AND st.employeenumber IN (
                      SELECT w2.employeenumber
                      FROM Works w2
                      JOIN Shift sh2 ON w2.shiftid = sh2.shiftid
                      JOIN Schedules sc ON sh2.trucklicenseplate = sc.licenseplatenumber
                      GROUP BY w2.employeenumber
                      HAVING COUNT(DISTINCT sc.eventname) >= ${minStaffEvents}
                  )
                GROUP BY st.employeenumber, st.name, st.phone, st.roletype
            `;

            eventList.push({
                ...ev,
                staffCount: staff.length,
                staff: staff as unknown as Staff[],
            });
        }

        result.push({
            ...t,
            events: eventList,
        });
    }

    return result;
};

const getTrucksWithAtLeastThreeEvents = async (): Promise<TruckEventCount[]> => {
    const result = await sql`
        SELECT
            ft.licenseplatenumber AS license_plate_number,
            ft.truckname AS truck_name,
            COUNT(s.eventname)::int AS total_events
        FROM FoodTruck ft
        JOIN Schedules s ON ft.licenseplatenumber = s.licenseplatenumber
        GROUP BY ft.licenseplatenumber, ft.truckname
        HAVING COUNT(s.eventname) >= 3
        ORDER BY total_events DESC, ft.truckname
    `;

    return result as unknown as TruckEventCount[];
};

export {
    getAllEvents,
    getEventByName,
    insertEvent,
    updateEventByName,
    deleteEvent,
    getTrucksScheduledForEvent,
    getAllStaff,
    searchStaffByConditions,
    getStaffByEmployeeNumber,
    insertStaff,
    deleteStaff,
    isTruckScheduledForEvent,
    getStaffAssignedToTruckAtEvent,
    assignStaffToTruckAtEvent,
    unassignStaffFromTruckAtEvent,
    assignTruckToEvent,
    unassignTruckFromEvent,
    getTrucksScheduledForAllEvents,
    getEventsGroupedByTruck,
    getTrucksWithAtLeastThreeEvents,
};

export type {
    StaffSelectionField,
    StaffSelectionOperator,
    StaffSelectionConnector,
    StaffSelectionCondition,
};
