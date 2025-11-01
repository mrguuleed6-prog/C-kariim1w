import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { user_id, method, account, amount_usd } = req.body;

    // Validate required fields
    if (!user_id || !method || !account || !amount_usd) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get user data
    const { data: user, error: userError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user_id)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.banned) {
      return res.status(403).json({ error: 'Account is banned' });
    }

    // Calculate coins equivalent
    const coinsRequired = amount_usd * 100; // 100 coins = $1
    const minWithdraw = user.country === 'Somalia' || user.country === 'Somaliland' ? 1 : 3;

    // Validate amount
    if (amount_usd < minWithdraw) {
      return res.status(400).json({ 
        error: `Minimum withdrawal is $${minWithdraw} for your country` 
      });
    }

    if (coinsRequired > user.coins) {
      return res.status(400).json({ error: 'Insufficient coins' });
    }

    // Validate withdrawal method
    const validMethods = ['EVCPlus', 'Zaad', 'Payeer', 'TRX'];
    if (!validMethods.includes(method)) {
      return res.status(400).json({ error: 'Invalid withdrawal method' });
    }

    // Create withdrawal request
    const { data: withdraw, error: withdrawError } = await supabase
      .from('withdraw_requests')
      .insert({
        user_id,
        method,
        account,
        amount_usd: parseFloat(amount_usd),
        status: 'pending',
        requested_at: new Date().toISOString()
      })
      .select()
      .single();

    if (withdrawError) {
      console.error('Withdrawal request error:', withdrawError);
      return res.status(500).json({ error: 'Failed to create withdrawal request' });
    }

    // Deduct coins from user balance
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ coins: user.coins - coinsRequired })
      .eq('id', user_id);

    if (updateError) {
      console.error('Coin deduction error:', updateError);
      return res.status(500).json({ error: 'Failed to process withdrawal' });
    }

    // Log the withdrawal request
    await supabase
      .from('audit_logs')
      .insert({
        admin_id: user_id,
        action: 'withdraw_request',
        table_name: 'withdraw_requests',
        target_id: withdraw.id,
        details: { method, account, amount_usd, coins_deducted: coinsRequired }
      });

    res.status(200).json({ 
      success: true, 
      withdraw_id: withdraw.id,
      message: 'Withdrawal request submitted successfully'
    });

  } catch (error) {
    console.error('Withdrawal request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}