'use client';

import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import dynamic from 'next/dynamic';
import { ArrowLeft } from 'lucide-react';

const IncomeSettings = dynamic(() => import('../components/IncomeSettings'), {
  ssr: false,
});

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      setIsSaving(true);
      await updateProfile(user, {
        displayName: displayName,
      });
      // Show success message
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = async () => {
    if (!user) return;
    
    try {
      setIsExporting(true);
      // In a real app, you would fetch transactions and format them as CSV
      const response = await fetch(`/api/export-transactions?userId=${user.uid}`);
      const blob = await response.blob();
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your profile information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                disabled
                className="bg-gray-100 dark:bg-gray-800"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Email cannot be changed
              </p>
            </div>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize the appearance of the app</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Toggle between light and dark theme
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch 
                  id="dark-mode" 
                  checked={theme === 'dark'}
                  onCheckedChange={toggleTheme}
                />
                <Label htmlFor="dark-mode" className="cursor-pointer">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data</CardTitle>
          <CardDescription>Manage your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Reset Transactions Card */}
            <div className="p-4 border rounded-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-medium">Archive All Transactions</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Move all current transactions to archive and start fresh
                  </p>
                  {resetMessage && (
                    <p className={`mt-2 text-sm ${resetMessage.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                      {resetMessage}
                    </p>
                  )}
                </div>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    if (window.confirm('Are you sure you want to archive all transactions? This action cannot be undone.')) {
                      try {
                        setIsResetting(true);
                        setResetMessage('');
                        try {
                          console.log('Attempting to archive transactions...');
                          const response = await fetch('/api/transactions/archive', {
                            method: 'POST',
                            headers: {
                              'Accept': 'application/json',
                              'Content-Type': 'application/json',
                            },
                            cache: 'no-store',
                          });
                          
                          console.log('Response status:', response.status);
                          
                          // First, get the response text to debug
                          const responseText = await response.text();
                          console.log('Raw response:', responseText);
                          
                          let data;
                          try {
                            data = JSON.parse(responseText);
                          } catch (parseError) {
                            console.error('Failed to parse JSON:', parseError);
                            throw new Error('Invalid response from server');
                          }
                          
                          if (!response.ok) {
                            console.error('Archive failed:', data);
                            throw new Error(data.error || 'Failed to archive transactions');
                          }
                          
                          console.log('Archive successful:', data);
                          setResetMessage(data.message || 'Successfully archived all transactions');
                          
                          // Give user time to see the success message
                          setTimeout(() => {
                            window.location.href = '/dashboard';
                          }, 1500);
                        } catch (error) {
                          console.error('Archive error:', error);
                          throw error;
                        }
                      } catch (error) {
                        console.error('Archive failed:', error);
                        setResetMessage(error instanceof Error ? error.message : 'Failed to archive transactions');
                      } finally {
                        setIsResetting(false);
                      }
                    }
                  }}
                  disabled={isResetting}
                  className="whitespace-nowrap"
                >
                  {isResetting ? 'Archiving...' : 'Archive All Transactions'}
                </Button>
              </div>
            </div>

            {/* Export Data Section */}
            <div>
              <h3 className="font-medium mb-2">Export Data</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Download all your transaction data as a CSV file
              </p>
              <Button 
                variant="outline" 
                onClick={handleExportData}
                disabled={isExporting}
              >
                {isExporting ? 'Exporting...' : 'Export Data'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
