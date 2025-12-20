import { authAPI, dashboardAPI, taskAPI, userAPI } from "@/lib/api";

// utils/testAPI.ts
export const testAPIStructure = async () => {
  try {
    console.log('Testing API response structure...');
    
    // Test login
    const loginRes = await authAPI.login({ username: 'ashu', password: 'Test@1234' });
    console.log('Login response:', loginRes.data);
    
    // Test get profile
    const profileRes = await userAPI.getProfile();
    console.log('Profile response:', profileRes.data);
    
    // Test get tasks
    const tasksRes = await taskAPI.getAll();
    console.log('Tasks response:', tasksRes.data);
    
    // Test get dashboard
    const dashboardRes = await dashboardAPI.getDashboard();
    console.log('Dashboard response:', dashboardRes.data);
    
    console.log('✅ All API calls successful with new structure');
  } catch (error) {
    console.error('❌ API test failed:', error);
  }
};