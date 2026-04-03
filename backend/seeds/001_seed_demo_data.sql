/**
 * NOTE(evan): These values we're AI generated through claude
 * SOURCE: https://claude.ai/share/682a4353-b21f-476f-8e21-7280187858bf
 */


TRUNCATE TABLE
  StockedIngredient,
  MadeFrom,
  MenuItem,
  Menu,
  Works,
  Shift,
  Driver,
  Cashier,
  CashierTrainingLevel,
  Chef,
  ChefSpecialty,
  Staff,
  Schedules,
  Event,
  ParksAt,
  Inventory,
  Ingredient,
  FoodTruck,
  Location
RESTART IDENTITY CASCADE;

INSERT INTO FoodTruck (LicensePlateNumber, TruckName, CuisineType, FuelType) VALUES
  ('TRK-1042', 'Smoky Barrel', 'American BBQ', 'Diesel'),
  ('TRK-2817', 'Seoul Street', 'Korean', 'Hybrid'),
  ('TRK-3391', 'Verdant Wheels', 'Vegan', 'Electric'),
  ('TRK-4456', 'Taco Loco', 'Mexican', 'Gasoline'),
  ('TRK-5723', 'Curry Caravan', 'Indian', 'Diesel'),
  ('TRK-6608', 'North Shore Bites', 'Thai', 'Hybrid');

INSERT INTO Location (Address, LocationName, LocationType, PricePerHour) VALUES
  ('120 Riverfront Ave, Austin, TX 78701', 'Riverfront Plaza', 'Public Square', 25.00),
  ('450 Harbor Blvd, San Diego, CA 92101', 'Harbor View Lot', 'Parking Lot', 15.50),
  ('88 Greenfield Rd, Portland, OR 97201', 'Greenfield Night Market', 'Night Market', 30.00),
  ('301 Stadium Way, Denver, CO 80204', 'Mile High Corner', 'Event Grounds', 45.00),
  ('17 Maple St, Nashville, TN 37203', 'Midtown Food Park', 'Food Truck Park', 20.75),
  ('900 Lakeside Dr, Seattle, WA 98109', 'Lakeside Commons', 'Public Park', 28.25);

INSERT INTO ParksAt (LicensePlateNumber, Address, StallNumber) VALUES
  ('TRK-1042', '120 Riverfront Ave, Austin, TX 78701', 1),
  ('TRK-1042', '900 Lakeside Dr, Seattle, WA 98109', 5),
  ('TRK-2817', '120 Riverfront Ave, Austin, TX 78701', 2),
  ('TRK-2817', '450 Harbor Blvd, San Diego, CA 92101', 3),
  ('TRK-3391', '88 Greenfield Rd, Portland, OR 97201', 1),
  ('TRK-4456', '301 Stadium Way, Denver, CO 80204', 1),
  ('TRK-5723', '17 Maple St, Nashville, TN 37203', 1),
  ('TRK-6608', '900 Lakeside Dr, Seattle, WA 98109', 2);

INSERT INTO Event (Name, Address, Date, StartTime, EndTime) VALUES
  ('Austin River Fest',    '120 Riverfront Ave, Austin, TX 78701', '2026-04-12', '10:00:00', '15:00:00'),
  ('Harbor Sunset Market', '450 Harbor Blvd, San Diego, CA 92101', '2026-04-19', '16:00:00', '21:00:00'),
  ('Portland Night Bites', '88 Greenfield Rd, Portland, OR 97201', '2026-05-03', '18:00:00', '23:00:00'),
  ('Mile High Food Rally', '301 Stadium Way, Denver, CO 80204',    '2026-05-17', '11:00:00', '17:00:00'),
  ('Midtown Munch Fest',   '17 Maple St, Nashville, TN 37203',     '2026-06-07', '12:00:00', '20:00:00'),
  ('Lakeside Late Eats',   '900 Lakeside Dr, Seattle, WA 98109',   '2026-06-21', '17:00:00', '22:00:00');

