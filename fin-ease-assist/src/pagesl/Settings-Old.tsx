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
import { User, Bell, Database, Upload } from "lucide-react";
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
      // const result = await response.json();
      // if (result.success) {
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      // }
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

    // API: POST /api/user/profile-picture
    // Headers: Content-Type: multipart/form-data
    // Body: FormData with 'profilePicture' field containing the file
    // Expected response: {
    //   success: boolean,
    //   profilePictureUrl: string
    // }
    try {
      // const formData = new FormData();
      // formData.append('profilePicture', file);
      // const response = await fetch('/api/user/profile-picture', {
      //   method: 'POST',
      //   body: formData,
      // });
      // const result = await response.json();
      // if (result.success) {
      //   setProfile({ ...profile, profilePicture: result.profilePictureUrl });
      toast({
        title: "Success",
        description: "Profile picture updated",
      });
      // }
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      toast({
        title: "Error",
        description: "Failed to upload profile picture",
        variant: "destructive",
      });
    }
  };

  const handleNotificationUpdate = async (key: keyof NotificationSettings, value: boolean) => {
    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);

    // API: PUT /api/user/settings/notifications
    // Headers: Content-Type: application/json
    // Body: {
    //   emailNotifications: boolean,
    //   transactionReminders: boolean,
    //   weeklyReports: boolean
    // }
    // Expected response: { success: boolean }
    try {
      // const response = await fetch('/api/user/settings/notifications', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(updatedNotifications),
      // });
      toast({
        title: "Preferences updated",
        description: `${key.replace(/([A-Z])/g, ' $1').toLowerCase()} ${value ? "enabled" : "disabled"}`,
      });
    } catch (error) {
      console.error("Error updating notifications:", error);
      // Revert on error
      setNotifications(notifications);
    }
  };

  const handleDataExport = async () => {
    // API: GET /api/user/data/export
    // Expected response: File download (CSV or JSON)
    // Headers should include: Content-Disposition: attachment; filename="data-export.csv"
    try {
      // const response = await fetch('/api/user/data/export');
      // const blob = await response.blob();
      // const url = window.URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = 'financial-data-export.csv';
      // document.body.appendChild(a);
      // a.click();
      // document.body.removeChild(a);
      // window.URL.revokeObjectURL(url);
      toast({
        title: "Export initiated",
        description: "Your data export would be downloaded as CSV",
      });
    } catch (error) {
      console.error("Error exporting data:", error);
      toast({
        title: "Error",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  const handleAccountDelete = async () => {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.")) {
      return;
    }

    // API: DELETE /api/user/account
    // Expected response: { success: boolean, message: string }
    try {
      // const response = await fetch('/api/user/account', {
      //   method: 'DELETE',
      // });
      // const result = await response.json();
      // if (result.success) {
      //   // Clear local storage and redirect to login/home
      //   localStorage.clear();
      //   window.location.href = '/';
      // }
      toast({
        title: "Account would be deleted",
        description: "All data would be permanently removed",
      });
    } catch (error) {
      console.error("Error deleting account:", error);
      toast({
        title: "Error",
        description: "Failed to delete account",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences and data</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-muted rounded-lg">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold">Profile Information</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Manage your personal account details
            </p>

            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div>
                <h3 className="font-semibold mb-4">Basic Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullname">Full Name</Label>
                    <Input
                      id="fullname"
                      placeholder="Enter your full name"
                      value={profile.fullName}
                      onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="user@example.com"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-border">
                <h3 className="font-semibold">Account Settings</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={profile.timezone}
                    onValueChange={(value) => setProfile({ ...profile, timezone: value })}
                  >
                    <SelectTrigger id="timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="est">EST</SelectItem>
                      <SelectItem value="pst">PST</SelectItem>
                      <SelectItem value="cst">CST</SelectItem>
                      <SelectItem value="mst">MST</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-border">
                <h3 className="font-semibold">Profile Picture</h3>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                    {profile.profilePicture ? (
                      <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>
                  <input
                    type="file"
                    id="profile-picture-upload"
                    accept="image/*"
                    onChange={handleProfilePictureUpload}
                    className="hidden"
                  />
                  <label htmlFor="profile-picture-upload">
                    <Button variant="outline" className="gap-2" type="button" asChild>
                      <span>
                        <Upload className="h-4 w-4" />
                        Upload Photo
                      </span>
                    </Button>
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG or GIF. Max size 2MB.
                </p>
              </div>

              <div className="flex justify-end pt-6">
                <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-muted rounded-lg">
                <Bell className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold">Notification Preferences</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Choose how you want to be notified
            </p>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive updates via email</p>
                </div>
                <Switch
                  checked={notifications.emailNotifications}
                  onCheckedChange={(checked) => handleNotificationUpdate("emailNotifications", checked)}
                />
              </div>
              
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div>
                  <p className="font-medium">Transaction Reminders</p>
                  <p className="text-sm text-muted-foreground">Get reminded about recurring expenses</p>
                </div>
                <Switch
                  checked={notifications.transactionReminders}
                  onCheckedChange={(checked) => handleNotificationUpdate("transactionReminders", checked)}
                />
              </div>
              
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">Weekly Reports</p>
                  <p className="text-sm text-muted-foreground">Summary of your financial activity</p>
                </div>
                <Switch
                  checked={notifications.weeklyReports}
                  onCheckedChange={(checked) => handleNotificationUpdate("weeklyReports", checked)}
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-muted rounded-lg">
                <Database className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold">Data Management</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Export or delete your data
            </p>

            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-xl">
                <h3 className="font-semibold mb-2">Export Data</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Download all your transactions and receipts
                </p>
                <Button variant="outline" onClick={handleDataExport}>
                  Export to CSV
                </Button>
              </div>

              <div className="p-4 border border-destructive/50 rounded-xl">
                <h3 className="font-semibold mb-2 text-destructive">Delete Account</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Permanently delete your account and all data
                </p>
                <Button variant="destructive" onClick={handleAccountDelete}>
                  Delete Account
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
