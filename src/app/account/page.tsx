"use client";

import * as React from "react";
import type { Company, Session, User } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  securityAlerts: boolean;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function AccountPage(): React.ReactElement {
  const { toast } = useToast();

  const currentUser: User = {
    id: "usr_8f2c1a",
    user_id: "usr_8f2c1a",
    created_at: "2023-11-04T09:12:00.000Z",
  };

  const currentCompany: Company = {
    id: "cmp_4d19be",
    user_id: currentUser.user_id,
    created_at: "2023-11-04T09:12:00.000Z",
  };

  const sessions: Session[] = [
    { id: "sess_001", user_id: currentUser.id, created_at: "2024-05-01T08:30:00.000Z" },
    { id: "sess_002", user_id: currentUser.id, created_at: "2024-04-18T14:02:00.000Z" },
    { id: "sess_003", user_id: currentUser.id, created_at: "2024-03-27T19:47:00.000Z" },
  ];

  const [profile, setProfile] = React.useState<ProfileFormState>({
    name: "Jordan Blake",
    email: "jordan.blake@example.com",
    bio: "Operations lead coordinating projects and file handoffs.",
  });

  const [password, setPassword] = React.useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [twoFactorEnabled, setTwoFactorEnabled] = React.useState(false);

  const [notifications, setNotifications] = React.useState<NotificationPrefs>({
    productUpdates: true,
    fileActivity: true,
    weeklyDigest: false,
    securityAlerts: true,
  });

  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [revokedSessionIds, setRevokedSessionIds] = React.useState<string[]>([]);

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const visibleSessions = sessions.filter(
    (s) => !revokedSessionIds.includes(s.id)
  );

  const stats: Stat[] = [
    { label: "Member since", value: formatDate(currentUser.created_at) },
    { label: "Company ID", value: currentCompany.id },
    {
      label: "Active sessions",
      value: String(visibleSessions.length),
    },
    {
      label: "2FA status",
      value: twoFactorEnabled ? "Enabled" : "Disabled",
      delta: twoFactorEnabled
        ? { value: "secure", positive: true }
        : { value: "add security", positive: false },
    },
  ];

  const sessionColumns: DataTableColumn<Session>[] = [
    { key: "id", header: "Session" },
    {
      key: "created_at",
      header: "Signed in",
      render: (row) => formatDate(row.created_at),
    },
    {
      key: "user_id",
      header: "Status",
      render: (row) =>
        row.id === visibleSessions[0]?.id ? (
          <Badge variant="secondary">This device</Badge>
        ) : (
          <Badge variant="outline">Other device</Badge>
        ),
    },
  ];

  function handleProfileSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    toast({
      title: "Profile updated",
      description: "Your account details have been saved.",
    });
  }

  function handlePasswordSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!password.next || password.next !== password.confirm) {
      toast({
        title: "Passwords do not match",
        description: "Please confirm your new password and try again.",
        variant: "destructive",
      });
      return;
    }
    setPassword({ current: "", next: "", confirm: "" });
    toast({
      title: "Password changed",
      description: "Use your new password next time you sign in.",
    });
  }

  function handleRevoke(sessionId: string) {
    setRevokedSessionIds((prev) => [...prev, sessionId]);
    toast({
      title: "Session revoked",
      description: `Session ${sessionId} has been signed out.`,
    });
  }

  function handleDeleteAccount() {
    setDeleteOpen(false);
    toast({
      title: "Deletion requested",
      description: "We've received your request to delete this account.",
      variant: "destructive",
    });
  }

  return (
    <SidebarLayout
      appName="Antronaut"
      items={NAV_ITEMS}
      footer={
        <div className="text-xs text-[var(--color-muted-foreground)]">
          Signed in as {profile.email}
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-fg)]">
            Account
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Manage your profile, security, and notification preferences.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <Tabs defaultValue="profile">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <form onSubmit={handleProfileSave}>
                <CardHeader>
                  <CardTitle>Profile</CardTitle>
                  <CardDescription>
                    This information is only visible to your company.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarImage src="" />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-[var(--color-fg)]">
                        {profile.name}
                      </p>
                      <p className="text-xs text-[var(--color-muted-foreground)]">
                        User ID: {currentUser.id}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="name">Full name</Label>
                      <Input
                        id="name"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, name: e.target.value }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="email">Email address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, email: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      rows={3}
                      value={profile.bio}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, bio: e.target.value }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[var(--color-fg)]">
                        Company
                      </p>
                      <p className="text-xs text-[var(--color-muted-foreground)]">
                        Your account belongs to company {currentCompany.id}.
                        Data is scoped to this company only.
                      </p>
                    </div>
                    <Badge variant="secondary">{currentCompany.id}</Badge>
                  </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button type="submit">Save changes</Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <div className="flex flex-col gap-6">
              <Card>
                <form onSubmit={handlePasswordSave}>
                  <CardHeader>
                    <CardTitle>Change password</CardTitle>
                    <CardDescription>
                      Choose a strong password you don&apos;t use elsewhere.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="current-password">Current password</Label>
                      <Input
                        id="current-password"
                        type="password"
                        value={password.current}
                        onChange={(e) =>
                          setPassword((p) => ({ ...p, current: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="new-password">New password</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={password.next}
                          onChange={(e) =>
                            setPassword((p) => ({ ...p, next: e.target.value }))
                          }
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="confirm-password">Confirm new password</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={password.confirm}
                          onChange={(e) =>
                            setPassword((p) => ({ ...p, confirm: e.target.value }))
                          }
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end">
                    <Button type="submit">Update password</Button>
                  </CardFooter>
                </form>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Two-factor authentication</CardTitle>
                  <CardDescription>
                    Add an extra layer of protection to your account.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] p-4">
                    <div>
                      <p className="text-sm font-medium text-[var(--color-fg)]">
                        Authenticator app
                      </p>
                      <p className="text-xs text-[var(--color-muted-foreground)]">
                        {twoFactorEnabled
                          ? "Two-factor authentication is currently enabled."
                          : "Protect sign-in with a one-time code."}
                      </p>
                    </div>
                    <Switch
                      checked={twoFactorEnabled}
                      onCheckedChange={(checked) => {
                        setTwoFactorEnabled(checked);
                        toast({
                          title: checked
                            ? "Two-factor authentication enabled"
                            : "Two-factor authentication disabled",
                        });
                      }}
                      aria-label="Toggle two-factor authentication"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-[var(--color-destructive)]">
                    Danger zone
                  </CardTitle>
                  <CardDescription>
                    Permanently delete your account and all associated data.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert variant="destructive">
                    <AlertTitle>This action cannot be undone</AlertTitle>
                    <AlertDescription>
                      All projects, files, and sessions linked to your account
                      will be permanently removed.
                    </AlertDescription>
                  </Alert>
                </CardContent>
                <CardFooter className="justify-end">
                  <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                    <DialogTrigger>
                      <Button variant="destructive">Delete account</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete your account?</DialogTitle>
                        <DialogDescription>
                          This will permanently remove your profile, projects,
                          and files from company {currentCompany.id}. This
                          cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setDeleteOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteAccount}>
                          Confirm deletion
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sessions">
            <Card>
              <CardHeader>
                <CardTitle>Active sessions</CardTitle>
                <CardDescription>
                  Devices currently signed in to your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={sessionColumns}
                  rows={visibleSessions}
                  emptyMessage="No active sessions."
                />
                {visibleSessions.length > 0 && (
                  <div className="mt-4 flex flex-col gap-2 sm:hidden">
                    {visibleSessions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-[var(--color-fg)]">
                            {s.id}
                          </p>
                          <p className="text-xs text-[var(--color-muted-foreground)]">
                            {formatDate(s.created_at)}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRevoke(s.id)}
                        >
                          Revoke
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter className="hidden justify-end gap-2 sm:flex">
                {visibleSessions.slice(1).map((s) => (
                  <Button
                    key={s.id}
                    size="sm"
                    variant="outline"
                    onClick={() => handleRevoke(s.id)}
                  >
                    Revoke {s.id}
                  </Button>
                ))}
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                  Choose what you want to hear about.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <NotificationRow
                  label="Product updates"
                  description="New features and improvements."
                  checked={notifications.productUpdates}
                  onCheckedChange={(checked) =>
                    setNotifications((p) => ({ ...p, productUpdates: checked }))
                  }
                />
                <Separator />
                <NotificationRow
                  label="File activity"
                  description="When files are added or changed in your projects."
                  checked={notifications.fileActivity}
                  onCheckedChange={(checked) =>
                    setNotifications((p) => ({ ...p, fileActivity: checked }))
                  }
                />
                <Separator />
                <NotificationRow
                  label="Weekly digest"
                  description="A weekly summary of activity across your company."
                  checked={notifications.weeklyDigest}
                  onCheckedChange={(checked) =>
                    setNotifications((p) => ({ ...p, weeklyDigest: checked }))
                  }
                />
                <Separator />
                <NotificationRow
                  label="Security alerts"
                  description="Sign-ins from new devices and password changes."
                  checked={notifications.securityAlerts}
                  onCheckedChange={(checked) =>
                    setNotifications((p) => ({ ...p, securityAlerts: checked }))
                  }
                />
              </CardContent>
              <CardFooter className="justify-end">
                <Button
                  onClick={() =>
                    toast({
                      title: "Preferences saved",
                      description: "Your notification settings have been updated.",
                    })
                  }
                >
                  Save preferences
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}

interface NotificationRowProps {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function NotificationRow({
  label,
  description,
  checked,
  onCheckedChange,
}: NotificationRowProps): React.ReactElement {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-[var(--color-fg)]">{label}</p>
        <p className="text-xs text-[var(--color-muted-foreground)]">
          {description}
        </p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}