-- ============================================================
-- BAKERY INVENTORY — Complete Database Schema
-- Run this in your Supabase SQL Editor (in order, top to bottom)
-- ============================================================

-- LOCATIONS
CREATE TABLE locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('production_retail', 'retail', 'production_hub')),
  address text,
  created_at timestamptz DEFAULT now()
);

-- PRODUCTS
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('bars','brownies','cake_slices','cookies','frozen_items','frozen_take_bake','mini_cakes','other')),
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- INGREDIENTS
CREATE TABLE ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  supplier text NOT NULL CHECK (supplier IN ('costco','meijer','restaurant_depot','gordons_webstaurant','other')),
  unit text NOT NULL DEFAULT 'units',
  reorder_level numeric DEFAULT 0,
  order_qty numeric DEFAULT 0,
  scheduled_delivery boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- PRODUCT INVENTORY (current stock per location)
CREATE TABLE product_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity numeric DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(location_id, product_id)
);

-- INGREDIENT INVENTORY (current stock per location)
CREATE TABLE ingredient_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id) ON DELETE CASCADE,
  ingredient_id uuid REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity numeric DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(location_id, ingredient_id)
);

-- DAILY STOCK COUNTS
CREATE TABLE stock_counts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  count_date date NOT NULL DEFAULT CURRENT_DATE,
  quantity numeric NOT NULL,
  counted_by uuid REFERENCES auth.users(id),
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(location_id, product_id, count_date)
);

-- PROFILES (one per user, extends auth.users)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  role text NOT NULL DEFAULT 'staff' CHECK (role IN ('manager', 'staff')),
  location_id uuid REFERENCES locations(id),
  created_at timestamptz DEFAULT now()
);

-- RECIPES
CREATE TABLE recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE UNIQUE,
  yield_quantity numeric DEFAULT 1,
  yield_unit text DEFAULT 'batch',
  notes text,
  created_at timestamptz DEFAULT now()
);

-- RECIPE INGREDIENTS
CREATE TABLE recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id uuid REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity numeric NOT NULL,
  unit text NOT NULL,
  UNIQUE(recipe_id, ingredient_id)
);

-- EVENTS
CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  event_date date NOT NULL,
  location text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- EVENT PRODUCTS
CREATE TABLE event_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity numeric DEFAULT 0,
  UNIQUE(event_id, product_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredient_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_counts ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_products ENABLE ROW LEVEL SECURITY;

-- Helper function: get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- READ: all authenticated users can read everything
CREATE POLICY "read_locations" ON locations FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_products" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_ingredients" ON ingredients FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_product_inventory" ON product_inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_ingredient_inventory" ON ingredient_inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_stock_counts" ON stock_counts FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_profiles" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_recipes" ON recipes FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_recipe_ingredients" ON recipe_ingredients FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_events" ON events FOR SELECT TO authenticated USING (true);
CREATE POLICY "read_event_products" ON event_products FOR SELECT TO authenticated USING (true);

-- STOCK COUNTS: any staff can insert/update
CREATE POLICY "write_stock_counts" ON stock_counts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- INVENTORY: any staff can update quantities (they do the counts)
CREATE POLICY "write_product_inventory" ON product_inventory FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "write_ingredient_inventory" ON ingredient_inventory FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- PROFILES: users manage their own, managers manage all
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "update_profiles" ON profiles FOR UPDATE TO authenticated USING (id = auth.uid() OR get_user_role() = 'manager');

-- PRODUCTS/INGREDIENTS: managers only for add/edit
CREATE POLICY "manager_write_products" ON products FOR ALL TO authenticated USING (get_user_role() = 'manager') WITH CHECK (get_user_role() = 'manager');
CREATE POLICY "manager_write_ingredients" ON ingredients FOR ALL TO authenticated USING (get_user_role() = 'manager') WITH CHECK (get_user_role() = 'manager');
CREATE POLICY "manager_write_recipes" ON recipes FOR ALL TO authenticated USING (get_user_role() = 'manager') WITH CHECK (get_user_role() = 'manager');
CREATE POLICY "manager_write_recipe_ingredients" ON recipe_ingredients FOR ALL TO authenticated USING (get_user_role() = 'manager') WITH CHECK (get_user_role() = 'manager');
CREATE POLICY "write_events" ON events FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "write_event_products" ON event_products FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- TRIGGER: auto-create profile when a user signs up
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'staff')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
