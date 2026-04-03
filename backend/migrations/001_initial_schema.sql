DROP TABLE IF EXISTS StockedIngredient;
DROP TABLE IF EXISTS Inventory;
DROP TABLE IF EXISTS MadeFrom;
DROP TABLE IF EXISTS Ingredient;
DROP TABLE IF EXISTS MenuItem;
DROP TABLE IF EXISTS Menu;
DROP TABLE IF EXISTS Works;
DROP TABLE IF EXISTS Shift;
DROP TABLE IF EXISTS Driver;
DROP TABLE IF EXISTS Cashier;
DROP TABLE IF EXISTS CashierTrainingLevel;
DROP TABLE IF EXISTS Chef;
DROP TABLE IF EXISTS ChefSpecialty;
DROP TABLE IF EXISTS Staff;
DROP TABLE IF EXISTS Schedules;
DROP TABLE IF EXISTS Event;
DROP TABLE IF EXISTS ParksAt;
DROP TABLE IF EXISTS Location;
DROP TABLE IF EXISTS FoodTruck;
DROP TYPE IF EXISTS FUELTYPE;
DROP TYPE IF EXISTS STAFFROLE;

CREATE TYPE FUELTYPE as ENUM('Diesel', 'Gasoline', 'Electric', 'Hybrid');

CREATE TABLE FoodTruck(
  LicensePlateNumber VARCHAR(8) PRIMARY KEY,
  TruckName VARCHAR(100) NOT NULL UNIQUE,
  CuisineType VARCHAR(50) NOT NULL,
  FuelType FUELTYPE NOT NULL
);

CREATE TABLE Location(
  Address VARCHAR(255) PRIMARY KEY,
  LocationName VARCHAR(100) NOT NULL UNIQUE,
  LocationType VARCHAR(50) NOT NULL,
  PricePerHour DECIMAL(10, 2) NOT NULL
);

CREATE TABLE ParksAt(
  -- If a truck is removed parking assignments become meaningless so we can delete them. 
  -- If the license plate of a food truck changes that doesn't mean it no longer parks there
  -- so we just cascade the update.  
LicensePlateNumber VARCHAR(8) REFERENCES FoodTruck(LicensePlateNumber) ON DELETE CASCADE ON UPDATE CASCADE,
  --  If a location is removed parking assignments become meaningless so we can delete them.
  -- A location address would only be changed in the case of an error so we should just update
  -- it where it's referenced.
  Address VARCHAR(255) REFERENCES Location(Address) ON DELETE CASCADE ON UPDATE CASCADE,
  StallNumber INTEGER,
  
  PRIMARY KEY (LicensePlateNumber, Address)
);
CREATE TABLE Event(
  Name VARCHAR(100) PRIMARY KEY,
  -- An event must always maintain an address so we restrict locations to only be deleted if there are no
  -- events there. A location address would only be changed in the case of an error so we should just update
  -- it where it's referenced.
  Address VARCHAR(255) NOT NULL REFERENCES Location(Address) ON DELETE RESTRICT ON UPDATE CASCADE,
  Date DATE NOT NULL,
  StartTime TIME NOT NULL,
  EndTime TIME NOT NULL
);

