-- ============================================================
-- SEED DATA — Run this AFTER schema.sql
-- ============================================================

-- LOCATIONS
INSERT INTO locations (name, type) VALUES
  ('Main Street Bakery', 'production_retail'),
  ('Downtown Shop', 'retail');

-- PRODUCTS (53 total)
INSERT INTO products (name, category) VALUES
  -- Bars (3)
  ('Buckeye Brownie Bar', 'bars'),
  ('Lemon Cheesecake Bar', 'bars'),
  ('Millionaire''s Shortbread Bar', 'bars'),

  -- Brownies (2)
  ('Cookie Dough Brownie', 'brownies'),
  ('Salted Caramel Brownie', 'brownies'),

  -- Cake Slices (11)
  ('Biscoff CBC', 'cake_slices'),
  ('Chocolate Chip Cookie Dough CBC', 'cake_slices'),
  ('Chocolate Fudge Cake', 'cake_slices'),
  ('Chocolate Mousse Cake', 'cake_slices'),
  ('Cinnabon Cake', 'cake_slices'),
  ('Flourless Chocolate Cake', 'cake_slices'),
  ('Hostess Cake', 'cake_slices'),
  ('Oreo CBC', 'cake_slices'),
  ('Oreo Mousse Cake', 'cake_slices'),
  ('Party Animal CBC', 'cake_slices'),
  ('Red Velvet Cake', 'cake_slices'),

  -- Cookies (17)
  ('Andes Mint', 'cookies'),
  ('Apple Caramel Crisp', 'cookies'),
  ('Brookie', 'cookies'),
  ('Butterfinger', 'cookies'),
  ('Chocolate Chunk', 'cookies'),
  ('Dumpster Fire', 'cookies'),
  ('Nutella Smash', 'cookies'),
  ('Oatmeal Scotchy', 'cookies'),
  ('Oreo Explosion', 'cookies'),
  ('Party Animal', 'cookies'),
  ('Peanut Butter Cup', 'cookies'),
  ('Penthouse', 'cookies'),
  ('Red Velvet', 'cookies'),
  ('Salted Caramel', 'cookies'),
  ('Slim Shady (M&M)', 'cookies'),
  ('Snickerdoodle', 'cookies'),
  ('White Chocolate Macadamia Nut', 'cookies'),

  -- Frozen Items (5)
  ('Apple Turnover', 'frozen_items'),
  ('Blueberry Scone', 'frozen_items'),
  ('Cherry Turnover', 'frozen_items'),
  ('French Macaron', 'frozen_items'),
  ('Raspberry Turnover', 'frozen_items'),

  -- Frozen Take & Bake (8)
  ('Chocolate Chunk T&B', 'frozen_take_bake'),
  ('Gluten Free Chocolate Chip T&B', 'frozen_take_bake'),
  ('Gluten Free Snickerdoodle T&B', 'frozen_take_bake'),
  ('M&M''s T&B', 'frozen_take_bake'),
  ('Peanut Butter T&B', 'frozen_take_bake'),
  ('Red Velvet T&B', 'frozen_take_bake'),
  ('Salted Caramel T&B', 'frozen_take_bake'),
  ('Snickerdoodle T&B', 'frozen_take_bake'),

  -- Mini Cakes (5)
  ('Carrot Cake Mini', 'mini_cakes'),
  ('Chocolate Mini Cake', 'mini_cakes'),
  ('Chocolate Peanut Butter Mini Cake', 'mini_cakes'),
  ('Red Velvet Mini Cake', 'mini_cakes'),
  ('Vanilla Mini Cake', 'mini_cakes'),

  -- Other (2)
  ('Cheesecake', 'other'),
  ('Cookie Cake', 'other');