INSERT INTO Schedules (LicensePlateNumber, EventName) VALUES
  ('TRK-1042', 'Austin River Fest'),
  ('TRK-1042', 'Harbor Sunset Market'),
  ('TRK-1042', 'Portland Night Bites'),
  ('TRK-1042', 'Mile High Food Rally'),
  ('TRK-1042', 'Midtown Munch Fest'),
  ('TRK-1042', 'Lakeside Late Eats'),
  ('TRK-2817', 'Austin River Fest'),
  ('TRK-2817', 'Harbor Sunset Market'),
  ('TRK-2817', 'Portland Night Bites'),
  ('TRK-2817', 'Lakeside Late Eats'),
  ('TRK-3391', 'Portland Night Bites'),
  ('TRK-3391', 'Mile High Food Rally'),
  ('TRK-3391', 'Lakeside Late Eats'),
  ('TRK-4456', 'Austin River Fest'),
  ('TRK-4456', 'Mile High Food Rally'),
  ('TRK-4456', 'Midtown Munch Fest'),
  ('TRK-5723', 'Harbor Sunset Market'),
  ('TRK-5723', 'Midtown Munch Fest'),
  ('TRK-5723', 'Lakeside Late Eats'),
  ('TRK-6608', 'Portland Night Bites'),
  ('TRK-6608', 'Midtown Munch Fest');

INSERT INTO Staff (EmployeeNumber, Name, Phone, RoleType) VALUES
  (1,  'James Hartwell',      '(512) 304-7821', 'Chef'),
  (2,  'Maria Delgado',       '(619) 487-2930', 'Cashier'),
  (3,  'Tyler Nguyen',        '(503) 761-4452', 'Driver'),
  (4,  'Priya Patel',         '(720) 338-9104', 'Chef'),
  (5,  'Darnell Washington',  '(615) 209-5673', 'Cashier'),
  (6,  'Sofia Marchetti',     '(512) 894-1237', 'Driver'),
  (7,  'Kevin O''Brien',      '(619) 552-8846', 'Chef'),
  (8,  'Aaliyah Foster',      '(503) 673-0021', 'Cashier'),
  (9,  'Marcus Chen',         '(720) 415-7789', 'Chef'),
  (10, 'Rachel Kowalski',     '(615) 308-4412', 'Cashier'),
  (11, 'Diego Ramirez',       '(512) 740-6635', 'Driver'),
  (12, 'Nadia Okonkwo',       '(619) 231-9978', 'Chef'),
  (13, 'Ethan Caldwell',      '(503) 884-5543', 'Driver'),
  (14, 'Leila Ahmadi',        '(720) 597-3360', 'Cashier'),
  (15, 'Brandon Thibodeau',   '(615) 462-1195', 'Cashier');

INSERT INTO ChefSpecialty (Specialty, CertificationLevel) VALUES
  ('Barbecue', 'Certified BBQ Pitmaster'),
  ('Korean',   'Culinary Arts Diploma'),
  ('Vegan',    'Plant-Based Culinary Certification'),
  ('Mexican',  'Authentic Mexican Cuisine Certificate'),
  ('Indian',   'South Asian Culinary Certification'),
  ('Thai',     'Southeast Asia Cuisine Diploma');

INSERT INTO Chef (EmployeeNumber, Specialty, YearsExperience) VALUES
  (1,  'Barbecue', 10),
  (4,  'Indian',    8),
  (7,  'Korean',    6),
  (9,  'Vegan',     5),
  (12, 'Mexican',   7);

INSERT INTO CashierTrainingLevel (TrainingLevel, CanProcessRefunds) VALUES
  ('Introductory', FALSE),
  ('Basic',        FALSE),
  ('Advanced',     TRUE);

INSERT INTO Cashier (EmployeeNumber, TrainingLevel, RegisterCode) VALUES
  (2,  'Advanced',     'REG-A12'),
  (5,  'Basic',        'REG-B05'),
  (8,  'Introductory', 'REG-I08'),
  (10, 'Basic',        'REG-B10'),
  (14, 'Introductory', 'REG-I14'),
  (15, 'Advanced',     'REG-A15');

INSERT INTO Driver (EmployeeNumber, DriversLicenseNumber, LicenseType, DrivingExperienceYears) VALUES
  (3,  700001, 'Class C', 4),
  (6,  700002, 'Class C', 5),
  (11, 700003, 'Class C', 3),
  (13, 700004, 'Class C', 6);

