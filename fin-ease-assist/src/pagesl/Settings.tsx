import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Database, Upload, Camera } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { storage, UserProfile as StorageUserProfile } from "@/lib/storage";

interface UserProfile {
  fullName: string;
  email: string;
  timezone: string;
  profilePicture?: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  transactionReminders: boolean;
  weeklyReports: boolean;
}

// API services for settings
const fetchUserProfile = async (): Promise<UserProfile> => {
  const token = storage.getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('/api/user/profile', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch profile: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data || result;
};

const updateUserProfile = async (profile: UserProfile): Promise<void> => {
  const token = storage.getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('/api/user/profile', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(profile),
  });

  if (!response.ok) {
    throw new Error(`Failed to update profile: ${response.statusText}`);
  }
};

const fetchNotificationSettings = async (): Promise<NotificationSettings> => {
  const token = storage.getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('/api/user/settings/notifications', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch notification settings: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data || result;
};

const updateNotificationSettings = async (settings: NotificationSettings): Promise<void> => {
  const token = storage.getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch('/api/user/settings/notifications', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(settings),
  });

  if (!response.ok) {
    throw new Error(`Failed to update notification settings: ${response.statusText}`);
  }
};

export default function Settings() {
  const [profile, setProfile] = useState<UserProfile>({
    fullName: "",
    email: "",
    timezone: "UTC",
    profilePicture: "",
  });
  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: false,
    transactionReminders: false,
    weeklyReports: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Try to get profile from storage first
        const storedProfile = storage.getUserProfile();
        if (storedProfile) {
          setProfile({
            fullName: storedProfile.fullName || storedProfile.name || '',
            email: storedProfile.email || '',
            timezone: storedProfile.timezone || 'UTC',
            profilePicture: storedProfile.profilePicture || '',
          });
        }

        // Fetch fresh data from API
        try {
          const profileData = await fetchUserProfile();
          setProfile(profileData);
          
          // Update storage
          storage.updateUserProfile({
            ...storedProfile,
            fullName: profileData.fullName,
            email: profileData.email,
            timezone: profileData.timezone,
            profilePicture: profileData.profilePicture,
          } as StorageUserProfile);

        } catch (apiError) {
          console.log("Using stored profile data, API unavailable");
        }

        // Fetch notification settings
        try {
          const notificationData = await fetchNotificationSettings();
          setNotifications(notificationData);
        } catch (apiError) {
          console.log("Could not fetch notification settings, using defaults");
        }

      } catch (error) {
        console.error("Error loading user data:", error);
        toast({
          title: "Warning",
          description: "Some settings could not be loaded",
          variant: "destructive",
        });
      }
    };

    loadUserData();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      
      // Update via API
      await updateUserProfile(profile);
      
      // Update local storage
      const storedProfile = storage.getUserProfile();
      storage.updateUserProfile({
        ...storedProfile,
        fullName: profile.fullName,
        email: profile.email,
        timezone: profile.timezone,
        profilePicture: profile.profilePicture,
      } as StorageUserProfile);

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });

    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationUpdate = async (key: keyof NotificationSettings, value: boolean) => {
    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);

    try {
      await updateNotificationSettings(updatedNotifications);
      toast({
        title: "Success",
        description: "Notification settings updated",
      });
    } catch (error) {
      console.error("Error updating notifications:", error);
      // Revert on error
      setNotifications(notifications);
      toast({
        title: "Error",
        description: "Failed to update notification settings",
        variant: "destructive",
      });
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 2MB",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      // For now, just simulate upload and use a placeholder
      // In production, this would upload to cloud storage
      const mockUrl = URL.createObjectURL(file);
      setProfile({ ...profile, profilePicture: mockUrl });
      
      toast({
        title: "Success",
        description: "Profile picture updated",
      });
      
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      toast({
        title: "Error",
        description: "Failed to upload profile picture",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finance-data-export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Success",
      description: "Data exported successfully",
    });
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonData = event.target?.result as string;
        const success = storage.importData(jsonData);
        
        if (success) {
          toast({
            title: "Success",
            description: "Data imported successfully",
          });
          // Reload the page to reflect imported data
          window.location.reload();
        } else {
          throw new Error("Invalid data format");
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to import data",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This cannot be undone.")) {
      storage.clearAllData();
      toast({
        title: "Success",
        description: "All data cleared successfully",
      });
      // Redirect to login page
      window.location.href = '/signin';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account and application preferences</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Profile Information</h2>
            
            {/* Profile Picture */}
            <div className="flex items-center gap-6 mb-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                  {profile.profilePicture ? (
                    <img
                      src={profile.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                  onClick={() => document.getElementById('profile-picture-upload')?.click()}
                >
                  <Camera className="w-4 h-4" />
                </Button>
                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureUpload}
                  className="hidden"
                />
              </div>
              <div>
                <h3 className="font-medium">Profile Picture</h3>
                <p className="text-sm text-muted-foreground">
                  Upload a profile picture (max 2MB)
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={profile.timezone}
                  onValueChange={(value) => setProfile({ ...profile, timezone: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time</SelectItem>
                    <SelectItem value="America/Chicago">Central Time</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                    <SelectItem value="Europe/London">GMT</SelectItem>
                    <SelectItem value="Europe/Paris">CET</SelectItem>
                    <SelectItem value="Asia/Tokyo">JST</SelectItem>
                    <SelectItem value="Asia/Kolkata">IST</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Profile"}
              </Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Notification Preferences</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Email Notifications</h3>
                  <p className="text-sm text-muted-foreground">
                    Receive email updates about your account
                  </p>
                </div>
                <Switch
                  checked={notifications.emailNotifications}
                  onCheckedChange={(checked) => 
                    handleNotificationUpdate('emailNotifications', checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Transaction Reminders</h3>
                  <p className="text-sm text-muted-foreground">
                    Get reminded to log your daily transactions
                  </p>
                </div>
                <Switch
                  checked={notifications.transactionReminders}
                  onCheckedChange={(checked) => 
                    handleNotificationUpdate('transactionReminders', checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Weekly Reports</h3>
                  <p className="text-sm text-muted-foreground">
                    Receive weekly spending summaries
                  </p>
                </div>
                <Switch
                  checked={notifications.weeklyReports}
                  onCheckedChange={(checked) => 
                    handleNotificationUpdate('weeklyReports', checked)
                  }
                />
              </div>
            </div>
          </Card>
          
          {/* Coming Soon Message */}
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground font-medium">🚀 More notification features coming soon!</p>
            <p className="text-sm text-muted-foreground mt-2">Stay tuned for advanced notification customization and smart alerts.</p>
          </div>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Data Management</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-2">Export Data</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Download all your data as a JSON file for backup purposes
                </p>
                <Button onClick={exportData} variant="outline">
                  <Upload className="w-4 h-4 mr-2" />
                  Export Data
                </Button>
              </div>

              <div>
                <h3 className="font-medium mb-2">Import Data</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Import data from a previously exported JSON file
                </p>
                <div>
                  <Input
                    id="import-data"
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                  <Button
                    onClick={() => document.getElementById('import-data')?.click()}
                    variant="outline"
                  >
                    <Database className="w-4 h-4 mr-2" />
                    Import Data
                  </Button>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-2 text-red-600">Danger Zone</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Clear all data from your account. This action cannot be undone.
                </p>
                <Button onClick={clearAllData} variant="destructive">
                  Clear All Data
                </Button>
              </div>
            </div>
          </Card>
          
          {/* Coming Soon Message */}
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground font-medium">📊 Advanced data features coming soon!</p>
            <p className="text-sm text-muted-foreground mt-2">Data analytics, automated backups, and enhanced export options.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}