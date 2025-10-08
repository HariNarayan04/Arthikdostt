import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Wallet, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { storage } from '@/lib/storage';

const SignUp = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    try {
      const response = await api.auth.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      
      console.log('SignUp - Full response:', response);
      console.log('SignUp - Token from response.data.token:', response.data?.token);
      console.log('SignUp - Token from response.token:', response.token);
      
      // Store the token if provided (auto-login after registration)
      // Based on API structure: {success: true, message: '...', data: {user: {...}, token: '...'}}
      const token = response.data?.token || response.token;
      const user = response.data?.user || response.user;
      
      if (token) {
        console.log('SignUp - Storing token:', token.substring(0, 20) + '...');
        storage.setAuthToken(token);
        
        // Store user profile if available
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
        
        toast.success('Account created successfully! Welcome!');
        navigate('/dashboard');
      } else {
        console.log('SignUp - No token found in response');
        toast.success('Account created successfully! Please sign in.');
        navigate('/signin');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error('Failed to create account. Please try again.');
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

      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-black/40 -z-10"></div>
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
          <h1 className="text-2xl font-bold text-center">Create Your Account</h1>
          <p className="text-muted-foreground text-center mt-2">
            Start managing your finances today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              required
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link to="/signin" className="text-primary font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default SignUp;
