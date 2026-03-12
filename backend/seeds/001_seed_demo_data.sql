/**
 * NOTE(evan): These values we're AI generated through claude
 * SOURCE: https://claude.ai/share/682a4353-b21f-476f-8e21-7280187858bf
 */

INSERT INTO FoodTruck(LicensePlateNumber, TruckName, CuisineType, FuelType) VALUES
    ('TRK-1042', 'Smoky Barrel BBQ', 'Barbecue', 'Diesel'),
    ('TRK-2817', 'Seoul on Wheels', 'Korean', 'Gasoline'),
    ('TRK-3391', 'Verdant Bites', 'Vegan', 'Electric'),
    ('TRK-4456', 'Taco Loco Express', 'Mexican', 'Hybrid'),
    ('TRK-5723', 'The Curry Caravan', 'Indian', 'Diesel');

INSERT INTO Location(Address, LocationName, LocationType, PricePerHour) VALUES
    ('120 Riverfront Ave, Austin, TX 78701', 'Riverfront Plaza', 'Public Square', 25.00),
    ('450 Harbor Blvd, San Diego, CA 92101', 'Harbor View Lot', 'Parking Lot', 15.50),
    ('88 Greenfield Rd, Portland, OR 97201', 'Greenfield Night Market', 'Night Market', 30.00),
    ('301 Stadium Way, Denver, CO 80204', 'Mile High Corner', 'Event Grounds', 45.00),
    ('17 Maple St, Nashville, TN 37203', 'Midtown Food Park', 'Food Truck Park', 20.75);

INSERT INTO ParksAt(LicensePlateNumber, Address, StallNumber) VALUES
    ('TRK-1042', '120 Riverfront Ave, Austin, TX 78701', 1),
    ('TRK-2817', '120 Riverfront Ave, Austin, TX 78701', 2),
    ('TRK-3391', '88 Greenfield Rd, Portland, OR 97201', 1),
    ('TRK-4456', '301 Stadium Way, Denver, CO 80204', 1),
    ('TRK-5723', '17 Maple St, Nashville, TN 37203', 1);

INSERT INTO Event(Name, Address, Date, StartTime, EndTime) VALUES
    ('Austin River Fest',      '120 Riverfront Ave, Austin, TX 78701',  '2026-04-12', '10:00:00', '15:00:00'),
    ('Harbor Sunset Market',   '450 Harbor Blvd, San Diego, CA 92101',  '2026-04-19', '16:00:00', '21:00:00'),
    ('Portland Night Bites',   '88 Greenfield Rd, Portland, OR 97201',  '2026-05-03', '18:00:00', '23:00:00'),
    ('Mile High Food Rally',   '301 Stadium Way, Denver, CO 80204',     '2026-05-17', '11:00:00', '17:00:00'),
    ('Midtown Munch Fest',     '17 Maple St, Nashville, TN 37203',      '2026-06-07', '12:00:00', '20:00:00');


INSERT INTO Staff(EmployeeNumber, Name, Phone, RoleType) VALUES
    (1, "James Hartwell", "(512) 304-7821", 'Chef'),
    (2, "Maria Delgado", "(619) 487-2930", 'Cashier'),
    (3, "Tyler Nguyen", "(503) 761-4452", 'Driver'),
    (4, "Priya Patel", "(720) 338-9104", 'Chef'),
    (5, "Darnell Washington", "(615) 209-5673", 'Cashier'),
    (6, "Sofia Marchetti", "(512) 894-1237", 'Driver'),
    (7, "Kevin O'Brien", "(619) 552-8846", 'Chef'),
    (8, "Aaliyah Foster", "(503) 673-0021", 'Cashier'),
    (9, "Marcus Chen", "(720) 415-7789", 'Chef'),
    (10, "Rachel Kowalski", "(615) 308-4412", 'Cashier'),
    (11, "Diego Ramirez", "(512) 740-6635", 'Driver'),
    (12, "Nadia Okonkwo", "(619) 231-9978", 'Chef'),
    (13, "Ethan Caldwell", "(503) 884-5543", 'Driver'),
    (14, "Leila Ahmadi", "(720) 597-3360", 'Cashier'),
    (15, "Brandon Thibodeau", "(615) 462-1195", 'Cashier');

INSERT INTO ChefSpecialty(Specialty, CertificationLevel) VALUES
    ('Barbecue', 'Certified BBQ Pitmaster'),
    ('Korean', 'Culinary Arts Diploma'),
    ('Vegan', 'Plant-Based Culinary Certification'),
    ('Mexican', 'Authentic Mexican Cuisine Certificate'),
    ('Indian', 'Culinary Arts Diploma');

INSERT INTO Chef(EmployeeNumber, Specialty, YearsExperience) VALUES
    (1, 'Barbecue', 10),
    (4, 'Indian', 8),
    (7, 'Korean', 6),
    (9, 'Vegan', 5),
    (12, 'Mexican', 7);

INSERT INTO CashierTrainingLevel(TrainingLevel, CanProcessRefunds) VALUES
    ('Introductory', FALSE),
    ('Basic', FALSE),
    ('Advanced', TRUE);

INSERT INTO Cashier(EmployeeNumber, TrainingLevel) VALUES
    (2, 'Advanced'),
    (5, 'Basic'),
    (8, 'Introductory'),
    (10, 'Basic'),
    (14, 'Introductory'),
    (15, 'Advanced');

INSERT INTO Driver(EmployeeNumber, DriversLicenseNumber, LicenseType, DrivingExperienceYears) VALUES
    (3, 'D1234567', 'Class C', 4),
    (6, 'D2345678', 'Class C', 5),
    (11, 'D3456789', 'Class C', 3),
    (13, 'D4567890', 'Class C', 6);
