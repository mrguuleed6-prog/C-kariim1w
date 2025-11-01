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
    const { user_id, task_id, proof_url, device_id, ip_address } = req.body;

    // Validate required fields
    if (!user_id || !task_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user exists and is not banned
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

    // Check if task exists and is active
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', task_id)
      .eq('status', 'active')
      .single();

    if (taskError || !task) {
      return res.status(404).json({ error: 'Task not found or inactive' });
    }

    // Check if user already submitted proof for this task
    const { data: existingProof, error: proofError } = await supabase
      .from('proofs')
      .select('id')
      .eq('user_id', user_id)
      .eq('task_id', task_id)
      .in('status', ['pending', 'approved'])
      .single();

    if (existingProof) {
      return res.status(409).json({ error: 'Proof already submitted for this task' });
    }

    // Check VPN/Proxy (basic implementation)
    const isVPN = await checkVPN(ip_address);
    if (isVPN) {
      // Flag user and block task completion
      await supabase
        .from('profiles')
        .update({ vpn_flag: true })
        .eq('id', user_id);

      await supabase
        .from('audit_logs')
        .insert({
          admin_id: user_id,
          action: 'vpn_detected',
          table_name: 'profiles',
          target_id: user_id,
          details: { ip_address, device_id }
        });

      return res.status(403).json({ error: 'VPN/Proxy detected. Task completion blocked.' });
    }

    // Create proof submission
    const { data: proof, error: insertError } = await supabase
      .from('proofs')
      .insert({
        user_id,
        task_id,
        proof_url,
        status: task.proof_required ? 'pending' : 'approved',
        submitted_at: new Date().toISOString()
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating proof:', insertError);
      return res.status(500).json({ error: 'Failed to submit proof' });
    }

    // If no proof required, auto-approve and award coins
    if (!task.proof_required) {
      await awardCoins(user_id, task.reward_coins, task_id);
      
      // Check if this is first task for referral
      await checkReferralCompletion(user_id);
    }

    res.status(200).json({ 
      success: true, 
      proof_id: proof.id,
      requires_approval: task.proof_required,
      message: task.proof_required ? 
        'Proof submitted for admin approval' : 
        'Task completed! Coins awarded.'
    });

  } catch (error) {
    console.error('Task submission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function checkVPN(ip) {
  // Basic VPN detection - in production, use a service like IPHub
  // This is a simplified example
  try {
    const response = await fetch(`http://ip-api.com/json/${ip}`);
    const data = await response.json();
    
    // Simple checks - in production, use proper VPN detection service
    if (data.hosting || data.proxy) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('VPN check error:', error);
    return false;
  }
}

async function awardCoins(user_id, coins, task_id) {
  const { error } = await supabase
    .from('profiles')
    .update({ coins: supabase.sql`coins + ${coins}` })
    .eq('id', user_id);

  if (!error) {
    // Log the coin award
    await supabase
      .from('audit_logs')
      .insert({
        admin_id: user_id,
        action: 'coin_award',
        table_name: 'profiles',
        target_id: user_id,
        details: { coins, task_id, reason: 'task_completion' }
      });
  }

  return { error };
}

async function checkReferralCompletion(user_id) {
  // Check if this user was referred and hasn't completed first task yet
  const { data: referral, error } = await supabase
    .from('referrals')
    .select('*')
    .eq('invited_user_id', user_id)
    .eq('completed_first_task', false)
    .single();

  if (referral && !error) {
    // Award referral bonus to referrer
    const referralBonus = 50; // Example bonus coins
    await awardCoins(referral.referrer_id, referralBonus, null);

    // Mark referral as completed
    await supabase
      .from('referrals')
      .update({ completed_first_task: true })
      .eq('id', referral.id);

    // Log referral completion
    await supabase
      .from('audit_logs')
      .insert({
        admin_id: user_id,
        action: 'referral_completed',
        table_name: 'referrals',
        target_id: referral.id,
        details: { bonus_coins: referralBonus }
      });
  }
}