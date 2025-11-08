-- Perth Suburbs Seed Data
-- Migration 002: Top 50 priority suburbs for initial launch

-- Insert Perth metro suburbs with pricing zones
INSERT INTO locations (name, postcode, city, state, country, country_code, zone, lat, lng, population, is_priority, timezone) VALUES

-- INNER ZONE (CBD and close suburbs)
('Perth', '6000', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9505, 115.8605, 21092, true, 'Australia/Perth'),
('Northbridge', '6003', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9467, 115.8549, 5871, true, 'Australia/Perth'),
('East Perth', '6004', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9575, 115.8736, 11235, true, 'Australia/Perth'),
('West Perth', '6005', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9489, 115.8417, 9873, true, 'Australia/Perth'),
('Mount Lawley', '6050', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9326, 115.8708, 11856, true, 'Australia/Perth'),
('Subiaco', '6008', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9489, 115.8253, 9424, true, 'Australia/Perth'),
('Leederville', '6007', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9372, 115.8417, 7983, true, 'Australia/Perth'),
('Nedlands', '6009', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9789, 115.8094, 21624, true, 'Australia/Perth'),
('South Perth', '6151', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9833, 115.8667, 12119, true, 'Australia/Perth'),
('Victoria Park', '6100', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9733, 115.8983, 12662, true, 'Australia/Perth'),

-- MIDDLE ZONE (Established suburbs)
('Fremantle', '6160', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0569, 115.7439, 8940, true, 'Australia/Perth'),
('Joondalup', '6027', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.7448, 115.7661, 11069, true, 'Australia/Perth'),
('Morley', '6062', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.8886, 115.9053, 22317, true, 'Australia/Perth'),
('Scarborough', '6019', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.8944, 115.7661, 14485, true, 'Australia/Perth'),
('Cannington', '6107', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0167, 115.9333, 7199, true, 'Australia/Perth'),
('Applecross', '6153', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0167, 115.8333, 9423, true, 'Australia/Perth'),
('Como', '6152', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0000, 115.8667, 12423, true, 'Australia/Perth'),
('Canning Vale', '6155', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0667, 115.9167, 33519, true, 'Australia/Perth'),
('Booragoon', '6154', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0378, 115.8308, 7964, true, 'Australia/Perth'),
('Willetton', '6155', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0500, 115.8833, 24056, true, 'Australia/Perth'),
('Midland', '6056', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.8908, 116.0139, 7641, true, 'Australia/Perth'),
('Kalamunda', '6076', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9756, 116.0556, 10758, true, 'Australia/Perth'),
('Claremont', '6010', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9833, 115.7833, 9573, true, 'Australia/Perth'),
('Cottesloe', '6011', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -32.0000, 115.7500, 7478, true, 'Australia/Perth'),
('Innaloo', '6018', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.8933, 115.7975, 8446, true, 'Australia/Perth'),

-- OUTER ZONE (Growth areas and outer suburbs)
('Ellenbrook', '6069', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.7833, 115.9667, 43965, true, 'Australia/Perth'),
('Mandurah', '6210', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.5269, 115.7231, 83294, true, 'Australia/Perth'),
('Rockingham', '6168', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.2878, 115.7308, 14823, true, 'Australia/Perth'),
('Baldivis', '6171', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.3333, 115.8333, 33526, true, 'Australia/Perth'),
('Butler', '6036', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.6500, 115.7167, 25459, true, 'Australia/Perth'),
('Byford', '6122', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.2167, 116.0083, 12384, true, 'Australia/Perth'),
('Armadale', '6112', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.1500, 116.0167, 14869, true, 'Australia/Perth'),
('Kwinana', '6167', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.2333, 115.7667, 8268, true, 'Australia/Perth'),
('Wanneroo', '6065', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.7475, 115.8031, 12348, true, 'Australia/Perth'),
('Gosnells', '6110', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.0833, 116.0000, 23620, true, 'Australia/Perth'),
('Thornlie', '6108', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -32.0500, 115.9500, 21519, true, 'Australia/Perth'),
('Forrestfield', '6058', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.9833, 116.0167, 13023, true, 'Australia/Perth'),
('Bassendean', '6054', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.9025, 115.9481, 15008, true, 'Australia/Perth'),
('Bayswater', '6053', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.9167, 115.9167, 9523, true, 'Australia/Perth'),
('Dianella', '6059', 'Perth', 'Western Australia', 'Australia', 'AU', 'outer', -31.8833, 115.8667, 23482, true, 'Australia/Perth'),

-- Additional high-demand suburbs
('Inglewood', '6052', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9250, 115.8833, 3524, true, 'Australia/Perth'),
('Maylands', '6051', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9333, 115.8917, 10240, true, 'Australia/Perth'),
('Bedford', '6052', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9083, 115.8917, 5421, true, 'Australia/Perth'),
('Wembley', '6014', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9378, 115.8114, 12305, true, 'Australia/Perth'),
('Jolimont', '6014', 'Perth', 'Western Australia', 'Australia', 'AU', 'inner', -31.9433, 115.8169, 3891, true, 'Australia/Perth'),
('Doubleview', '6018', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9000, 115.7833, 6432, true, 'Australia/Perth'),
('Osborne Park', '6017', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9000, 115.8167, 6893, true, 'Australia/Perth'),
('Tuart Hill', '6060', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.8964, 115.8389, 5632, true, 'Australia/Perth'),
('Yokine', '6060', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9028, 115.8500, 10234, true, 'Australia/Perth'),
('Rivervale', '6103', 'Perth', 'Western Australia', 'Australia', 'AU', 'middle', -31.9619, 115.9092, 6321, true, 'Australia/Perth');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_locations_perth ON locations(city) WHERE city = 'Perth';
CREATE INDEX IF NOT EXISTS idx_locations_priority_perth ON locations(is_priority, city) WHERE city = 'Perth' AND is_priority = true;

-- Verify insert
DO $$
DECLARE
    suburb_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO suburb_count FROM locations WHERE city = 'Perth' AND is_priority = true;
    RAISE NOTICE 'Inserted % priority Perth suburbs', suburb_count;
END $$;
