"use client";

import { useState } from "react";
import type { User, Company } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import Button from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";

interface ProfileDetails extends Pick<User, "id" | "created_at"> {
  name: string;
  email: string;
}

interface CompanyDetails extends Pick<Company, "id" | "created_at"> {
  name: string;
  plan: string;
}

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Settings", href: "/settings", active: true },
];

const initialProfile: ProfileDetails = {
  id: "usr_001",
  created_at: new Date().toISOString(),
  name: "Jordan Rivera",
  email: "jordan@acme-client.com",
};

const initialCompany: CompanyDetails = {
  id: "cmp_001",
  created_at: new Date().toISOString(),
  name: "Acme Client Co.",
  plan: "Professional",
};

export default function SettingsPage(): JSX.Element {
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileDetails>(initialProfile);
  const [company] = useState<CompanyDetails>(initialCompany);

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [projectUpdates, setProjectUpdates] = useState(true);
  const [fileAlerts, setFileAlerts] = useState(false);

  const [name, setName] = useState(profile.name);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setProfile((prev) => ({ ...prev, name }));
      setIsSaving(false);
      toast({
        title: "Profile updated",
        description: "Your changes have been saved.",
      });
    }, 500);
  };

  const handleSignOutEverywhere = () => {
    toast({
      title: "Signed out of all sessions",
      description: "You'll need to sign back in with a magic link on every device.",
    });
  };

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <SidebarLayout
      appName="Antronaut"
      items={sidebarItems}
      footer={
        <div className="flex items-center gap-2 px-2 py-1 text-xs text-[var(--color-muted-foreground)]">
          <Badge variant="secondary">{company.plan}</Badge>
          <span className="truncate">{company.name}</span>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
            Manage your profile, company, and notification preferences.
          </p>
        </div>

        <Tabs defaultValue="profile">
          <TabsList className="grid w-full grid-cols-2 sm:w-auto sm:grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="company">Company</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                  Update your personal information. Your email is tied to your
                  magic-link login and cannot be changed here.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSaveProfile}>
                <CardContent className="flex flex-col gap-6">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarImage src={undefined} />
                      <AvatarFallback>{initials || "U"}</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <p className="font-medium text-[var(--color-fg)]">
                        {profile.name}
                      </p>
                      <p className="text-[var(--color-muted-foreground)]">
                        Member since{" "}
                        {new Date(profile.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your name"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled
                      readOnly
                    />
                  </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setName(profile.name)}
                    disabled={isSaving}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save changes"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="company" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Company</CardTitle>
                <CardDescription>
                  Your company workspace. Only members of this company can
                  view its projects and files.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] p-4">
                  <div>
                    <p className="font-medium text-[var(--color-fg)]">
                      {company.name}
                    </p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Company ID: {company.id}
                    </p>
                  </div>
                  <Badge>{company.plan}</Badge>
                </div>
                <Separator />
                <Alert>
                  <AlertTitle>Data isolation</AlertTitle>
                  <AlertDescription>
                    Projects, files, and sessions are scoped to your company
                    automatically. Team members outside {company.name} cannot
                    access this workspace.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                  Choose what you want to hear about by email.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-fg)]">
                      Email notifications
                    </p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      General account and billing emails.
                    </p>
                  </div>
                  <Switch
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-fg)]">
                      Project updates
                    </p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Get notified when a project status changes.
                    </p>
                  </div>
                  <Switch
                    checked={projectUpdates}
                    onCheckedChange={setProjectUpdates}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-fg)]">
                      File alerts
                    </p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Get notified when a new file is uploaded to your
                      account.
                    </p>
                  </div>
                  <Switch
                    checked={fileAlerts}
                    onCheckedChange={setFileAlerts}
                  />
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button
                  onClick={() =>
                    toast({
                      title: "Preferences saved",
                      description: "Your notification settings were updated.",
                    })
                  }
                >
                  Save preferences
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                  You sign in with a passwordless magic link sent to your
                  email. There is no password to manage.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Alert>
                  <AlertTitle>Magic-link login</AlertTitle>
                  <AlertDescription>
                    Each login link expires after use. If you suspect
                    unauthorized access, sign out of all sessions below.
                  </AlertDescription>
                </Alert>
              </CardContent>
              <CardFooter className="justify-end">
                <Button variant="destructive" onClick={handleSignOutEverywhere}>
                  Sign out of all sessions
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}