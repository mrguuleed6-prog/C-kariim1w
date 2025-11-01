-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    username TEXT UNIQUE,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    coins INTEGER DEFAULT 0 CHECK (coins >= 0),
    country TEXT DEFAULT 'Somalia',
    ref_by UUID REFERENCES profiles(id),
    device_id TEXT,
    vpn_flag BOOLEAN DEFAULT false,
    banned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tasks table
CREATE TABLE tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'general',
    reward_coins INTEGER NOT NULL CHECK (reward_coins > 0),
    type TEXT NOT NULL DEFAULT 'link_visit', -- link_visit, proof_task, install_app, ads
    link TEXT,
    proof_required BOOLEAN DEFAULT true,
    country_allowed TEXT[] DEFAULT '{"all"}',
    status TEXT DEFAULT 'active', -- active, inactive, draft
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Proofs table
CREATE TABLE proofs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) NOT NULL,
    task_id UUID REFERENCES tasks(id) NOT NULL,
    proof_url TEXT,
    status TEXT DEFAULT 'pending', -- pending, approved, rejected
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES profiles(id),
    rejection_reason TEXT
);

-- Referrals table
CREATE TABLE referrals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    referrer_id UUID REFERENCES profiles(id) NOT NULL,
    invited_user_id UUID REFERENCES profiles(id) NOT NULL UNIQUE,
    completed_first_task BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Withdraw requests table
CREATE TABLE withdraw_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) NOT NULL,
    method TEXT NOT NULL, -- EVCPlus, Zaad, Payeer, TRX
    account TEXT NOT NULL,
    amount_usd NUMERIC(10,2) NOT NULL CHECK (amount_usd > 0),
    status TEXT DEFAULT 'pending', -- pending, approved, rejected, paid
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    processed_by UUID REFERENCES profiles(id),
    rejection_reason TEXT
);

-- Announcements table
CREATE TABLE announcements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    admin_id UUID REFERENCES profiles(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    target_id UUID,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Friends table (for future social features)
CREATE TABLE friends (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) NOT NULL,
    friend_id UUID REFERENCES profiles(id) NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, accepted, blocked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- Indexes for performance
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_ref_by ON profiles(ref_by);
CREATE INDEX idx_profiles_device_id ON profiles(device_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_category ON tasks(category);
CREATE INDEX idx_proofs_user_id ON proofs(user_id);
CREATE INDEX idx_proofs_task_id ON proofs(task_id);
CREATE INDEX idx_proofs_status ON proofs(status);
CREATE INDEX idx_withdraw_requests_user_id ON withdraw_requests(user_id);
CREATE INDEX idx_withdraw_requests_status ON withdraw_requests(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- RPC Functions
CREATE OR REPLACE FUNCTION award_coins_to_user(user_id UUID, amount INTEGER)
RETURNS VOID AS $$
BEGIN
    UPDATE profiles 
    SET coins = coins + amount 
    WHERE id = user_id;
    
    -- Log the coin award
    INSERT INTO audit_logs (admin_id, action, table_name, target_id, details)
    VALUES (auth.uid(), 'award_coins', 'profiles', user_id, 
            json_build_object('amount', amount, 'reason', 'manual_award'));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION award_coins_to_pair(pair_id UUID, amount INTEGER)
RETURNS VOID AS $$
BEGIN
    -- Placeholder for future pair/task completion logic
    -- This can be expanded based on specific business logic
    INSERT INTO audit_logs (admin_id, action, table_name, target_id, details)
    VALUES (auth.uid(), 'award_pair_coins', 'profiles', pair_id, 
            json_build_object('amount', amount, 'reason', 'pair_completion'));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdraw_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Service role can do anything" ON profiles
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Tasks policies
CREATE POLICY "Anyone can view active tasks" ON tasks
    FOR SELECT USING (status = 'active');

CREATE POLICY "Service role can manage tasks" ON tasks
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Proofs policies
CREATE POLICY "Users can view own proofs" ON proofs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own proofs" ON proofs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage proofs" ON proofs
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Withdraw requests policies
CREATE POLICY "Users can view own withdraw requests" ON withdraw_requests
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own withdraw requests" ON withdraw_requests
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage withdraw requests" ON withdraw_requests
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage notifications" ON notifications
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Announcements policies
CREATE POLICY "Anyone can view visible announcements" ON announcements
    FOR SELECT USING (visible = true);

CREATE POLICY "Service role can manage announcements" ON announcements
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Audit logs policies (admin only)
CREATE POLICY "Service role can manage audit logs" ON audit_logs
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Friends policies
CREATE POLICY "Users can manage own friends" ON friends
    FOR ALL USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, username, created_at)
    VALUES (NEW.id, NEW.email, split_part(NEW.email, '@', 1), NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();