-- INGREDIENTS — Costco
INSERT INTO ingredients (name, supplier, unit, reorder_level, order_qty) VALUES
  ('Flour', 'costco', 'lbs', 0, 0),
  ('Sugar', 'costco', 'lbs', 0, 0),
  ('Powdered sugar', 'costco', 'lbs', 0, 0),
  ('Oats', 'costco', 'lbs', 0, 0),
  ('Baking soda', 'costco', 'units', 0, 0),
  ('Cinnamon', 'costco', 'units', 0, 0),
  ('Graham crackers', 'costco', 'boxes', 0, 0),
  ('Animal crackers', 'costco', 'boxes', 0, 0),
  ('Biscoff cookies', 'costco', 'boxes', 0, 0),
  ('Semi sweet chocolate chips', 'costco', 'lbs', 0, 0),
  ('Corn syrup', 'costco', 'units', 0, 0),
  ('Honey', 'costco', 'units', 0, 0),
  ('Pumpkin puree', 'costco', 'cans', 0, 0),
  ('Sweetened condensed milk', 'costco', 'cans', 0, 0),
  ('PB powder', 'costco', 'lbs', 0, 0),
  ('Peanut butter', 'costco', 'jars', 0, 0),
  ('Pecans', 'costco', 'lbs', 0, 0),
  ('Macadamia nuts', 'costco', 'lbs', 0, 0),
  ('Blueberries', 'costco', 'lbs', 0, 0),
  ('Lemons', 'costco', 'units', 0, 0),
  ('Carrots', 'costco', 'lbs', 0, 0),
  ('Cream cheese', 'costco', 'lbs', 0, 0),
  ('Butter', 'costco', 'lbs', 0, 0),
  ('Eggs', 'costco', 'dozen', 0, 0),
  ('Egg whites', 'costco', 'cartons', 0, 0),
  ('Whole milk', 'costco', 'gallons', 0, 0),
  ('Skim milk', 'costco', 'gallons', 0, 0),
  ('2% milk', 'costco', 'gallons', 0, 0),
  ('Heavy cream', 'costco', 'quarts', 0, 0),
  ('Almond milk', 'costco', 'cartons', 0, 0),
  ('Oat milk', 'costco', 'cartons', 0, 0),
  ('Redi whip', 'costco', 'cans', 0, 0),
  ('Vegetable oil', 'costco', 'gallons', 0, 0),
  ('Apple cider', 'costco', 'gallons', 0, 0),
  ('Ice mountain water', 'costco', 'cases', 0, 0),
  ('Pellegrino', 'costco', 'cases', 0, 0),
  ('Lemonade', 'costco', 'cases', 0, 0),
  ('Pink salt', 'costco', 'units', 0, 0),
  ('Sea salt', 'costco', 'units', 0, 0),
  ('Press and seal', 'costco', 'rolls', 0, 0),
  ('Aluminum foil', 'costco', 'rolls', 0, 0),
  ('Garbage bags', 'costco', 'boxes', 0, 0),
  ('Lined post-it notes', 'costco', 'packs', 0, 0),
  ('Envelopes', 'costco', 'boxes', 0, 0),
  ('Milk', 'costco', 'gallons', 0, 0);

-- INGREDIENTS — Meijer
INSERT INTO ingredients (name, supplier, unit, reorder_level, order_qty) VALUES
  ('Frosted animal crackers', 'meijer', 'bags', 0, 0),
  ('Golden Oreos', 'meijer', 'packages', 0, 0),
  ('Rice Krispies', 'meijer', 'boxes', 0, 0),
  ('Pretzel twists', 'meijer', 'bags', 0, 0),
  ('Pretzel rods', 'meijer', 'bags', 0, 0),
  ('Kettle chips', 'meijer', 'bags', 0, 0),
  ('Coconut flakes', 'meijer', 'bags', 0, 0),
  ('Strawberry jello', 'meijer', 'boxes', 0, 0),
  ('Mini marshmallows', 'meijer', 'bags', 0, 0),
  ('Crushed pineapple', 'meijer', 'cans', 0, 0),
  ('Chocolate cake mix', 'meijer', 'boxes', 0, 0),
  ('Red velvet cake mix', 'meijer', 'boxes', 0, 0),
  ('Vanilla cake mix', 'meijer', 'boxes', 0, 0),
  ('White cake mix', 'meijer', 'boxes', 0, 0),
  ('Yellow cake mix', 'meijer', 'boxes', 0, 0),
  ('Strawberry cake mix', 'meijer', 'boxes', 0, 0),
  ('Lemon juice', 'meijer', 'bottles', 0, 0),
  ('Blueberries (fresh)', 'meijer', 'pints', 0, 0),
  ('Diet Dr Pepper', 'meijer', 'cases', 0, 0),
  ('Diet Coke', 'meijer', 'cases', 0, 0),
  ('Mountain Dew', 'meijer', 'cases', 0, 0),
  ('Root beer', 'meijer', 'cases', 0, 0),
  ('Cherry Coke', 'meijer', 'cases', 0, 0),
  ('Aluminum foil (Meijer)', 'meijer', 'rolls', 0, 0),
  ('Press and seal (Meijer)', 'meijer', 'rolls', 0, 0),
  ('WD-40', 'meijer', 'cans', 0, 0),
  ('Dry erase markers', 'meijer', 'packs', 0, 0);

