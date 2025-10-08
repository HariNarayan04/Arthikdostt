import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Wallet, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { setAuthToken } from '@/lib/auth';
import { storage } from '@/lib/storage';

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
      
      // Store authentication token (from response.data.token based on backend structure)
      const token = response.data?.token || response.token;
      if (token) {
        // Use the same storage used by route guards and API client
        setAuthToken(token);
      }
      
      // Store user profile if available in response.data.user
      const user = response.data?.user || response.user;
      if (user) {
        storage.setUserProfile({
          id: user.id,
          name: user.name,
          email: user.email,
          fullName: user.fullName || user.name,
          timezone: user.timezone || 'UTC',
          profilePicture: user.profilePicture || '',
        });
      }
      
      toast.success('Signed in successfully!');
      navigate('/dashboard');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          toast.error('Invalid email or password');
        } else {
          toast.error(error.message);
        }
      } else {
        toast.error('Failed to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      {/* Background image */}
      <img
        src="/welcome.jpg"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover opacity-60 -z-10"
      />

      {/* Optional overlay for better readability */}
      <div className="absolute inset-0 bg-black/40 -z-10"></div>

      {/* Brand Name with "ArthikDost" in a cursive style */}
      <div className="absolute top-4 left-4 text-black z-10 md:top-6 md:left-6">
        <span
          className="text-4xl md:text-5xl"
          style={{ fontFamily: "'Dancing Script', cursive" }}
        >
          ArthikDost
        </span>{' '}
        <span className="text-lg md:text-xl font-light">is here</span>
      </div>


      <Card className="w-full max-w-md p-8 shadow-2xl bg-white/90 backdrop-blur-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl mb-4">
            <Wallet className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-center">Welcome Back</h1>
          <p className="text-muted-foreground text-center mt-2">
            Sign in to continue to your dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don’t have an account?{' '}
          <Link
            to="/signup"
            className="text-primary font-medium hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default SignIn;