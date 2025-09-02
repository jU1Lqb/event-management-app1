import React, { useState } from 'react';
import { Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

// 1. Import context hooks
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';

// 2. Remove props
const UserManagementPage = () => {
  // 3. Get data from contexts
  const { users, fetchAllData } = useData();
  const { addToast } = useToast();
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleActiveStatus = (userId) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('action', 'toggle_user_status');
    formData.append('id', userId);
    fetch('http://localhost/event-checkin/api.php', { method: 'POST', body: formData })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                addToast('Success', data.message, 'success');
                fetchAllData();
            } else {
                addToast('Error', data.message, 'error');
            }
        }).finally(() => setIsLoading(false));
  };
  
  const handleDeleteUser = () => {
    if (!userToDelete) return;
    setIsLoading(true);
    const formData = new FormData();
    formData.append('action', 'delete_user');
    formData.append('id', userToDelete.id);
    fetch('http://localhost/event-checkin/api.php', { method: 'POST', body: formData })
        .then(res => res.json())
        .then(data => {
            if(data.success) {
                addToast('User Deleted', data.message, 'success');
                fetchAllData();
            } else {
                addToast('Error', data.message, 'error');
            }
        }).finally(() => {
            setIsLoading(false);
            setShowDeleteModal(false);
            setUserToDelete(null);
        });
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">User Management</h1>
      <Card>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Name</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Email</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Role</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Status</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b last:border-b-0 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-800">{user.name}</td>
                    <td className="py-3 px-4 text-gray-800">{user.email}</td>
                    <td className="py-3 px-4 text-gray-800 capitalize">{user.role}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.isActive == 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {user.isActive == 1 ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 flex items-center space-x-2">
                       <button onClick={() => handleToggleActiveStatus(user.id)} className={`p-2 rounded-full ${user.isActive == 1 ? 'text-yellow-600 hover:bg-yellow-100' : 'text-green-500 hover:bg-green-100'}`} title={user.isActive == 1 ? 'Deactivate Account' : 'Activate Account'}>
                        {user.isActive == 1 ? <XCircle size={20} /> : <CheckCircle size={20} />}
                      </button>
                      <button onClick={() => { setUserToDelete(user); setShowDeleteModal(true); }} className="p-2 rounded-full text-red-500 hover:bg-red-100" title="Delete Account">
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle>Delete User Account</CardTitle>
              <CardDescription>Are you sure you want to delete {userToDelete?.name}'s account? This action cannot be undone.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end gap-3 mt-4">
                <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors">
                  Cancel
                </button>
                <button onClick={handleDeleteUser} className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors" disabled={isLoading}>
                  {isLoading ? 'Deleting...' : 'Delete Account'}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