INSERT INTO Shift (ShiftID, Date, StartTime, EndTime, Position, TruckLicensePlate) VALUES
  (1,  '2026-04-12', '10:00:00', '15:00:00', 'Chef',    'TRK-1042'),
  (2,  '2026-04-12', '10:00:00', '15:00:00', 'Cashier', 'TRK-1042'),
  (3,  '2026-04-12', '10:00:00', '15:00:00', 'Driver',  'TRK-1042'),
  (4,  '2026-04-12', '10:00:00', '15:00:00', 'Chef',    'TRK-2817'),
  (5,  '2026-04-12', '10:00:00', '15:00:00', 'Cashier', 'TRK-2817'),

  (6,  '2026-04-19', '16:00:00', '21:00:00', 'Chef',    'TRK-1042'),
  (7,  '2026-04-19', '16:00:00', '21:00:00', 'Cashier', 'TRK-1042'),
  (8,  '2026-04-19', '16:00:00', '21:00:00', 'Driver',  'TRK-1042'),
  (9,  '2026-04-19', '16:00:00', '21:00:00', 'Chef',    'TRK-5723'),
  (10, '2026-04-19', '16:00:00', '21:00:00', 'Cashier', 'TRK-5723'),

  (11, '2026-05-03', '18:00:00', '23:00:00', 'Chef',    'TRK-1042'),
  (12, '2026-05-03', '18:00:00', '23:00:00', 'Cashier', 'TRK-1042'),
  (13, '2026-05-03', '18:00:00', '23:00:00', 'Chef',    'TRK-3391'),
  (14, '2026-05-03', '18:00:00', '23:00:00', 'Cashier', 'TRK-3391'),

  (15, '2026-05-17', '11:00:00', '17:00:00', 'Chef',    'TRK-1042'),
  (16, '2026-05-17', '11:00:00', '17:00:00', 'Cashier', 'TRK-4456'),
  (17, '2026-05-17', '11:00:00', '17:00:00', 'Driver',  'TRK-4456'),

  (18, '2026-06-07', '12:00:00', '20:00:00', 'Chef',    'TRK-1042'),
  (19, '2026-06-07', '12:00:00', '20:00:00', 'Cashier', 'TRK-5723'),
  (20, '2026-06-07', '12:00:00', '20:00:00', 'Driver',  'TRK-5723'),

  (21, '2026-06-21', '17:00:00', '22:00:00', 'Chef',    'TRK-1042'),
  (22, '2026-06-21', '17:00:00', '22:00:00', 'Cashier', 'TRK-2817'),
  (23, '2026-06-21', '17:00:00', '22:00:00', 'Driver',  'TRK-1042');

INSERT INTO Works (ShiftID, EmployeeNumber) VALUES
  (1, 1),   (2, 2),   (3, 3),   (4, 7),   (5, 5),
  (6, 1),   (7, 10),  (8, 6),   (9, 4),   (10, 14),
  (11, 12), (12, 8),  (13, 9),  (14, 15),
  (15, 7),  (16, 2),  (17, 11),
  (18, 4),  (19, 10), (20, 13),
  (21, 1),  (22, 5),  (23, 3);

INSERT INTO Menu (Title, TruckLicensePlate, Description, Style, DaysActive) VALUES
  ('Smoky Barrel Classics', 'TRK-1042', 'House-smoked meats and sides', 'American BBQ', 'Fri-Sun'),
  ('Seoul Street Staples',  'TRK-2817', 'Korean comfort street food', 'Korean', 'Thu-Sun'),
  ('Verdant Favorites',     'TRK-3391', 'Plant-based bowls and wraps', 'Vegan', 'Wed-Sun'),
  ('Taco Loco Mainline',    'TRK-4456', 'Tacos, burritos, aguas frescas', 'Mexican', 'Tue-Sun'),
  ('Curry Caravan Menu',    'TRK-5723', 'Curries, rice bowls, naan wraps', 'Indian', 'Thu-Mon'),
  ('North Shore Specials',  'TRK-6608', 'Noodles and grilled skewers', 'Thai', 'Fri-Mon');

INSERT INTO MenuItem (Name, MenuTitle, SpecialtiesNeeded, PreparationTime, Price) VALUES
  ('Brisket Plate',         'Smoky Barrel Classics', 'Barbecue', 18, 17.50),
  ('Pulled Pork Slider',    'Smoky Barrel Classics', 'Barbecue', 12,  9.00),
  ('Bulgogi Rice Bowl',     'Seoul Street Staples',  'Korean',   11, 13.25),
  ('Kimchi Fries',          'Seoul Street Staples',  'Korean',    8,  8.75),
  ('Green Goddess Wrap',    'Verdant Favorites',     'Vegan',     9, 11.50),
  ('Chickpea Power Bowl',   'Verdant Favorites',     'Vegan',    10, 12.00),
  ('Al Pastor Taco',        'Taco Loco Mainline',    'Mexican',   7,  4.25),
  ('Carnitas Burrito',      'Taco Loco Mainline',    'Mexican',  13, 12.95),
  ('Butter Chicken Bowl',   'Curry Caravan Menu',    'Indian',   14, 13.75),
  ('Paneer Tikka Wrap',     'Curry Caravan Menu',    'Indian',   12, 11.95),
  ('Pad Thai Box',          'North Shore Specials',  'Thai',     13, 13.50),
  ('Satay Skewer Set',      'North Shore Specials',  'Thai',     10, 10.50);

