import Navbar from "@/components/navbar";
import SettingsProfile from "@/components/settings-profile";

export function SettingProfile() {
  return (
    <div className="min-h-screen py-4">
      <Navbar />
      <div className="mx-auto max-w-lg mt-20">
        <SettingsProfile />
      </div>
    </div>
  );
}