import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { setAuthToken } from '@/lib/auth';

const SignIn = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.auth.login(formData);
      console.log('SignIn - Full response:', response);
      console.log('SignIn - Token from response.token:', response.token);
      console.log('SignIn - Token from response.data.token:', response.data?.token);
      
      // Based on the API response structure: {success: true, message: '...', data: {user: {...}, token: '...'}}
      const token = response.data?.token;
      if (token) {
        console.log('SignIn - Storing token:', token.substring(0, 20) + '...');
        setAuthToken(token);
        toast.success('Successfully signed in!');
        navigate('/dashboard');
      } else {
        console.error('SignIn - No token found in response.data.token');
        throw new Error('No token received from server');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left Column - Form */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md space-y-6 bg-background/80 backdrop-blur-sm p-8 rounded-lg border">
          <div className="space-y-2">
            <Button
              variant="ghost"
              className="mb-4"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold">Welcome back</h1>
            <p className="text-muted-foreground">
              Sign in to your ArthikDost account to manage your finances
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              Sign In
            </Button>
          </form>

          <div className="text-center text-sm">
            <p className="text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary hover:underline">
                Create one now
              </Link>
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              By signing in, you agree to our{' '}
              <a href="#" className="underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="underline">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>

      {/* Background Image */}
      <div 
        className="fixed inset-0 w-full h-full bg-cover bg-center opacity-10"
        style={{
          backgroundImage: "url('/login-bg.png')",
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover'
        }}
      />
    </div>
  );
};

export default SignIn;