-- INGREDIENTS — Restaurant Depot
INSERT INTO ingredients (name, supplier, unit, reorder_level, order_qty) VALUES
  ('32oz deli containers with lids', 'restaurant_depot', 'cases', 0, 0),
  ('Thank you bags', 'restaurant_depot', 'cases', 0, 0),
  ('Oreo mousse torte', 'restaurant_depot', 'units', 0, 0),
  ('Chocolate mousse torte', 'restaurant_depot', 'units', 0, 0),
  ('Macarons', 'restaurant_depot', 'cases', 0, 0),
  ('Flourless cake', 'restaurant_depot', 'units', 0, 0),
  ('Red velvet take and bake', 'restaurant_depot', 'cases', 0, 0),
  ('Chocolate fudge cake', 'restaurant_depot', 'units', 0, 0),
  ('Cinnamon take and bake', 'restaurant_depot', 'cases', 0, 0),
  ('Graham flour', 'restaurant_depot', 'lbs', 0, 0),
  ('Butterfinger pieces', 'restaurant_depot', 'lbs', 0, 0),
  ('Vanilla extract', 'restaurant_depot', 'bottles', 0, 0),
  ('Nutella', 'restaurant_depot', 'jars', 0, 0),
  ('Crisco', 'restaurant_depot', 'cans', 0, 0),
  ('Cocoa powder', 'restaurant_depot', 'lbs', 0, 0),
  ('Molasses', 'restaurant_depot', 'bottles', 0, 0),
  ('Biscoff spread', 'restaurant_depot', 'jars', 0, 0),
  ('Ghirardelli caramel squeeze bottles', 'restaurant_depot', 'units', 0, 0),
  ('Ghirardelli chocolate squeeze bottles', 'restaurant_depot', 'units', 0, 0),
  ('Butter (RD)', 'restaurant_depot', 'lbs', 0, 0),
  ('Lemons (RD)', 'restaurant_depot', 'cases', 0, 0),
  ('Pam / baking spray', 'restaurant_depot', 'cans', 0, 0),
  ('Large gloves (green box)', 'restaurant_depot', 'boxes', 0, 0),
  ('Sea salt shaker', 'restaurant_depot', 'units', 0, 0),
  ('5-cutter pastry wheel', 'restaurant_depot', 'units', 0, 0),
  ('Drink thermometers', 'restaurant_depot', 'units', 0, 0);

-- INGREDIENTS — Gordon's / Webstaurant
INSERT INTO ingredients (name, supplier, unit, reorder_level, order_qty) VALUES
  ('Butterscotch chips', 'gordons_webstaurant', 'lbs', 0, 0),
  ('Vanilla Monin syrup', 'gordons_webstaurant', 'bottles', 0, 0),
  ('Strawberry Monin syrup', 'gordons_webstaurant', 'bottles', 0, 0);

-- INGREDIENTS — Other
INSERT INTO ingredients (name, supplier, unit, reorder_level, order_qty) VALUES
  ('Chocolate wafers', 'other', 'lbs', 0, 0),
  ('White chocolate wafers', 'other', 'lbs', 0, 0),
  ('Chocolate chips (milk chocolate)', 'other', 'lbs', 0, 0),
  ('White chocolate chips', 'other', 'lbs', 0, 0),
  ('Andes pieces', 'other', 'lbs', 0, 0);
