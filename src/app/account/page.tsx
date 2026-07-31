"use client";

import * as React from "react";
import type { User, Company } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Button from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

const NAV_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account", active: true },
];

interface ProfileFormState {
  name: string;
  email: string;
  bio: string;
}

interface NotificationPrefs {
  productUpdates: boolean;
  fileActivity: boolean;
  weeklyDigest: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AccountPage() {
  const { toast } = useToast();

  // Mock current user/company records shaped to the canonical domain types.
  const currentUser: User = {
    id: "usr_8421",
    user_id: "usr_8421",
    created_at: "2024-01-12T09:30:00.000Z",
  };
  const currentCompany: Company = {
    id: "cmp_1190",
    user_id: currentUser.user_id,
    created_at: "2023-11-02T14:00:00.000Z",
  };

  const [profile, setProfile] = React.useState<ProfileFormState>({
    name: "Jordan Lee",
    email: "jordan.lee@acme-client.com",
    bio: "Primary point of contact for Acme Client projects.",
  });

  const [savingProfile, setSavingProfile] = React.useState(false);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [savingPassword, setSavingPassword] = React.useState(false);

  const [prefs, setPrefs] = React.useState<NotificationPrefs>({
    productUpdates: true,
    fileActivity: true,
    weeklyDigest: false,
  });

  const [deleteOpen, setDeleteOpen] = React.useState(false);

  function handleProfileSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    setTimeout(() => {
      setSavingProfile(false);
      toast({
        title: "Profile updated",
        description: "Your account details have been saved.",
      });
    }, 500);
  }

  function handlePasswordSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setSavingPassword(true);
    setTimeout(() => {
      setSavingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({
        title: "Password changed",
        description: "Use your new password next time you sign in.",
      });
    }, 500);
  }

  function handlePrefToggle(key: keyof NotificationPrefs) {
    return (checked: boolean) => {
      setPrefs((prev) => ({ ...prev, [key]: checked }));
      toast({
        title: "Preferences saved",
        description: `Notification setting updated.`,
      });
    };
  }

  function handleDeleteConfirm() {
    setDeleteOpen(false);
    toast({
      title: "Deletion request submitted",
      description: "Our team will follow up within 2 business days.",
      variant: "destructive",
    });
  }

  return (
    <SidebarLayout
      appName="Antronaut Portal"
      items={NAV_ITEMS}
      footer={
        <div className="text-xs text-[var(--color-muted-foreground)]">
          Signed in as {profile.email}
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Account settings
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Manage your profile, security, and notification preferences.
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-start gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar>
                <AvatarImage src="" />
                <AvatarFallback>{getInitials(profile.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium text-[var(--color-fg)]">{profile.name}</span>
                <span className="text-sm text-[var(--color-muted-foreground)]">
                  {profile.email}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <Badge variant="secondary">Customer account</Badge>
              <span className="text-xs text-[var(--color-muted-foreground)]">
                Member since {new Date(currentUser.created_at).toLocaleDateString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="profile">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="company">Company</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <form onSubmit={handleProfileSave}>
                <CardHeader>
                  <CardTitle>Profile</CardTitle>
                  <CardDescription>
                    Update the name and contact details tied to your account.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="account-name">Full name</Label>
                    <Input
                      id="account-name"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="account-email">Email address</Label>
                    <Input
                      id="account-email"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="account-bio">Notes</Label>
                    <Textarea
                      id="account-bio"
                      value={profile.bio}
                      onChange={(e) =>
                        setProfile((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button type="submit" disabled={savingProfile}>
                    {savingProfile ? "Saving..." : "Save changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <form onSubmit={handlePasswordSave}>
                <CardHeader>
                  <CardTitle>Password</CardTitle>
                  <CardDescription>
                    Choose a strong password you don't use anywhere else.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {passwordError ? (
                    <Alert variant="destructive">
                      <AlertTitle>Could not update password</AlertTitle>
                      <AlertDescription>{passwordError}</AlertDescription>
                    </Alert>
                  ) : null}
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="current-password">Current password</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="new-password">New password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="confirm-password">Confirm new password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button type="submit" disabled={savingPassword}>
                    {savingPassword ? "Updating..." : "Update password"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                  Control what emails you receive about your projects and files.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-[var(--color-fg)]">
                      Product updates
                    </span>
                    <span className="text-sm text-[var(--color-muted-foreground)]">
                      News about new features and improvements.
                    </span>
                  </div>
                  <Switch
                    checked={prefs.productUpdates}
                    onCheckedChange={handlePrefToggle("productUpdates")}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-[var(--color-fg)]">
                      File activity
                    </span>
                    <span className="text-sm text-[var(--color-muted-foreground)]">
                      Get notified when files are added to your projects.
                    </span>
                  </div>
                  <Switch
                    checked={prefs.fileActivity}
                    onCheckedChange={handlePrefToggle("fileActivity")}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-[var(--color-fg)]">
                      Weekly digest
                    </span>
                    <span className="text-sm text-[var(--color-muted-foreground)]">
                      A weekly summary of project progress.
                    </span>
                  </div>
                  <Switch
                    checked={prefs.weeklyDigest}
                    onCheckedChange={handlePrefToggle("weeklyDigest")}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Company</CardTitle>
                <CardDescription>
                  Your account is scoped to a single company workspace.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--color-muted-foreground)]">
                    Company ID
                  </span>
                  <span className="font-mono text-sm text-[var(--color-fg)]">
                    {currentCompany.id}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--color-muted-foreground)]">
                    Workspace created
                  </span>
                  <span className="text-sm text-[var(--color-fg)]">
                    {new Date(currentCompany.created_at).toLocaleDateString()}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--color-muted-foreground)]">
                    Data visibility
                  </span>
                  <Badge variant="outline">Restricted to your company</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="border-[var(--color-destructive)]/40">
          <CardHeader>
            <CardTitle className="text-[var(--color-destructive)]">Danger zone</CardTitle>
            <CardDescription>
              Deleting your account removes access to all projects and files.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-end">
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger>
                <Button variant="destructive">Delete account</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete your account?</DialogTitle>
                  <DialogDescription>
                    This action cannot be undone. A request will be sent to our
                    team to permanently remove your access and data.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button variant="destructive" onClick={handleDeleteConfirm}>
                    Confirm deletion
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </div>
    </SidebarLayout>
  );
}