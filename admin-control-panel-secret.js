import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default function AdminPanel() {
  const [stats, setStats] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    // Load basic stats
    const { data: usersData } = await supabase
      .from('profiles')
      .select('id', { count: 'exact' });

    const { data: tasksData } = await supabase
      .from('proofs')
      .select('id', { count: 'exact' })
      .eq('status', 'approved');

    const { data: withdrawData } = await supabase
      .from('withdraw_requests')
      .select('id', { count: 'exact' })
      .eq('status', 'pending');

    setStats({
      totalUsers: usersData?.length || 0,
      completedTasks: tasksData?.length || 0,
      pendingWithdrawals: withdrawData?.length || 0,
    });
  };

  const loadUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    setUsers(data || []);
  };

  const loadWithdrawals = async () => {
    const { data } = await supabase
      .from('withdraw_requests')
      .select(`
        *,
        profiles:user_id (email, username)
      `)
      .order('requested_at', { ascending: false })
      .limit(50);
    setWithdrawals(data || []);
  };

  const handleApproveWithdrawal = async (withdrawId) => {
    const { error } = await supabase
      .from('withdraw_requests')
      .update({ 
        status: 'approved',
        processed_at: new Date().toISOString()
      })
      .eq('id', withdrawId);

    if (!error) {
      loadWithdrawals();
      loadDashboardStats();
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#1E3A8A',
      color: 'white'
    }}>
      <div style={{ padding: '20px' }}>
        <h1>TaskEarnSomali Admin Panel</h1>
        
        {/* Navigation Tabs */}
        <div style={{ marginBottom: '20px' }}>
          <button 
            onClick={() => setActiveTab('dashboard')}
            style={{
              backgroundColor: activeTab === 'dashboard' ? '#10B981' : '#374151',
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              marginRight: '10px',
              cursor: 'pointer'
            }}
          >
            Dashboard
          </button>
          <button 
            onClick={() => { setActiveTab('users'); loadUsers(); }}
            style={{
              backgroundColor: activeTab === 'users' ? '#10B981' : '#374151',
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              marginRight: '10px',
              cursor: 'pointer'
            }}
          >
            Users
          </button>
          <button 
            onClick={() => { setActiveTab('withdrawals'); loadWithdrawals(); }}
            style={{
              backgroundColor: activeTab === 'withdrawals' ? '#10B981' : '#374151',
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Withdrawals
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            <h2>Dashboard Overview</h2>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
              <div style={{
                backgroundColor: 'white',
                color: '#1F2937',
                padding: '20px',
                borderRadius: '12px',
                flex: 1,
                textAlign: 'center'
              }}>
                <h3>Total Users</h3>
                <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#1E3A8A' }}>
                  {stats.totalUsers}
                </p>
              </div>
              <div style={{
                backgroundColor: 'white',
                color: '#1F2937',
                padding: '20px',
                borderRadius: '12px',
                flex: 1,
                textAlign: 'center'
              }}>
                <h3>Completed Tasks</h3>
                <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#10B981' }}>
                  {stats.completedTasks}
                </p>
              </div>
              <div style={{
                backgroundColor: 'white',
                color: '#1F2937',
                padding: '20px',
                borderRadius: '12px',
                flex: 1,
                textAlign: 'center'
              }}>
                <h3>Pending Withdrawals</h3>
                <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#F59E0B' }}>
                  {stats.pendingWithdrawals}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h2>User Management</h2>
            <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F3F4F6' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Coins</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Country</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                      <td style={{ padding: '12px', color: '#1F2937' }}>{user.email}</td>
                      <td style={{ padding: '12px', color: '#1F2937' }}>{user.coins}</td>
                      <td style={{ padding: '12px', color: '#1F2937' }}>{user.country}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: user.banned ? '#FECACA' : '#D1FAE5',
                          color: user.banned ? '#DC2626' : '#065F46',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {user.banned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button
                          onClick={() => {/* Implement ban/unban */}}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: user.banned ? '#10B981' : '#EF4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            marginRight: '8px'
                          }}
                        >
                          {user.banned ? 'Unban' : 'Ban'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div>
            <h2>Withdrawal Requests</h2>
            <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F3F4F6' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>User</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Method</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Amount</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Account</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#374151' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map(withdraw => (
                    <tr key={withdraw.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                      <td style={{ padding: '12px', color: '#1F2937' }}>
                        {withdraw.profiles?.email}
                      </td>
                      <td style={{ padding: '12px', color: '#1F2937' }}>{withdraw.method}</td>
                      <td style={{ padding: '12px', color: '#1F2937' }}>${withdraw.amount_usd}</td>
                      <td style={{ padding: '12px', color: '#1F2937' }}>{withdraw.account}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: 
                            withdraw.status === 'approved' ? '#D1FAE5' :
                            withdraw.status === 'rejected' ? '#FECACA' : '#FEF3C7',
                          color: 
                            withdraw.status === 'approved' ? '#065F46' :
                            withdraw.status === 'rejected' ? '#DC2626' : '#92400E',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {withdraw.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {withdraw.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApproveWithdrawal(withdraw.id)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#10B981',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                marginRight: '8px'
                              }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {/* Implement reject */}}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#EF4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}