INSERT INTO Ingredient (Name, PricePerServing, ServingSize, Calories) VALUES
  ('Beef Brisket',      3.20, 150.00, 320),
  ('Pork Shoulder',     2.70, 130.00, 290),
  ('Kimchi',            0.80,  50.00,  35),
  ('Rice Noodles',      0.95, 110.00, 210),
  ('Tofu',              1.10, 100.00,  85),
  ('Black Beans',       0.60,  90.00, 140),
  ('Corn Tortilla',     0.30,  40.00,  80),
  ('Chicken Thigh',     1.75, 120.00, 220),
  ('Paneer',            1.90, 100.00, 265),
  ('Curry Sauce',       0.90,  80.00, 120),
  ('Peanut Sauce',      0.70,  45.00, 150),
  ('Mixed Vegetables',  0.85, 100.00,  70);

INSERT INTO MadeFrom (MenuItemName, IngredientName) VALUES
  ('Brisket Plate',       'Beef Brisket'),
  ('Brisket Plate',       'Mixed Vegetables'),
  ('Pulled Pork Slider',  'Pork Shoulder'),
  ('Pulled Pork Slider',  'Corn Tortilla'),
  ('Bulgogi Rice Bowl',   'Beef Brisket'),
  ('Bulgogi Rice Bowl',   'Kimchi'),
  ('Kimchi Fries',        'Kimchi'),
  ('Green Goddess Wrap',  'Tofu'),
  ('Green Goddess Wrap',  'Mixed Vegetables'),
  ('Chickpea Power Bowl', 'Black Beans'),
  ('Chickpea Power Bowl', 'Mixed Vegetables'),
  ('Al Pastor Taco',      'Corn Tortilla'),
  ('Al Pastor Taco',      'Pork Shoulder'),
  ('Carnitas Burrito',    'Pork Shoulder'),
  ('Carnitas Burrito',    'Black Beans'),
  ('Butter Chicken Bowl', 'Chicken Thigh'),
  ('Butter Chicken Bowl', 'Curry Sauce'),
  ('Paneer Tikka Wrap',   'Paneer'),
  ('Paneer Tikka Wrap',   'Curry Sauce'),
  ('Pad Thai Box',        'Rice Noodles'),
  ('Pad Thai Box',        'Tofu'),
  ('Satay Skewer Set',    'Chicken Thigh'),
  ('Satay Skewer Set',    'Peanut Sauce');

INSERT INTO Inventory (InventoryID, StorageLocation, NextAudited, LastAudited, LastRestocked, LicensePlateNumber) VALUES
  (1, 'Rear Cooler A', '2026-04-20', '2026-04-01', '2026-04-08', 'TRK-1042'),
  (2, 'Dry Rack B',    '2026-04-22', '2026-04-02', '2026-04-10', 'TRK-2817'),
  (3, 'Cold Bin C',    '2026-04-24', '2026-04-03', '2026-04-11', 'TRK-3391'),
  (4, 'Shelf D',       '2026-04-26', '2026-04-04', '2026-04-12', 'TRK-4456'),
  (5, 'Cooler E',      '2026-04-28', '2026-04-05', '2026-04-13', 'TRK-5723'),
  (6, 'Pantry F',      '2026-04-30', '2026-04-06', '2026-04-14', 'TRK-6608');

INSERT INTO StockedIngredient (InventoryID, IngredientName, Quantity) VALUES
  (1, 'Beef Brisket', 40),
  (1, 'Pork Shoulder', 24),
  (1, 'Mixed Vegetables', 30),

  (2, 'Kimchi', 35),
  (2, 'Beef Brisket', 20),
  (2, 'Rice Noodles', 28),

  (3, 'Tofu', 45),
  (3, 'Black Beans', 50),
  (3, 'Mixed Vegetables', 33),

  (4, 'Corn Tortilla', 120),
  (4, 'Pork Shoulder', 26),
  (4, 'Black Beans', 31),

  (5, 'Chicken Thigh', 34),
  (5, 'Paneer', 22),
  (5, 'Curry Sauce', 40),

  (6, 'Rice Noodles', 38),
  (6, 'Peanut Sauce', 29),
  (6, 'Mixed Vegetables', 27);
