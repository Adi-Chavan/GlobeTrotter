import { useState, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { authUserAtom } from '@/lib/auth.atoms';
import { useUpdateProfile } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Edit, Save, X, User, Mail, Phone, MapPin, Calendar } from 'lucide-react';

const UserProfile = () => {
  const user = useAtomValue(authUserAtom);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    city: user?.city || '',
    country: user?.country || '',
  });

  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();

  // Sync form with user data when user changes
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phoneNumber: user.phoneNumber || '',
        city: user.city || '',
        country: user.country || '',
      });
    }
  }, [user]);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.id]: e.target.value }));

  const handleEdit = () => {
    setForm({
      name: user?.name || '',
      phoneNumber: user?.phoneNumber || '',
      city: user?.city || '',
      country: user?.country || '',
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(form);
      setIsEditing(false);
      // Form state will automatically sync with the updated user data from the hook
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
    : (user?.email?.[0] || 'U').toUpperCase();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-600 mb-4">
            Please log in to view your profile
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="flex flex-col items-center space-y-4">
                  <Avatar className="size-32">
                    <AvatarFallback className="text-3xl font-semibold bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">
                      {user.name || 'User'}
                    </CardTitle>
                    <p className="text-muted-foreground flex items-center gap-1 mt-2 justify-center">
                      <Mail className="size-4" />
                      {user.email}
                    </p>
                    {user.role === 'ADMIN' && (
                      <span className="inline-block mt-3 text-xs bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full font-medium">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="size-4 text-muted-foreground" />
                    <span>{user.phoneNumber || 'No phone number'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="size-4 text-muted-foreground" />
                    <span>
                      {user.city || user.country 
                        ? `${user.city || ''} ${user.city && user.country ? ',' : ''} ${user.country || ''}`
                        : 'Location not set'
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="size-4 text-muted-foreground" />
                    <span>
                      Joined {user.createdAt 
                        ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long' 
                          })
                        : 'Unknown'
                      }
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Profile Information</CardTitle>
                {!isEditing && (
                  <Button onClick={handleEdit} variant="outline" size="sm">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={form.name}
                        onChange={onChange}
                        required
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        value={form.phoneNumber}
                        onChange={onChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={form.city}
                          onChange={onChange}
                          placeholder="Enter your city"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          value={form.country}
                          onChange={onChange}
                          placeholder="Enter your country"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button type="submit" disabled={isPending} className="flex-1">
                        <Save className="mr-2 h-4 w-4" />
                        {isPending ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="flex-1"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="p-4 border rounded-lg">
                        <Label className="text-sm font-medium text-muted-foreground">
                          Full Name
                        </Label>
                        <p className="text-lg font-medium mt-1">{user.name || 'Not provided'}</p>
                      </div>
                      
                      <div className="p-4 border rounded-lg">
                        <Label className="text-sm font-medium text-muted-foreground">
                          Email Address
                        </Label>
                        <p className="text-lg font-medium mt-1">{user.email}</p>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                          <Label className="text-sm font-medium text-muted-foreground">
                            Phone Number
                          </Label>
                          <p className="text-lg font-medium mt-1">
                            {user.phoneNumber || 'Not provided'}
                          </p>
                        </div>
                        
                        <div className="p-4 border rounded-lg">
                          <Label className="text-sm font-medium text-muted-foreground">
                            Role
                          </Label>
                          <p className="text-lg font-medium mt-1">
                            {user.role === 'ADMIN' ? 'Administrator' : 'User'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                          <Label className="text-sm font-medium text-muted-foreground">
                            City
                          </Label>
                          <p className="text-lg font-medium mt-1">{user.city || 'Not provided'}</p>
                        </div>
                        
                        <div className="p-4 border rounded-lg">
                          <Label className="text-sm font-medium text-muted-foreground">
                            Country
                          </Label>
                          <p className="text-lg font-medium mt-1">{user.country || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