CREATE TABLE Schedules(
  LicensePlateNumber VARCHAR(8) NOT NULL,
  EventName VARCHAR(100) NOT NULL,
  PRIMARY KEY (LicensePlateNumber, EventName),
  -- Schedule entries are meaningless without the associated food truck or event,
  -- so cascading deletes are used.
  FOREIGN KEY (LicensePlateNumber)
   REFERENCES FoodTruck(LicensePlateNumber)
   ON DELETE CASCADE ON UPDATE CASCADE,

  FOREIGN KEY (EventName)
   REFERENCES Event(Name)
   ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TYPE STAFFROLE as ENUM('Chef', 'Cashier', 'Driver');

CREATE TABLE Staff(
  EmployeeNumber INTEGER PRIMARY KEY,
  Name VARCHAR(100) NOT NULL,
  Phone VARCHAR(15) NOT NULL UNIQUE,
  RoleType STAFFROLE NOT NULL
);

CREATE TABLE ChefSpecialty(
  Specialty VARCHAR(100) PRIMARY KEY,
  CertificationLevel VARCHAR(100) NOT NULL
);



CREATE TABLE Chef(
  -- If the Staff record for a Chef is deleted or updated it's likely the user is deleting the associated
  -- subtype record as well through the IsA relationship.
  EmployeeNumber INTEGER PRIMARY KEY REFERENCES Staff(EmployeeNumber) ON DELETE CASCADE ON UPDATE CASCADE,
  -- A chef's specialties should not be able to be removed without updating chef records whose specialty is
  -- that. If it gets updated though we should just propagate that.
  Specialty VARCHAR(100) NOT NULL REFERENCES ChefSpecialty(Specialty) ON DELETE RESTRICT ON UPDATE CASCADE,
  YearsExperience INTEGER NOT NULL
);


CREATE TABLE CashierTrainingLevel(
  TrainingLevel VARCHAR(100) PRIMARY KEY,
  CanProcessRefunds BOOLEAN NOT NULL
);


CREATE TABLE Cashier(
  -- If the Staff record for a Cashier is deleted or updated it's likely the user is deleting the associated
  -- subtype record as well through the IsA relationship.
  EmployeeNumber INTEGER PRIMARY KEY REFERENCES Staff(EmployeeNumber) ON DELETE CASCADE ON UPDATE CASCADE,
  -- A training level should not be able to be deleted without updating all the Cashier records that rely on it,
  -- if it gets updated though we should just cascade that down as they would still have the same training level.
  TrainingLevel VARCHAR(100) NOT NULL REFERENCES CashierTrainingLevel(TrainingLevel) ON DELETE RESTRICT ON UPDATE CASCADE,
  RegisterCode VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE Driver(
  -- If the Staff record for a Driver is deleted or updated it's likely the user is deleting the associated subtype
  -- record as well through the IsA relationship. 
  EmployeeNumber INTEGER PRIMARY KEY REFERENCES Staff(EmployeeNumber) ON DELETE CASCADE ON UPDATE CASCADE,
  DriversLicenseNumber INTEGER NOT NULL UNIQUE,
  LicenseType VARCHAR(20) NOT NULL,
  DrivingExperienceYears INTEGER NOT NULL
);

CREATE TABLE Shift(
  ShiftID INTEGER PRIMARY KEY,
  Date DATE NOT NULL,
  StartTime TIME NOT NULL,
  EndTime TIME NOT NULL,
  Position VARCHAR(50) NOT NULL,
  -- We should not be able to delete a food truck without first manually handling the shifts. This is to ensure we
  -- don't first save the shift schedules before removing a truck. However if we just change the license plate of a truck this should keep shifts to the same truck.
  TruckLicensePlate VARCHAR(8) NOT NULL REFERENCES FoodTruck(LicensePlateNumber) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE Works(
  -- If a shift no longer exists a staff working that shift loses meaning so we cascade changes. 
  ShiftID INTEGER NOT NULL REFERENCES Shift(ShiftID) ON DELETE CASCADE ON UPDATE CASCADE,
  -- If an employee no longer exists, the staff working that shift loses meaning so we cascade changes. 
  EmployeeNumber INTEGER NOT NULL REFERENCES Staff(EmployeeNumber) ON DELETE CASCADE ON UPDATE CASCADE,

  PRIMARY KEY (ShiftID, EmployeeNumber)
);

CREATE TABLE Menu(
  Title VARCHAR(100) PRIMARY KEY,
  -- We should not be able to delete a food truck without first manually handling the menu. This is to ensure we
  -- don't unknowingly remove menu data when removing food trucks.
  TruckLicensePlate VARCHAR(8) REFERENCES FoodTruck(LicensePlateNumber) ON DELETE RESTRICT ON UPDATE CASCADE,
  Description VARCHAR(255),
  Style VARCHAR(50) NOT NULL,
  DaysActive VARCHAR(255) NOT NULL
);

CREATE TABLE MenuItem(
  Name VARCHAR(100) PRIMARY KEY,
  -- If a menu is removed the items on that menu lose meaning. If the menu name changes the items would still
  -- stay the same so we just cascade all.
  MenuTitle VARCHAR(100) REFERENCES Menu(Title) ON DELETE CASCADE ON UPDATE CASCADE,
  SpecialtiesNeeded VARCHAR(100),
  PreparationTime INTEGER NOT NULL,
  Price DECIMAL(10, 2) NOT NULL
);

CREATE TABLE Ingredient(
  Name VARCHAR(100) PRIMARY KEY,
  PricePerServing DECIMAL(10, 2) NOT NULL,
  ServingSize DECIMAL(10, 2) NOT NULL,
  Calories INTEGER NOT NULL
);

CREATE TABLE MadeFrom(
  -- If the menu item name changes its ingredients don't so that should be reflected in a cascade. If a menu
  -- item is removed it being made from something no longer has meaning so we can just cascade.
  MenuItemName VARCHAR(100) NOT NULL REFERENCES MenuItem(Name) ON DELETE CASCADE ON UPDATE CASCADE,
  -- If the ingredient an item is made from is removed, it being made from something no longer has meaning so we
  -- can just cascade.  
  IngredientName VARCHAR(100) NOT NULL REFERENCES Ingredient(Name) ON DELETE CASCADE ON UPDATE CASCADE,

  PRIMARY KEY (MenuItemName, IngredientName)
);

CREATE TABLE Inventory(
  InventoryID INTEGER PRIMARY KEY,
  StorageLocation VARCHAR(100),
  NextAudited DATE,
  LastAudited DATE,
  LastRestocked DATE,
  -- We should not be able to just remove the inventory tracking without handling it if a truck is removed
  -- (for example unloading old supplies) we wouldn't want to lose out on old inventory if we sold a truck.
  LicensePlateNumber VARCHAR(8) NOT NULL REFERENCES FoodTruck(LicensePlateNumber) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE StockedIngredient(
  -- An ingredient being stocked for an inventory that no longer exists loses meaning so we can just cascade changes
  InventoryID INTEGER NOT NULL REFERENCES Inventory(InventoryID) ON DELETE CASCADE ON UPDATE CASCADE,
  -- An ingredient being stocked for an ingredient that no longer exists loses meaning so we can just cascade changes 
  IngredientName VARCHAR(100) NOT NULL REFERENCES Ingredient(Name) ON DELETE CASCADE ON UPDATE CASCADE,
  Quantity INTEGER NOT NULL,
    
  PRIMARY KEY (InventoryID, IngredientName)
);
