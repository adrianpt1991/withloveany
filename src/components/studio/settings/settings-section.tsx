import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/studio/ui/card";

type SettingsSectionProps = {
  title: string;
  description: string;
  children: ReactNode;
};

// One card of /studio/settings: a title, what it changes and its fields.
export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-base">{title}</h2>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
