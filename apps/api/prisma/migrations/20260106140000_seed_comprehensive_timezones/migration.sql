-- Migration: Seed comprehensive timezone data (424 timezones)
-- Source: https://github.com/omsrivastava/timezones-list

-- Insert all timezones, updating label and offset if code already exists

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Midway', '(GMT-11:00) Midway', '-11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Niue', '(GMT-11:00) Alofi', '-11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Pago_Pago', '(GMT-11:00) Pago Pago, Tāfuna, Ta`ū, Taulaga', '-11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Adak', '(GMT-10:00) Adak', '-10:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Honolulu', '(GMT-10:00) Honolulu, East Honolulu, Pearl City, Hilo, Kailua', '-10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Rarotonga', '(GMT-10:00) Avarua', '-10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Tahiti', '(GMT-10:00) Faaa, Papeete, Punaauia, Pirae, Mahina', '-10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Marquesas', '(GMT-09:30) Taiohae', '-09:30', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Anchorage', '(GMT-09:00) Anchorage, Fairbanks, Eagle River, Badger, Knik-Fairview', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Juneau', '(GMT-09:00) Juneau', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Metlakatla', '(GMT-09:00) Metlakatla', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Nome', '(GMT-09:00) Nome', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Sitka', '(GMT-09:00) Sitka, Ketchikan', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Yakutat', '(GMT-09:00) Yakutat', '-09:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Gambier', '(GMT-09:00) Gambier', '-09:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Los_Angeles', '(GMT-08:00) Los Angeles, San Diego, San Jose, San Francisco, Seattle', '-08:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Tijuana', '(GMT-08:00) Tijuana, Mexicali, Ensenada, Rosarito, Tecate', '-08:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Vancouver', '(GMT-08:00) Vancouver, Surrey, Okanagan, Victoria, Burnaby', '-08:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Pitcairn', '(GMT-08:00) Adamstown', '-08:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Boise', '(GMT-07:00) Boise, Meridian, Nampa, Idaho Falls, Pocatello', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Cambridge_Bay', '(GMT-07:00) Cambridge Bay', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Chihuahua', '(GMT-07:00) Chihuahua, Ciudad Delicias, Cuauhtémoc, Parral, Nuevo Casas Grandes', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Creston', '(GMT-07:00) Creston', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Dawson', '(GMT-07:00) Dawson', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Dawson_Creek', '(GMT-07:00) Fort St. John, Dawson Creek', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Denver', '(GMT-07:00) Denver, El Paso, Albuquerque, Colorado Springs, Aurora', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Edmonton', '(GMT-07:00) Calgary, Edmonton, Fort McMurray, Red Deer, Lethbridge', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Fort_Nelson', '(GMT-07:00) Fort Nelson', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Hermosillo', '(GMT-07:00) Hermosillo, Ciudad Obregón, Nogales, San Luis Río Colorado, Navojoa', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Inuvik', '(GMT-07:00) Inuvik', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Mazatlan', '(GMT-07:00) Culiacán, Mazatlán, Tepic, Los Mochis, La Paz', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Ojinaga', '(GMT-07:00) Ciudad Juárez, Manuel Ojinaga, Ojinaga', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Phoenix', '(GMT-07:00) Phoenix, Tucson, Mesa, Chandler, Gilbert', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Whitehorse', '(GMT-07:00) Whitehorse', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Yellowknife', '(GMT-07:00) Yellowknife', '-07:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Bahia_Banderas', '(GMT-06:00) Mezcales, San Vicente, Bucerías, Valle de Banderas', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Belize', '(GMT-06:00) Belize City, San Ignacio, Orange Walk, Belmopan, Dangriga', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Chicago', '(GMT-06:00) Chicago, Houston, San Antonio, Dallas, Austin', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Costa_Rica', '(GMT-06:00) San José, Limón, San Francisco, Alajuela, Liberia', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/El_Salvador', '(GMT-06:00) San Salvador, Soyapango, Santa Ana, San Miguel, Mejicanos', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Guatemala', '(GMT-06:00) Guatemala City, Mixco, Villa Nueva, Petapa, San Juan Sacatepéquez', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Knox', '(GMT-06:00) Knox', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Tell_City', '(GMT-06:00) Tell City', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Managua', '(GMT-06:00) Managua, León, Masaya, Chinandega, Matagalpa', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Matamoros', '(GMT-06:00) Reynosa, Heroica Matamoros, Nuevo Laredo, Piedras Negras, Ciudad Acuña', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Menominee', '(GMT-06:00) Menominee, Iron Mountain, Kingsford, Ironwood, Iron River', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Merida', '(GMT-06:00) Mérida, Campeche, Ciudad del Carmen, Kanasín, Valladolid', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Mexico_City', '(GMT-06:00) Mexico City, Iztapalapa, Ecatepec de Morelos, Guadalajara, Puebla', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Monterrey', '(GMT-06:00) Monterrey, Saltillo, Guadalupe, Torreón, Victoria de Durango', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/North_Dakota/Beulah', '(GMT-06:00) Beulah', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/North_Dakota/Center', '(GMT-06:00) Center', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/North_Dakota/New_Salem', '(GMT-06:00) Mandan', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Rainy_River', '(GMT-06:00) Rainy River', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Rankin_Inlet', '(GMT-06:00) Rankin Inlet', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Regina', '(GMT-06:00) Saskatoon, Regina, Prince Albert, Moose Jaw, North Battleford', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Resolute', '(GMT-06:00) Resolute', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Swift_Current', '(GMT-06:00) Swift Current', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Tegucigalpa', '(GMT-06:00) Tegucigalpa, San Pedro Sula, Choloma, La Ceiba, El Progreso', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Winnipeg', '(GMT-06:00) Winnipeg, Brandon, Kenora, Portage la Prairie, Thompson', '-06:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Easter', '(GMT-06:00) Easter', '-06:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Galapagos', '(GMT-06:00) Puerto Ayora, Puerto Baquerizo Moreno', '-06:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Atikokan', '(GMT-05:00) Atikokan', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Bogota', '(GMT-05:00) Bogotá, Cali, Medellín, Barranquilla, Cartagena', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Cancun', '(GMT-05:00) Cancún, Chetumal, Playa del Carmen, Cozumel, Felipe Carrillo Puerto', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Cayman', '(GMT-05:00) George Town, West Bay, Bodden Town, East End, North Side', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Detroit', '(GMT-05:00) Detroit, Grand Rapids, Warren, Sterling Heights, Ann Arbor', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Eirunepe', '(GMT-05:00) Eirunepé, Benjamin Constant, Envira', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Grand_Turk', '(GMT-05:00) Cockburn Town', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Guayaquil', '(GMT-05:00) Guayaquil, Quito, Cuenca, Santo Domingo de los Colorados, Machala', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Havana', '(GMT-05:00) Havana, Santiago de Cuba, Camagüey, Holguín, Guantánamo', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Indianapolis', '(GMT-05:00) Indianapolis, Fort Wayne, South Bend, Carmel, Bloomington', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Marengo', '(GMT-05:00) Marengo', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Petersburg', '(GMT-05:00) Petersburg', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Vevay', '(GMT-05:00) Vevay', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Vincennes', '(GMT-05:00) Vincennes, Jasper, Washington, Huntingburg', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Indiana/Winamac', '(GMT-05:00) Winamac', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Iqaluit', '(GMT-05:00) Iqaluit', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Jamaica', '(GMT-05:00) Kingston, New Kingston, Spanish Town, Portmore, Montego Bay', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Kentucky/Louisville', '(GMT-05:00) Louisville, Jeffersonville, New Albany, Jeffersontown, Pleasure Ridge Park', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Kentucky/Monticello', '(GMT-05:00) Monticello', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Lima', '(GMT-05:00) Lima, Arequipa, Callao, Trujillo, Chiclayo', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Nassau', '(GMT-05:00) Nassau, Lucaya, Freeport, West End, Cooper''s Town', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/New_York', '(GMT-05:00) New York City, Brooklyn, Queens, Philadelphia, Manhattan', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Nipigon', '(GMT-05:00) Nipigon', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Panama', '(GMT-05:00) Panamá, San Miguelito, Juan Díaz, David, Arraiján', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Pangnirtung', '(GMT-05:00) Pangnirtung', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Port-au-Prince', '(GMT-05:00) Port-au-Prince, Carrefour, Delmas 73, Pétionville, Port-de-Paix', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Rio_Branco', '(GMT-05:00) Rio Branco, Cruzeiro do Sul, Sena Madureira, Tarauacá, Feijó', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Thunder_Bay', '(GMT-05:00) Thunder Bay', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Toronto', '(GMT-05:00) Toronto, Montréal, Ottawa, Mississauga, Québec', '-05:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Anguilla', '(GMT-04:00) The Valley, Blowing Point Village, Sandy Ground Village, The Quarter, Sandy Hill', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Antigua', '(GMT-04:00) Saint John''s, Piggotts, Bolands, Codrington, Parham', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Aruba', '(GMT-04:00) Oranjestad, Tanki Leendert, San Nicolas, Santa Cruz, Paradera', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Asuncion', '(GMT-04:00) Asunción, Ciudad del Este, San Lorenzo, Capiatá, Lambaré', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Barbados', '(GMT-04:00) Bridgetown, Speightstown, Oistins, Bathsheba, Holetown', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Blanc-Sablon', '(GMT-04:00) Lévis', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Boa_Vista', '(GMT-04:00) Boa Vista', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Campo_Grande', '(GMT-04:00) Campo Grande, Dourados, Corumbá, Três Lagoas, Ponta Porã', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Caracas', '(GMT-04:00) Caracas, Maracaibo, Maracay, Valencia, Barquisimeto', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Cuiaba', '(GMT-04:00) Cuiabá, Várzea Grande, Rondonópolis, Sinop, Barra do Garças', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Curacao', '(GMT-04:00) Willemstad, Sint Michiel Liber', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Dominica', '(GMT-04:00) Roseau, Portsmouth, Berekua, Saint Joseph, Wesley', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Glace_Bay', '(GMT-04:00) Sydney, Glace Bay, Sydney Mines', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Goose_Bay', '(GMT-04:00) Labrador City, Happy Valley-Goose Bay', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Grenada', '(GMT-04:00) Saint George''s, Gouyave, Grenville, Victoria, Saint David''s', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Guadeloupe', '(GMT-04:00) Les Abymes, Baie-Mahault, Le Gosier, Petit-Bourg, Sainte-Anne', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Guyana', '(GMT-04:00) Georgetown, Linden, New Amsterdam, Anna Regina, Bartica', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Halifax', '(GMT-04:00) Halifax, Dartmouth, Charlottetown, Lower Sackville, Truro', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Kralendijk', '(GMT-04:00) Kralendijk, Oranjestad, The Bottom', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/La_Paz', '(GMT-04:00) Santa Cruz de la Sierra, Cochabamba, La Paz, Sucre, Oruro', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Lower_Princes', '(GMT-04:00) Cul de Sac, Lower Prince''s Quarter, Koolbaai, Philipsburg', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Manaus', '(GMT-04:00) Manaus, Itacoatiara, Parintins, Manacapuru, Coari', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Marigot', '(GMT-04:00) Marigot', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Martinique', '(GMT-04:00) Fort-de-France, Le Lamentin, Le Robert, Sainte-Marie, Le François', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Moncton', '(GMT-04:00) Moncton, Saint John, Fredericton, Dieppe, Miramichi', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Montserrat', '(GMT-04:00) Brades, Saint Peters, Plymouth', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Porto_Velho', '(GMT-04:00) Porto Velho, Ji Paraná, Vilhena, Ariquemes, Cacoal', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Port_of_Spain', '(GMT-04:00) Chaguanas, Mon Repos, San Fernando, Port of Spain, Rio Claro', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Puerto_Rico', '(GMT-04:00) San Juan, Bayamón, Carolina, Ponce, Caguas', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Santiago', '(GMT-04:00) Santiago, Puente Alto, Antofagasta, Viña del Mar, Valparaíso', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Santo_Domingo', '(GMT-04:00) Santo Domingo, Santiago de los Caballeros, Santo Domingo Oeste, Santo Domingo Este, San Pedro de Macorís', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Barthelemy', '(GMT-04:00) Gustavia', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Kitts', '(GMT-04:00) Basseterre, Fig Tree, Market Shop, Saint Paul''s, Middle Island', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Lucia', '(GMT-04:00) Castries, Bisee, Vieux Fort, Micoud, Soufrière', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Thomas', '(GMT-04:00) Saint Croix, Charlotte Amalie, Cruz Bay', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Vincent', '(GMT-04:00) Kingstown, Kingstown Park, Georgetown, Barrouallie, Port Elizabeth', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Thule', '(GMT-04:00) Thule', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Tortola', '(GMT-04:00) Road Town', '-04:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Bermuda', '(GMT-04:00) Hamilton', '-04:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/St_Johns', '(GMT-03:30) St. John''s, Mount Pearl, Corner Brook, Conception Bay South, Bay Roberts', '-03:30', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Araguaina', '(GMT-03:00) Palmas, Araguaína, Gurupi, Miracema do Tocantins, Porto Franco', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Buenos_Aires', '(GMT-03:00) Buenos Aires, La Plata, Mar del Plata, Morón, Bahía Blanca', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Catamarca', '(GMT-03:00) San Fernando del Valle de Catamarca, Trelew, Puerto Madryn, Esquel, Rawson', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Cordoba', '(GMT-03:00) Córdoba, Rosario, Santa Fe, Resistencia, Santiago del Estero', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Jujuy', '(GMT-03:00) San Salvador de Jujuy, San Pedro de Jujuy, Libertador General San Martín, Palpalá, La Quiaca', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/La_Rioja', '(GMT-03:00) La Rioja, Chilecito, Arauco, Chamical', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Mendoza', '(GMT-03:00) Mendoza, San Rafael, San Martín', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Rio_Gallegos', '(GMT-03:00) Comodoro Rivadavia, Río Gallegos, Caleta Olivia, Pico Truncado, Puerto Deseado', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Salta', '(GMT-03:00) Salta, Neuquén, Santa Rosa, San Carlos de Bariloche, Cipolletti', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/San_Juan', '(GMT-03:00) San Juan, Chimbas, Santa Lucía, Pocito, Caucete', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/San_Luis', '(GMT-03:00) San Luis, Villa Mercedes, La Punta, Merlo, Justo Daract', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Tucuman', '(GMT-03:00) San Miguel de Tucumán, Yerba Buena, Tafí Viejo, Alderetes, Aguilares', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Argentina/Ushuaia', '(GMT-03:00) Ushuaia, Río Grande', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Bahia', '(GMT-03:00) Salvador, Feira de Santana, Vitória da Conquista, Itabuna, Camaçari', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Belem', '(GMT-03:00) Belém, Ananindeua, Macapá, Parauapebas, Marabá', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Cayenne', '(GMT-03:00) Cayenne, Matoury, Saint-Laurent-du-Maroni, Kourou, Rémire-Montjoly', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Fortaleza', '(GMT-03:00) Fortaleza, São Luís, Natal, Teresina, João Pessoa', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Godthab', '(GMT-03:00) Nuuk, Sisimiut, Ilulissat, Qaqortoq, Aasiaat', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Maceio', '(GMT-03:00) Maceió, Aracaju, Arapiraca, Nossa Senhora do Socorro, São Cristóvão', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Miquelon', '(GMT-03:00) Saint-Pierre, Miquelon', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Montevideo', '(GMT-03:00) Montevideo, Salto, Paysandú, Las Piedras, Rivera', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Paramaribo', '(GMT-03:00) Paramaribo, Lelydorp, Brokopondo, Nieuw Nickerie, Moengo', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Punta_Arenas', '(GMT-03:00) Punta Arenas, Puerto Natales', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Recife', '(GMT-03:00) Recife, Jaboatão, Jaboatão dos Guararapes, Olinda, Paulista', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Santarem', '(GMT-03:00) Santarém, Altamira, Itaituba, Oriximiná, Alenquer', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Sao_Paulo', '(GMT-03:00) São Paulo, Rio de Janeiro, Belo Horizonte, Brasília, Curitiba', '-03:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Palmer', '(GMT-03:00) Palmer', '-03:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Rothera', '(GMT-03:00) Rothera', '-03:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Stanley', '(GMT-03:00) Stanley', '-03:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Noronha', '(GMT-02:00) Itamaracá', '-02:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/South_Georgia', '(GMT-02:00) Grytviken', '-02:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Scoresbysund', '(GMT-01:00) Scoresbysund', '-01:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Azores', '(GMT-01:00) Ponta Delgada, Lagoa, Angra do Heroísmo, Rosto de Cão, Rabo de Peixe', '-01:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Cape_Verde', '(GMT-01:00) Praia, Mindelo, Santa Maria, Cova Figueira, Santa Cruz', '-01:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Abidjan', '(GMT+00:00) Abidjan, Abobo, Bouaké, Daloa, San-Pédro', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Accra', '(GMT+00:00) Accra, Kumasi, Tamale, Takoradi, Atsiaman', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Bamako', '(GMT+00:00) Bamako, Sikasso, Mopti, Koutiala, Ségou', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Banjul', '(GMT+00:00) Serekunda, Brikama, Bakau, Banjul, Farafenni', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Bissau', '(GMT+00:00) Bissau, Bafatá, Gabú, Bissorã, Bolama', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Casablanca', '(GMT+00:00) Casablanca, Rabat, Fès, Sale, Marrakesh', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Conakry', '(GMT+00:00) Camayenne, Conakry, Nzérékoré, Kindia, Kankan', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Dakar', '(GMT+00:00) Dakar, Pikine, Touba, Thiès, Thiès Nones', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/El_Aaiun', '(GMT+00:00) Laayoune, Dakhla, Laayoune Plage', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Freetown', '(GMT+00:00) Freetown, Bo, Kenema, Koidu, Makeni', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Lome', '(GMT+00:00) Lomé, Sokodé, Kara, Atakpamé, Kpalimé', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Monrovia', '(GMT+00:00) Monrovia, Gbarnga, Kakata, Bensonville, Harper', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Nouakchott', '(GMT+00:00) Nouakchott, Nouadhibou, Néma, Kaédi, Rosso', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Ouagadougou', '(GMT+00:00) Ouagadougou, Bobo-Dioulasso, Koudougou, Ouahigouya, Banfora', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Sao_Tome', '(GMT+00:00) São Tomé, Santo António', '+00:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'America/Danmarkshavn', '(GMT+00:00) Danmarkshavn', '+00:00', 'America', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Troll', '(GMT+00:00) Troll', '+00:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Canary', '(GMT+00:00) Las Palmas de Gran Canaria, Santa Cruz de Tenerife, La Laguna, Telde, Arona', '+00:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Faroe', '(GMT+00:00) Tórshavn, Klaksvík, Fuglafjørður, Tvøroyri, Miðvágur', '+00:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Madeira', '(GMT+00:00) Funchal, Câmara de Lobos, São Martinho, Caniço, Machico', '+00:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/Reykjavik', '(GMT+00:00) Reykjavík, Kópavogur, Hafnarfjörður, Akureyri, Garðabær', '+00:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Atlantic/St_Helena', '(GMT+00:00) Jamestown, Georgetown, Edinburgh of the Seven Seas', '+00:00', 'Atlantic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Dublin', '(GMT+00:00) Dublin, Cork, Luimneach, Gaillimh, Tallaght', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Guernsey', '(GMT+00:00) Saint Peter Port, St Martin, Saint Sampson, St Anne, Saint Saviour', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Isle_of_Man', '(GMT+00:00) Douglas, Ramsey, Peel, Port Erin, Castletown', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Jersey', '(GMT+00:00) Saint Helier, Le Hocq', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Lisbon', '(GMT+00:00) Lisbon, Porto, Amadora, Braga, Setúbal', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/London', '(GMT+00:00) London, Birmingham, Liverpool, Sheffield, Bristol', '+00:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Algiers', '(GMT+01:00) Algiers, Boumerdas, Oran, Tébessa, Constantine', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Bangui', '(GMT+01:00) Bangui, Bimbo, Mbaïki, Berbérati, Kaga Bandoro', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Brazzaville', '(GMT+01:00) Brazzaville, Pointe-Noire, Dolisie, Kayes, Owando', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Ceuta', '(GMT+01:00) Ceuta, Melilla', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Douala', '(GMT+01:00) Douala, Yaoundé, Garoua, Kousséri, Bamenda', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Kinshasa', '(GMT+01:00) Kinshasa, Masina, Kikwit, Mbandaka, Matadi', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Lagos', '(GMT+01:00) Lagos, Kano, Ibadan, Kaduna, Port Harcourt', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Libreville', '(GMT+01:00) Libreville, Port-Gentil, Franceville, Oyem, Moanda', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Luanda', '(GMT+01:00) Luanda, N''dalatando, Huambo, Lobito, Benguela', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Malabo', '(GMT+01:00) Bata, Malabo, Ebebiyin, Aconibe, Añisoc', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Ndjamena', '(GMT+01:00) N''Djamena, Moundou, Sarh, Abéché, Kelo', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Niamey', '(GMT+01:00) Niamey, Zinder, Maradi, Agadez, Alaghsas', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Porto-Novo', '(GMT+01:00) Cotonou, Abomey-Calavi, Djougou, Porto-Novo, Parakou', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Tunis', '(GMT+01:00) Tunis, Sfax, Sousse, Kairouan, Bizerte', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Windhoek', '(GMT+01:00) Windhoek, Rundu, Walvis Bay, Oshakati, Swakopmund', '+01:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Arctic/Longyearbyen', '(GMT+01:00) Longyearbyen, Olonkinbyen', '+01:00', 'Arctic', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Amsterdam', '(GMT+01:00) Amsterdam, Rotterdam, The Hague, Utrecht, Eindhoven', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Andorra', '(GMT+01:00) Andorra la Vella, les Escaldes, Encamp, Sant Julià de Lòria, la Massana', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Belgrade', '(GMT+01:00) Belgrade, Pristina, Niš, Novi Sad, Prizren', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Berlin', '(GMT+01:00) Berlin, Hamburg, Munich, Köln, Frankfurt am Main', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Bratislava', '(GMT+01:00) Bratislava, Košice, Prešov, Nitra, Žilina', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Brussels', '(GMT+01:00) Brussels, Antwerpen, Gent, Charleroi, Liège', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Budapest', '(GMT+01:00) Budapest, Debrecen, Miskolc, Szeged, Pécs', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Copenhagen', '(GMT+01:00) Copenhagen, Århus, Odense, Aalborg, Frederiksberg', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Gibraltar', '(GMT+01:00) Gibraltar', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Ljubljana', '(GMT+01:00) Ljubljana, Maribor, Celje, Kranj, Velenje', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Luxembourg', '(GMT+01:00) Luxembourg, Esch-sur-Alzette, Dudelange, Schifflange, Bettembourg', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Madrid', '(GMT+01:00) Madrid, Barcelona, Valencia, Sevilla, Zaragoza', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Malta', '(GMT+01:00) Birkirkara, Qormi, Mosta, Żabbar, San Pawl il-Baħar', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Monaco', '(GMT+01:00) Monaco, Monte-Carlo, La Condamine', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Oslo', '(GMT+01:00) Oslo, Bergen, Trondheim, Stavanger, Drammen', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Paris', '(GMT+01:00) Paris, Marseille, Lyon, Toulouse, Nice', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Podgorica', '(GMT+01:00) Podgorica, Nikšić, Herceg Novi, Pljevlja, Budva', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Prague', '(GMT+01:00) Prague, Brno, Ostrava, Pilsen, Olomouc', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Rome', '(GMT+01:00) Rome, Milan, Naples, Turin, Palermo', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/San_Marino', '(GMT+01:00) Serravalle, Borgo Maggiore, San Marino, Domagnano, Fiorentino', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Sarajevo', '(GMT+01:00) Sarajevo, Banja Luka, Zenica, Tuzla, Mostar', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Skopje', '(GMT+01:00) Skopje, Bitola, Kumanovo, Prilep, Tetovo', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Stockholm', '(GMT+01:00) Stockholm, Göteborg, Malmö, Uppsala, Sollentuna', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Tirane', '(GMT+01:00) Tirana, Durrës, Elbasan, Vlorë, Shkodër', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Vaduz', '(GMT+01:00) Schaan, Vaduz, Triesen, Balzers, Eschen', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Vatican', '(GMT+01:00) Vatican City', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Vienna', '(GMT+01:00) Vienna, Graz, Linz, Favoriten, Donaustadt', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Warsaw', '(GMT+01:00) Warsaw, Łódź, Kraków, Wrocław, Poznań', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Zagreb', '(GMT+01:00) Zagreb, Split, Rijeka, Osijek, Zadar', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Zurich', '(GMT+01:00) Zürich, Genève, Basel, Lausanne, Bern', '+01:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Blantyre', '(GMT+02:00) Lilongwe, Blantyre, Mzuzu, Zomba, Kasungu', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Bujumbura', '(GMT+02:00) Bujumbura, Muyinga, Gitega, Ruyigi, Ngozi', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Cairo', '(GMT+02:00) Cairo, Alexandria, Giza, Port Said, Suez', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Gaborone', '(GMT+02:00) Gaborone, Francistown, Molepolole, Selebi-Phikwe, Maun', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Harare', '(GMT+02:00) Harare, Bulawayo, Chitungwiza, Mutare, Gweru', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Johannesburg', '(GMT+02:00) Cape Town, Durban, Johannesburg, Soweto, Pretoria', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Juba', '(GMT+02:00) Juba, Winejok, Malakal, Wau, Kuacjok', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Khartoum', '(GMT+02:00) Khartoum, Omdurman, Nyala, Port Sudan, Kassala', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Kigali', '(GMT+02:00) Kigali, Butare, Gitarama, Musanze, Gisenyi', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Lubumbashi', '(GMT+02:00) Lubumbashi, Mbuji-Mayi, Kisangani, Kananga, Likasi', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Lusaka', '(GMT+02:00) Lusaka, Kitwe, Ndola, Kabwe, Chingola', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Maputo', '(GMT+02:00) Maputo, Matola, Beira, Nampula, Chimoio', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Maseru', '(GMT+02:00) Maseru, Mafeteng, Leribe, Maputsoe, Mohale''s Hoek', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Mbabane', '(GMT+02:00) Manzini, Mbabane, Big Bend, Malkerns, Nhlangano', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Tripoli', '(GMT+02:00) Tripoli, Benghazi, Mişrātah, Tarhuna, Al Khums', '+02:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Amman', '(GMT+02:00) Amman, Zarqa, Irbid, Russeifa, Wādī as Sīr', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Beirut', '(GMT+02:00) Beirut, Ra''s Bayrūt, Tripoli, Sidon, Tyre', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Damascus', '(GMT+02:00) Aleppo, Damascus, Homs, Ḩamāh, Latakia', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Famagusta', '(GMT+02:00) Famagusta, Kyrenia, Protaras, Paralímni, Lápithos', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Gaza', '(GMT+02:00) Gaza, Khān Yūnis, Jabālyā, Rafaḩ, Dayr al Balaḩ', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Hebron', '(GMT+02:00) East Jerusalem, Hebron, Nablus, Battir, Ţūlkarm', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Jerusalem', '(GMT+02:00) Jerusalem, Tel Aviv, West Jerusalem, Haifa, Ashdod', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Nicosia', '(GMT+02:00) Nicosia, Limassol, Larnaca, Stróvolos, Paphos', '+02:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Athens', '(GMT+02:00) Athens, Thessaloníki, Pátra, Piraeus, Lárisa', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Bucharest', '(GMT+02:00) Bucharest, Sector 3, Sector 6, Sector 2, Iaşi', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Chisinau', '(GMT+02:00) Chisinau, Tiraspol, Bălţi, Bender, Rîbniţa', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Helsinki', '(GMT+02:00) Helsinki, Espoo, Tampere, Vantaa, Turku', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Kaliningrad', '(GMT+02:00) Kaliningrad, Chernyakhovsk, Sovetsk, Baltiysk, Gusev', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Kyiv', '(GMT+02:00) Kyiv, Kharkiv, Donetsk, Odesa, Dnipro', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Mariehamn', '(GMT+02:00) Mariehamn', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Riga', '(GMT+02:00) Riga, Daugavpils, Liepāja, Jelgava, Jūrmala', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Sofia', '(GMT+02:00) Sofia, Plovdiv, Varna, Burgas, Ruse', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Tallinn', '(GMT+02:00) Tallinn, Tartu, Narva, Kohtla-Järve, Pärnu', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Uzhgorod', '(GMT+02:00) Uzhgorod, Mukachevo, Khust, Berehove, Tyachiv', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Vilnius', '(GMT+02:00) Vilnius, Kaunas, Klaipėda, Šiauliai, Panevėžys', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Zaporizhzhia', '(GMT+02:00) Luhansk, Sevastopol, Sievierodonetsk, Alchevsk, Lysychansk', '+02:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Addis_Ababa', '(GMT+03:00) Addis Ababa, Dire Dawa, Mek''ele, Nazrēt, Bahir Dar', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Asmara', '(GMT+03:00) Asmara, Keren, Massawa, Assab, Mendefera', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Dar_es_Salaam', '(GMT+03:00) Dar es Salaam, Mwanza, Zanzibar, Arusha, Mbeya', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Djibouti', '(GMT+03:00) Djibouti, ''Ali Sabieh, Tadjourah, Obock, Dikhil', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Kampala', '(GMT+03:00) Kampala, Gulu, Lira, Mbarara, Jinja', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Mogadishu', '(GMT+03:00) Mogadishu, Hargeysa, Berbera, Kismayo, Marka', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Africa/Nairobi', '(GMT+03:00) Nairobi, Mombasa, Nakuru, Eldoret, Kisumu', '+03:00', 'Africa', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Syowa', '(GMT+03:00) Syowa', '+03:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Aden', '(GMT+03:00) Sanaa, Al Ḩudaydah, Taiz, Aden, Mukalla', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Baghdad', '(GMT+03:00) Baghdad, Basrah, Al Mawşil al Jadīdah, Al Başrah al Qadīmah, Mosul', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Bahrain', '(GMT+03:00) Manama, Al Muharraq, Ar Rifā'', Dār Kulayb, Madīnat Ḩamad', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kuwait', '(GMT+03:00) Al Aḩmadī, Ḩawallī, As Sālimīyah, Şabāḩ as Sālim, Al Farwānīyah', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Qatar', '(GMT+03:00) Doha, Ar Rayyān, Umm Şalāl Muḩammad, Al Wakrah, Al Khawr', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Riyadh', '(GMT+03:00) Riyadh, Jeddah, Mecca, Medina, Sulţānah', '+03:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Istanbul', '(GMT+03:00) Istanbul, Ankara, İzmir, Bursa, Adana', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Kirov', '(GMT+03:00) Kirov, Kirovo-Chepetsk, Vyatskiye Polyany, Slobodskoy, Kotel''nich', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Minsk', '(GMT+03:00) Minsk, Homyel'', Mahilyow, Vitebsk, Hrodna', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Moscow', '(GMT+03:00) Moscow, Saint Petersburg, Nizhniy Novgorod, Kazan, Rostov-na-Donu', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Simferopol', '(GMT+03:00) Simferopol, Kerch, Yevpatoriya, Yalta, Feodosiya', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Volgograd', '(GMT+03:00) Volgograd, Volzhskiy, Kamyshin, Mikhaylovka, Uryupinsk', '+03:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Antananarivo', '(GMT+03:00) Antananarivo, Toamasina, Antsirabe, Fianarantsoa, Mahajanga', '+03:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Comoro', '(GMT+03:00) Moroni, Moutsamoudou, Fomboni, Domoni, Tsimbeo', '+03:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Mayotte', '(GMT+03:00) Mamoudzou, Koungou, Dzaoudzi, Dembeni, Sada', '+03:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Tehran', '(GMT+03:30) Tehran, Mashhad, Isfahan, Karaj, Tabriz', '+03:30', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Baku', '(GMT+04:00) Baku, Ganja, Sumqayıt, Lankaran, Yevlakh', '+04:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Dubai', '(GMT+04:00) Dubai, Sharjah, Abu Dhabi, Ajman City, Ras Al Khaimah City', '+04:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Muscat', '(GMT+04:00) Muscat, Seeb, Şalālah, Bawshar, Sohar', '+04:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Tbilisi', '(GMT+04:00) Tbilisi, Kutaisi, Batumi, Sokhumi, Zugdidi', '+04:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Yerevan', '(GMT+04:00) Yerevan, Gyumri, Vanadzor, Vagharshapat, Hrazdan', '+04:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Astrakhan', '(GMT+04:00) Astrakhan, Akhtubinsk, Znamensk, Kharabali, Kamyzyak', '+04:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Samara', '(GMT+04:00) Samara, Togliatti-on-the-Volga, Izhevsk, Syzran'', Novokuybyshevsk', '+04:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Saratov', '(GMT+04:00) Saratov, Balakovo, Engel''s, Balashov, Vol''sk', '+04:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Europe/Ulyanovsk', '(GMT+04:00) Ulyanovsk, Dimitrovgrad, Inza, Barysh, Novoul''yanovsk', '+04:00', 'Europe', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Mahe', '(GMT+04:00) Victoria, Anse Boileau, Bel Ombre, Beau Vallon, Cascade', '+04:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Mauritius', '(GMT+04:00) Port Louis, Beau Bassin-Rose Hill, Vacoas, Curepipe, Quatre Bornes', '+04:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Reunion', '(GMT+04:00) Saint-Denis, Saint-Paul, Saint-Pierre, Le Tampon, Saint-André', '+04:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kabul', '(GMT+04:30) Kabul, Kandahār, Mazār-e Sharīf, Herāt, Jalālābād', '+04:30', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Mawson', '(GMT+05:00) Mawson', '+05:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Aqtau', '(GMT+05:00) Shevchenko, Zhanaozen, Beyneu, Shetpe, Yeraliyev', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Aqtobe', '(GMT+05:00) Aktobe, Kandyagash, Shalqar, Khromtau, Embi', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Ashgabat', '(GMT+05:00) Ashgabat, Türkmenabat, Daşoguz, Mary, Balkanabat', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Atyrau', '(GMT+05:00) Atyrau, Qulsary, Shalkar, Balykshi, Maqat', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Dushanbe', '(GMT+05:00) Dushanbe, Khujand, Kŭlob, Bokhtar, Istaravshan', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Karachi', '(GMT+05:00) Karachi, Lahore, Faisalabad, Rawalpindi, Multan', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Oral', '(GMT+05:00) Oral, Aqsay, Zhänibek, Tasqala, Zhumysker', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Qyzylorda', '(GMT+05:00) Kyzylorda, Baikonur, Novokazalinsk, Aral, Chiili', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Samarkand', '(GMT+05:00) Samarkand, Bukhara, Nukus, Qarshi, Jizzax', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Tashkent', '(GMT+05:00) Tashkent, Namangan, Andijon, Qo''qon, Chirchiq', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Yekaterinburg', '(GMT+05:00) Yekaterinburg, Chelyabinsk, Ufa, Perm, Orenburg', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Kerguelen', '(GMT+05:00) Port-aux-Français', '+05:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Maldives', '(GMT+05:00) Male, Fuvahmulah, Hithadhoo, Kulhudhuffushi, Thinadhoo', '+05:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Colombo', '(GMT+05:30) Colombo, Dehiwala-Mount Lavinia, Moratuwa, Jaffna, Negombo', '+05:30', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kolkata', '(GMT+05:30) Mumbai, Delhi, Bengaluru, Kolkata, Chennai', '+05:30', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kathmandu', '(GMT+05:45) Kathmandu, Pokhara, Pātan, Biratnagar, Birgañj', '+05:45', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Vostok', '(GMT+06:00) Vostok', '+06:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Almaty', '(GMT+05:00) Almaty, Karagandy, Shymkent, Taraz, Nur-Sultan', '+05:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Bishkek', '(GMT+06:00) Bishkek, Osh, Jalal-Abad, Karakol, Tokmok', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Dhaka', '(GMT+06:00) Dhaka, Chattogram, Khulna, Rājshāhi, Comilla', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Omsk', '(GMT+06:00) Omsk, Tara, Kalachinsk, Znamenskoye, Tavricheskoye', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Qostanay', '(GMT+06:00) Kostanay, Rudnyy, Dzhetygara, Arkalyk, Lisakovsk', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Thimphu', '(GMT+06:00) himphu, Punākha, Tsirang, Phuntsholing, Pemagatshel', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Urumqi', '(GMT+06:00) Zhongshan, Ürümqi, Zhanjiang, Shihezi, Huocheng', '+06:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Chagos', '(GMT+06:00) British Indian Ocean Territory', '+06:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Yangon', '(GMT+06:30) Yangon, Mandalay, Nay Pyi Taw, Mawlamyine, Kyain Seikgyi Township', '+06:30', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Cocos', '(GMT+06:30) West Island', '+06:30', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Davis', '(GMT+07:00) Davis', '+07:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Bangkok', '(GMT+07:00) Bangkok, Hanoi, Haiphong, Samut Prakan, Mueang Nonthaburi', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Barnaul', '(GMT+07:00) Barnaul, Biysk, Rubtsovsk, Novoaltaysk, Gorno-Altaysk', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Hovd', '(GMT+07:00) Khovd, Ölgii, Ulaangom, Uliastay, Altai', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Ho_Chi_Minh', '(GMT+07:00) Ho Chi Minh City, Da Nang, Biên Hòa, Nha Trang, Cần Thơ', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Jakarta', '(GMT+07:00) Jakarta, Surabaya, Medan, Bandung, Bekasi', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Krasnoyarsk', '(GMT+07:00) Krasnoyarsk, Abakan, Norilsk, Achinsk, Kyzyl', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Novokuznetsk', '(GMT+07:00) Novokuznetsk, Kemerovo, Prokop''yevsk, Leninsk-Kuznetsky, Kiselëvsk', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Novosibirsk', '(GMT+07:00) Novosibirsk, Berdsk, Iskitim, Akademgorodok, Kuybyshev', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Phnom_Penh', '(GMT+07:00) Phnom Penh, Takeo, Sihanoukville, Battambang, Siem Reap', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Pontianak', '(GMT+07:00) Pontianak, Tanjung Pinang, Palangkaraya, Singkawang, Sampit', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Tomsk', '(GMT+07:00) Tomsk, Seversk, Strezhevoy, Kolpashevo, Asino', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Vientiane', '(GMT+07:00) Vientiane, Pakse, Thakhèk, Savannakhet, Luang Prabang', '+07:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Indian/Christmas', '(GMT+07:00) Flying Fish Cove', '+07:00', 'Indian', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Brunei', '(GMT+08:00) Bandar Seri Begawan, Kuala Belait, Seria, Tutong, Bangar', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Choibalsan', '(GMT+08:00) Baruun-Urt, Choibalsan', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Hong_Kong', '(GMT+08:00) Hong Kong, Kowloon, Tsuen Wan, Yuen Long Kau Hui, Tung Chung', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Irkutsk', '(GMT+08:00) Irkutsk, Ulan-Ude, Bratsk, Angarsk, Ust''-Ilimsk', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kuala_Lumpur', '(GMT+08:00) Kota Bharu, Kuala Lumpur, Klang, Kampung Baru Subang, Johor Bahru', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kuching', '(GMT+08:00) Kuching, Kota Kinabalu, Sandakan, Tawau, Miri', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Macau', '(GMT+08:00) Macau', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Makassar', '(GMT+08:00) Makassar, Denpasar, City of Balikpapan, Banjarmasin, Manado', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Manila', '(GMT+08:00) Quezon City, Manila, Caloocan City, Budta, Davao', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Shanghai', '(GMT+08:00) Shanghai, Beijing, Tianjin, Guangzhou, Shenzhen', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Singapore', '(GMT+08:00) Singapore, Woodlands', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Taipei', '(GMT+08:00) Taipei, Kaohsiung, Taichung, Tainan, Banqiao', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Ulaanbaatar', '(GMT+08:00) Ulan Bator, Erdenet, Darhan, Hovd, Mörön', '+08:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Perth', '(GMT+08:00) Perth, Rockingham, Mandurah, Bunbury, Albany', '+08:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Eucla', '(GMT+08:45) Eucla', '+08:45', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Chita', '(GMT+09:00) Chita, Krasnokamensk, Borzya, Petrovsk-Zabaykal''skiy, Aginskoye', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Dili', '(GMT+09:00) Dili, Maliana, Suai, Likisá, Aileu', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Jayapura', '(GMT+09:00) Ambon, Jayapura, Sorong, Ternate, Abepura', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Khandyga', '(GMT+09:00) Khandyga', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Pyongyang', '(GMT+09:00) Pyongyang, Hamhŭng, Namp''o, Sunch''ŏn, Hŭngnam', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Seoul', '(GMT+09:00) Seoul, Busan, Incheon, Daegu, Daejeon', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Tokyo', '(GMT+09:00) Tokyo, Yokohama, Osaka, Nagoya, Sapporo', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Yakutsk', '(GMT+09:00) Yakutsk, Blagoveshchensk, Belogorsk, Neryungri, Svobodnyy', '+09:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Palau', '(GMT+09:00) Koror, Koror Town, Kloulklubed, Ulimang, Mengellang', '+09:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Adelaide', '(GMT+09:30) Adelaide, Adelaide Hills, Mount Gambier, Morphett Vale, Gawler', '+09:30', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Broken_Hill', '(GMT+09:30) Broken Hill', '+09:30', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Darwin', '(GMT+09:30) Darwin, Alice Springs, Palmerston, Howard Springs', '+09:30', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/DumontDUrville', '(GMT+10:00) DumontDUrville', '+10:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Macquarie', '(GMT+10:00) Macquarie', '+10:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Ust-Nera', '(GMT+10:00) Ust-Nera', '+10:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Vladivostok', '(GMT+10:00) Vladivostok, Khabarovsk, Khabarovsk Vtoroy, Komsomolsk-on-Amur, Ussuriysk', '+10:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Brisbane', '(GMT+10:00) Brisbane, Gold Coast, Logan City, Townsville, Cairns', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Currie', '(GMT+10:00) Currie', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Hobart', '(GMT+10:00) Hobart, Launceston, Burnie, Devonport, Sandy Bay', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Lindeman', '(GMT+10:00) Lindeman', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Melbourne', '(GMT+10:00) Melbourne, Geelong, Bendigo, Ballarat, Melbourne City Centre', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Sydney', '(GMT+10:00) Sydney, Canberra, Newcastle, Wollongong, Maitland', '+10:00', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Chuuk', '(GMT+10:00) Weno, Colonia', '+10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Guam', '(GMT+10:00) Dededo Village, Yigo Village, Tamuning, Tamuning-Tumon-Harmon Village, Mangilao Village', '+10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Port_Moresby', '(GMT+10:00) Port Moresby, Lae, Mount Hagen, Popondetta, Madang', '+10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Saipan', '(GMT+10:00) Saipan, San Jose Village', '+10:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Australia/Lord_Howe', '(GMT+10:30) Lord Howe', '+10:30', 'Australia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/Casey', '(GMT+8:00) Casey', '+8:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Magadan', '(GMT+11:00) Magadan, Ust-Nera, Susuman, Ola', '+11:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Sakhalin', '(GMT+11:00) Yuzhno-Sakhalinsk, Korsakov, Kholmsk, Okha, Nevel''sk', '+11:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Srednekolymsk', '(GMT+11:00) Srednekolymsk', '+11:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Bougainville', '(GMT+11:00) Arawa, Buka', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Efate', '(GMT+11:00) Port-Vila, Luganville, Isangel, Sola, Lakatoro', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Guadalcanal', '(GMT+11:00) Honiara, Malango, Auki, Gizo, Buala', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Kosrae', '(GMT+11:00) Tofol', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Norfolk', '(GMT+11:00) Kingston', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Noumea', '(GMT+11:00) Nouméa, Mont-Dore, Dumbéa, Païta, Wé', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Pohnpei', '(GMT+11:00) Kolonia, Kolonia Town, Palikir - National Government Center', '+11:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Antarctica/McMurdo', '(GMT+12:00) McMurdo', '+12:00', 'Antarctica', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Anadyr', '(GMT+12:00) Anadyr, Bilibino', '+12:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Asia/Kamchatka', '(GMT+12:00) Petropavlovsk-Kamchatsky, Yelizovo, Vilyuchinsk, Klyuchi, Mil''kovo', '+12:00', 'Asia', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Auckland', '(GMT+12:00) Auckland, Wellington, Christchurch, Manukau City, North Shore', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Fiji', '(GMT+12:00) Suva, Lautoka, Nadi, Labasa, Ba', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Funafuti', '(GMT+12:00) Funafuti, Savave Village, Tanrake Village, Toga Village, Asau Village', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Kwajalein', '(GMT+12:00) Ebaye, Jabat', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Majuro', '(GMT+12:00) Majuro, Arno, Jabor, Wotje, Mili', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Nauru', '(GMT+12:00) Yaren, Baiti, Anabar, Uaboe, Ijuw', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Tarawa', '(GMT+12:00) Tarawa, Betio Village, Bikenibeu Village', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Wake', '(GMT+12:00) Wake', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Wallis', '(GMT+12:00) Mata-Utu, Leava, Alo', '+12:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Chatham', '(GMT+12:45) Waitangi', '+12:45', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Apia', '(GMT+13:00) Apia, Asau, Mulifanua, Afega, Leulumoega', '+13:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Enderbury', '(GMT+13:00) Enderbury', '+13:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Fakaofo', '(GMT+13:00) Atafu Village, Nukunonu, Fale old settlement', '+13:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Tongatapu', '(GMT+13:00) Nuku''alofa, Lapaha, Neiafu, Pangai, ''Ohonua', '+13:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES (gen_random_uuid(), 'Pacific/Kiritimati', '(GMT+14:00) Kiritimati', '+14:00', 'Pacific', NOW())
ON CONFLICT ("code") DO UPDATE SET "label" = EXCLUDED."label", "utc_offset" = EXCLUDED."utc_offset";

