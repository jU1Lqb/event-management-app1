import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { ToastContext } from '../contexts/ToastContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';
import { Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
    const { isLoading, setIsLoading, setUser, navigate } = useContext(AuthContext);
    const { addToast } = useContext(ToastContext);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('action', 'login');
            formData.append('email', email);
            formData.append('password', password);
            
            const response = await fetch('http://localhost/event-checkin/api.php', { method: 'POST', body: formData });
            if (!response.ok) {
                throw new Error(`Server responded with an error: ${response.status}`);
            }
            const data = await response.json();

            if (data.success && data.user) {
                localStorage.setItem('eventMagsUser', JSON.stringify(data.user));
                setUser(data.user);
                addToast('Login Successful', 'Welcome back!', 'success');
                navigate('/dashboard');
            } else {
                setError(data.message || 'Login failed.');
                addToast('Login Failed', data.message, 'error');
            }
        } catch (error) {
            setError(error.message);
            addToast('Login Failed', error.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Login</CardTitle>
                    <CardDescription>Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email-login" className="block text-sm font-medium text-gray-700">Email</label>
                            <input type="email" id="email-login" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div>
                            <label htmlFor="password-login" className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} id="password-login" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500">
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <button type="submit" className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-indigo-700 disabled:bg-gray-400" disabled={isLoading}>
                            {isLoading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>
                    <p className="mt-4 text-center text-sm text-gray-500">
                        Don't have an account? <Link to="/signup" className="text-indigo-600 hover:underline">Sign Up</Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default LoginPage;

